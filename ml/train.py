"""Trains the BiLSTM that labels privacy policy clauses and saves model.h5, vocab.json, metrics.json, parity.json.

Usage (from inside ml/):
  ./download.sh && python train.py && ./convert.sh

Options: --units N (LSTM size, 96), --no-app (train on OPP-115 alone), --out DIR

OPP-115 (115 website policies, three annotators each) gives the labels. A label holds when at least two annotators
gave it. Whole policies are held out: 80 train, 10 pick the epoch and the thresholds, 25 test.
Each OPP-115 paragraph is used whole and split into sentences, labelled through the annotators' highlighted spans:
the site needs both, a paragraph to classify and the sentence inside it to quote.
"""
from __future__ import annotations

import argparse
import csv
import gzip
import json
import os
import random
import re
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
DATA = Path(os.environ.get("DATA_DIR", HERE / "data"))
LABELS = ["collection", "usage", "sharing", "retention", "security", "rights", "profiling"]
# Padding lengths. Every clause is padded to the first that fits; lib/model.ts does the same, so no masking is needed.
BUCKETS = [16, 32, 64, 128, 200]
TOKEN = r"[a-z]+|[0-9]+"
GLOVE_WORDS = 20000
DIM = 100
PROFILING = {"Advertising", "Marketing", "Personalization/Customization"}
TRACKING = {"Track user on other websites", "Collect from user on other websites", "Track on first party website/app"}
csv.field_size_limit(10**9)


def tokenize(text: str) -> list[str]:
    return re.findall(TOKEN, text.lower())


def sentences(text: str):
    """(start, end) of each sentence. Same-length input keeps OPP-115's character offsets valid."""
    start = 0
    for m in re.finditer(r"[.!?;:](?=\s+[\"“(]?[A-Z0-9•-])|\s{6,}", text):
        yield start, m.end()
        start = m.end()
    yield start, len(text)


def opp_labels(category: str, attrs: dict) -> dict[str, list[tuple[int, int]]]:
    """The site's labels for one OPP-115 annotation, each with the spans that justify it."""
    def value(k):
        return attrs[k].get("value") if isinstance(attrs.get(k), dict) else None

    def spans(*keys):
        found = [(a["startIndexInSegment"], a["endIndexInSegment"]) for k, a in attrs.items()
                 if isinstance(a, dict) and (not keys or k in keys) and a.get("startIndexInSegment", -1) >= 0]
        return found

    out = {}
    if category == "First Party Collection/Use":
        uses = value("Purpose") not in (None, "Unspecified", "not-selected")
        if value("Action First-Party") not in (None, "Unspecified", "not-selected") or not uses:
            out["collection"] = spans("Action First-Party", "Personal Information Type") or spans()
        if uses:
            out["usage"] = spans("Purpose")
    elif category == "Third Party Sharing/Collection":
        out["sharing"] = spans()
    elif category == "Data Retention":
        out["retention"] = spans()
    elif category == "Data Security":
        out["security"] = spans()
    elif category in ("User Access, Edit and Deletion", "User Choice/Control"):
        out["rights"] = spans()
    elif category == "Do Not Track":
        out["profiling"] = spans()
    if value("Purpose") in PROFILING:
        out["profiling"] = spans("Purpose")
    elif (value("Action First-Party") in TRACKING or value("Action Third Party") in TRACKING):
        out["profiling"] = spans("Action First-Party", "Action Third Party")
    return out


def load_opp():
    """policy -> list of (text, label vector, is_sentence)"""
    policies = {}
    for path in sorted((DATA / "OPP-115/annotations").glob("*.csv")):
        html = (DATA / "OPP-115/sanitized_policies" / f"{path.stem}.html").read_text("utf-8", "replace")
        # Tags become spaces of the same length, so the annotators' offsets still point at the right words.
        segments = [re.sub(r"<[^>]*>", lambda m: " " * len(m[0]), s) for s in html.split("|||")]
        votes = defaultdict(lambda: defaultdict(list))  # (segment, label) -> annotator -> spans
        with path.open(encoding="utf-8", errors="replace") as f:
            for row in csv.reader(f):
                for label, spans in opp_labels(row[5], json.loads(row[6])).items():
                    votes[int(row[4]), label][row[2]] += spans
        rows = []
        for i, seg in enumerate(segments):
            whole = [float(len(votes[i, l]) >= 2) if (i, l) in votes else 0.0 for l in LABELS]
            rows.append((seg, whole, False))
            parts = [(a, b) for a, b in sentences(seg) if len(tokenize(seg[a:b])) >= 3]
            if len(parts) < 2:
                continue
            for a, b in parts:
                y = []
                for l in LABELS:
                    by = votes[i, l].values() if (i, l) in votes else []
                    y.append(float(sum(any(min(b, e) - max(a, s) > 3 for s, e in spans) for spans in by) >= 2))
                rows.append((seg[a:b], y, True))
        policies[path.stem] = [r for r in rows if len(tokenize(r[0])) >= 3]
    return policies


def load_app(split: str):
    """APP-350 says whether data goes to the first or to a third party, nothing else: the other labels are -1 (unknown)."""
    import yaml
    rows = []
    for path in sorted((DATA / "APP-350_v1.1/annotations").glob("*.yml")):
        doc = yaml.load(path.read_text("utf-8"), getattr(yaml, "CSafeLoader", yaml.SafeLoader))
        if doc["policy_type"] != split:
            continue
        for seg in doc["segments"]:
            done = {a["practice"] for a in seg["annotations"] if a["modality"] == "PERFORMED"}
            first = any(p.endswith("1stParty") for p in done)
            third = any(p.endswith("3rdParty") or "SSO" in p for p in done)
            if done:
                y = [-1.0] * len(LABELS)
                if first: y[0] = 1.0
                if third: y[2] = 1.0
                rows.append((seg["segment_text"], y, False))
    return rows


def load_qa():
    """PrivacyQA sentences judged relevant to a question that falls in exactly one OPP-115 category."""
    col = {"first": {"collection", "usage"}, "third": {"sharing"}, "datasecurity": {"security"},
           "dataretention": {"retention"}, "user_access": {"rights"}, "user_choice": {"rights"}}
    rows = {}
    for split in ("train", "test"):
        with (DATA / f"PrivacyQA/data/meta-annotations/OPP-115 Annotations/{split}_opp_annotations.csv").open(encoding="utf-8") as f:
            topics = {r["QueryID"]: [c for c in list(r)[5:] if r[c] == "1"] for r in csv.DictReader(f, delimiter="\t")}
        with (DATA / f"PrivacyQA/data/policy_{split}_data.csv").open(encoding="utf-8") as f:
            for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
                topic = topics.get(r["QueryID"], [])
                if len(topic) != 1 or topic[0] not in col:
                    continue
                relevant = r["Label"] == "Relevant" if split == "train" else sum(r[f"Ann{i}"] == "Relevant" for i in range(1, 7)) >= 2
                if relevant and len(tokenize(r["Segment"])) >= 5:
                    rows[r["Segment"], topic[0]] = col[topic[0]]
    return [(s, t, want) for (s, t), want in rows.items()]


def bucket(n: int) -> int:
    return next((b for b in BUCKETS if n <= b), BUCKETS[-1])


def encode(text: str, index: dict[str, int]) -> list[int]:
    ids = [index.get(t, 1) for t in tokenize(text)[:BUCKETS[-1]]]
    return ids + [0] * (bucket(len(ids)) - len(ids))


def batches(rows, index, size, shuffle):
    groups = defaultdict(list)
    for i, r in enumerate(rows):
        x = encode(r[0], index)
        groups[len(x)].append((i, x, r[1]))
    out = []
    for g in groups.values():
        if shuffle: random.shuffle(g)
        out += [g[i:i + size] for i in range(0, len(g), size)]
    if shuffle: random.shuffle(out)
    return out


def predict(model, texts, index):
    p = np.zeros((len(texts), len(LABELS)), "float32")
    for b in batches([(t, None) for t in texts], index, 256, False):
        p[[i for i, _, _ in b]] = model(np.array([x for _, x, _ in b], "int32"), training=False).numpy()
    return p


def prf(y, hit):
    tp, fp, fn = (y * hit).sum(0), ((1 - y) * hit).sum(0), (y * (1 - hit)).sum(0)
    return tp / np.maximum(tp + fp, 1), tp / np.maximum(tp + fn, 1), 2 * tp / np.maximum(2 * tp + fp + fn, 1), tp, fp, fn


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", type=int, default=96)
    ap.add_argument("--no-app", action="store_true")
    ap.add_argument("--out", type=Path, default=HERE / "out")
    args = ap.parse_args()
    import tensorflow as tf
    random.seed(7), np.random.seed(7), tf.random.set_seed(7)

    policies = load_opp()
    names = sorted(policies)
    random.Random(7).shuffle(names)
    test, val, train = names[:25], names[25:35], names[35:]
    rows = [r for n in train for r in policies[n]]
    vrows, trows = ([r for n in part for r in policies[n]] for part in (val, test))
    if not args.no_app:
        rows += load_app("TRAINING")
    print(f"train {len(rows)}, val {len(vrows)}, test {len(trows)}; positives",
          dict(zip(LABELS, (np.array([r[1] for r in rows]) == 1).sum(0))), flush=True)

    # GloVe's most common words plus every training word it knows: the site meets words OPP-115 never used.
    seen = Counter(t for r in rows for t in tokenize(r[0]))
    words, vectors = [], []
    with gzip.open(DATA / "glove.gz", "rt", encoding="utf-8") as f:
        next(f)
        for rank, line in enumerate(f):
            w, rest = line.split(" ", 1)
            if re.fullmatch(TOKEN, w) and (rank < GLOVE_WORDS or w in seen):
                words.append(w)
                vectors.append(np.array(rest.split(), "float32"))
    index = {w: i + 2 for i, w in enumerate(words)}
    matrix = np.vstack([np.zeros((2, DIM), "float32"), np.array(vectors)])

    # The embedding stays frozen: rare words keep a position next to their synonyms.
    L = tf.keras.layers
    model = tf.keras.Sequential([
        tf.keras.Input(shape=(None,), dtype="int32"),
        L.Embedding(len(matrix), DIM, weights=[matrix], trainable=False),
        L.Dropout(0.3),
        L.Bidirectional(L.LSTM(args.units, return_sequences=True)),
        L.GlobalMaxPooling1D(),
        L.Dropout(0.4),
        L.Dense(64, activation="relu"),
        L.Dropout(0.3),
        L.Dense(len(LABELS), activation="sigmoid"),
    ])
    opt = tf.keras.optimizers.legacy.Adam(2e-3)

    @tf.function(reduce_retracing=True)
    def step(x, y):
        with tf.GradientTape() as tape:
            p = tf.clip_by_value(model(x, training=True), 1e-6, 1 - 1e-6)
            known = tf.cast(y >= 0, tf.float32)  # labels a dataset doesn't cover add nothing to the loss
            loss = -(y * tf.math.log(p) + (1 - y) * tf.math.log(1 - p)) * known
            loss = tf.reduce_sum(loss) / tf.maximum(tf.reduce_sum(known), 1)
        grads, _ = tf.clip_by_global_norm(tape.gradient(loss, model.trainable_variables), 1.0)
        opt.apply_gradients(zip(grads, model.trainable_variables))
        return loss

    vy = np.array([r[1] for r in vrows])
    grid = np.arange(0.2, 0.8, 0.05)

    def tune(p):
        f1 = np.array([prf(vy, (p >= t).astype(float))[2] for t in grid])
        return grid[f1.argmax(0)], f1.max(0).mean()

    best, weights, thresholds, stale = 0, None, None, 0
    for epoch in range(25):
        losses = [float(step(np.array([x for _, x, _ in b], "int32"), np.array([y for _, _, y in b], "float32")))
                  for b in batches(rows, index, 64, True)]
        t, score = tune(predict(model, [r[0] for r in vrows], index))
        print(f"epoch {epoch + 1}: loss {np.mean(losses):.4f}, val macro F1 {score:.4f}", flush=True)
        if score > best:
            best, weights, thresholds, stale = score, model.get_weights(), t, 0
        else:
            stale += 1
            if stale == 4: break
    model.set_weights(weights)

    metrics = {"valMacroF1": round(float(best), 4), "policies": {"train": len(train), "val": len(val), "test": len(test)}}
    for name, keep in (("paragraph", False), ("sentence", True)):
        part = [r for r in trows if r[2] == keep]
        y = np.array([r[1] for r in part])
        p, r, f, tp, fp, fn = prf(y, (predict(model, [r[0] for r in part], index) >= thresholds).astype(float))
        metrics[name] = {"n": len(part), "macroF1": round(float(f.mean()), 3), "microF1": round(float(2 * tp.sum() / (2 * tp.sum() + fp.sum() + fn.sum())), 3),
                         "labels": {l: {"precision": round(float(p[i]), 3), "recall": round(float(r[i]), 3), "f1": round(float(f[i]), 3), "support": int(y[:, i].sum())} for i, l in enumerate(LABELS)}}
    # Outside OPP-115 only recall can be measured: these datasets don't say which labels are absent.
    app = load_app("TEST")
    y, hit = np.array([r[1] for r in app]), predict(model, [r[0] for r in app], index) >= thresholds
    metrics["app350Recall"] = {l: round(float(hit[y[:, i] == 1, i].mean()), 3) for i, l in ((0, "collection"), (2, "sharing"))}
    qa = load_qa()
    hit = predict(model, [q[0] for q in qa], index) >= thresholds
    by = defaultdict(list)
    for (_, topic, want), h in zip(qa, hit):
        by[topic].append(any(h[LABELS.index(w)] for w in want))
    metrics["privacyQaRecall"] = {t: {"recall": round(float(np.mean(v)), 3), "n": len(v)} for t, v in by.items()}
    print(json.dumps(metrics, indent=1))

    args.out.mkdir(exist_ok=True, parents=True)
    model.save(args.out / "model.h5", include_optimizer=False)
    (args.out / "metrics.json").write_text(json.dumps(metrics, indent=1))
    (args.out / "vocab.json").write_text(json.dumps({"labels": LABELS, "thresholds": [round(float(t), 2) for t in thresholds], "buckets": BUCKETS, "tokenRe": TOKEN, "words": words}))
    # A few made-up clauses with Python's scores: lib/analyze.check.ts checks that TensorFlow.js gives the same ones.
    texts = ["We share your email address with advertising partners.", "We keep your account data for 30 days, then we delete it.", "Cookies."]
    (args.out / "parity.json").write_text(json.dumps([{"text": t, "scores": [float(v) for v in p]} for t, p in zip(texts, predict(model, texts, index))]))


if __name__ == "__main__":
    assert tokenize("We don't keep E-mail for 30 days.") == ["we", "don", "t", "keep", "e", "mail", "for", "30", "days"]
    s = "We collect data. We keep it for 1.5 years."
    assert [s[a:b].strip() for a, b in sentences(s)] == ["We collect data.", "We keep it for 1.5 years."]
    assert encode("we zzz", {"we": 2}) == [2, 1] + [0] * 14
    main()
