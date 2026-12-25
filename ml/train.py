"""Trains the BiLSTM that labels privacy policy clauses and saves model.h5, vocab.json, metrics.json, parity.json.

Usage (from inside ml/):
  ./download.sh
  python train.py --lang it && ./convert.sh it

Options: --lang en|it (en), --units N (LSTM size, 96), --out DIR (out/LANG)
Each language is a network of its own, trained on the files in its folder, en/ or it/.

train.csv holds sentences written for this project, each with its labels (none: a sentence about nothing we look for). A word in
braces, such as {time}, stands for one of the phrases in SLOTS. The network has to read whole paragraphs too, so they are made
by putting sentences together: a paragraph has the labels of all its sentences.
test.csv holds clauses of real policies, labelled by hand and never trained on. Those of one policy (VAL) pick the epoch and the
thresholds, the others are the test.
"""
from __future__ import annotations

import argparse
import csv
import gzip
import json
import os
import random
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).parent
DATA = Path(os.environ.get("DATA_DIR", HERE / "data"))
LABELS = ["collection", "usage", "sharing", "retention", "security", "rights", "profiling"]
# Padding lengths. Every clause is padded to the first that fits; lib/model.ts does the same, so no masking is needed.
BUCKETS = [16, 32, 64, 128, 200]
LANG = "it" if re.search(r"--lang[= ]it\b", " ".join(sys.argv)) else "en"
TOKEN = {"en": r"[a-z]+|[0-9]+", "it": r"[a-zà-öø-ÿ]+|[0-9]+"}[LANG]
VECTORS, VAL = {"en": ("glove.gz", "github"), "it": ("it.gz", "mozilla")}[LANG]
COMMON_WORDS = {"en": 20000, "it": 30000}[LANG]  # Italian words have more forms
DIM = 100
PARAGRAPHS = 10000
SLOTS = {
    "data": ["your name", "your name and email address", "your email address", "your phone number", "your postal address", "your date of birth", "your username and password",
             "your name, email address and phone number", "your contact details", "your job title and company name", "your payment details", "your billing address", "your profile photo", "your gender and age", "your account details"],
    "tech": ["your IP address", "your browser type and version", "the pages you visit", "your operating system", "device identifiers", "the date and time of your visit", "the website that referred you",
             "your device model and settings", "log files", "the links you click", "your language and time zone", "your mobile network", "usage data", "your IP address, browser and operating system"],
    "who": ["our service providers", "our affiliates", "advertising partners", "analytics providers", "business partners", "social networks", "law enforcement", "other companies", "payment processors",
            "third parties", "our partners", "marketing companies", "credit agencies", "vendors and contractors", "resellers", "public authorities"],
    "purpose": ["provide our services", "improve our products", "develop new features", "answer your questions", "process your orders", "prevent fraud", "keep our services safe", "send you updates", "manage your account",
                "analyze how our website is used", "comply with the law", "fix technical problems", "carry out research", "provide customer support", "bill you", "enforce our terms"],
    "time": ["30 days", "90 days", "six months", "12 months", "two years", "five years", "24 hours", "14 days", "a year", "18 months", "seven years", "60 days", "three months"],
    "age": ["13", "16", "18", "14"],
}
if LANG == "it":
    SLOTS = {
        "data": ["il nome", "nome e cognome", "il tuo indirizzo email", "nome, email e numero di telefono", "i dati di contatto", "il numero di telefono", "l'indirizzo postale", "la data di nascita", "il codice fiscale", "nome utente e password",
                 "i dati di pagamento", "l'indirizzo di fatturazione", "la foto del profilo", "età e sesso", "i dati dell'account", "i dati anagrafici", "la professione e l'azienda", "il Suo indirizzo di posta elettronica", "il vostro nome"],
        "tech": ["l'indirizzo IP", "il tipo di browser", "le pagine visitate", "il sistema operativo", "gli identificativi del dispositivo", "la data e l'ora della visita", "il sito di provenienza", "il modello del dispositivo", "i file di log", "i link su cui fai clic",
                 "la lingua e il fuso orario", "i dati di utilizzo", "indirizzo IP, browser e sistema operativo", "i dati di navigazione", "dati tecnici e di interazione", "i nomi a dominio dei computer utilizzati dagli utenti"],
        "pd": ["i tuoi dati", "i tuoi dati personali", "i dati personali", "i dati personali dell'utente", "i dati dell'interessato", "i Suoi dati personali", "i vostri dati personali", "le tue informazioni personali", "le informazioni che ti riguardano", "le informazioni sull'utente", "i dati"],
        "who": ["fornitori di servizi", "società del gruppo", "partner pubblicitari", "fornitori di servizi di analisi", "partner commerciali", "social network", "forze dell'ordine", "altre società", "gestori dei pagamenti", "terze parti", "soggetti terzi", "consulenti e professionisti",
                "banche e assicurazioni", "corrieri e spedizionieri", "autorità pubbliche", "società di marketing", "collaboratori e appaltatori", "società di informazioni creditizie", "affiliate e controllate"],
        "purpose": ["fornire i nostri servizi", "migliorare i prodotti", "sviluppare nuove funzionalità", "rispondere alle tue domande", "gestire gli ordini", "prevenire le frodi", "garantire la sicurezza dei servizi", "inviarti aggiornamenti", "gestire il tuo account",
                    "analizzare l'uso del sito", "rispettare la legge", "risolvere problemi tecnici", "svolgere ricerche", "offrire assistenza ai clienti", "emettere fatture", "adempiere agli obblighi di legge", "eseguire il contratto", "far valere i nostri diritti"],
        "time": ["30 giorni", "90 giorni", "sei mesi", "12 mesi", "due anni", "dieci anni", "24 ore", "14 giorni", "un anno", "24 mesi", "cinque anni", "7 giorni", "tre mesi", "10 anni", "72 ore"],
        "age": ["14", "16", "18", "13"],
    }


def tokenize(text: str) -> list[str]:
    return re.findall(TOKEN, text.lower())


# Italian policies call the reader tu, Lei, voi or "l'utente", and the company "noi" or "il titolare": it/train.csv is mostly tu and noi.
# The rest is made here. The grammar may suffer ("l'utente ... ti"), but the network only needs to meet the words.
READER = {
    "Lei": {"puoi": "può", "hai": "ha", "tuo": "Suo", "tua": "Sua", "tuoi": "Suoi", "tue": "Sue", "ti": "Le", "usi": "utilizza", "scegli": "sceglie", "vuoi": "desidera", "visiti": "visita", "crei": "crea"},
    "voi": {"puoi": "potete", "hai": "avete", "tuo": "vostro", "tua": "vostra", "tuoi": "vostri", "tue": "vostre", "ti": "vi", "usi": "utilizzate", "scegli": "scegliete", "vuoi": "desiderate", "visiti": "visitate", "crei": "create"},
    "utente": {"puoi": "l'utente può", "hai": "l'utente ha", "tuo": "suo", "tua": "sua", "tuoi": "propri", "tue": "proprie", "ti": "gli", "usi": "l'utente utilizza", "scegli": "l'utente sceglie", "vuoi": "l'utente desidera", "visiti": "l'utente visita", "crei": "l'utente crea"},
}
COMPANY = {"raccogliamo": "raccoglie", "usiamo": "utilizza", "utilizziamo": "utilizza", "condividiamo": "condivide", "conserviamo": "conserva", "trattiamo": "tratta", "possiamo": "può", "comunichiamo": "comunica", "adottiamo": "adotta",
           "vendiamo": "vende", "trasferiamo": "trasferisce", "riceviamo": "riceve", "registriamo": "registra", "elaboriamo": "elabora"}


def rephrase(text: str) -> str:
    words = {}
    if random.random() < 0.6: words.update(random.choice(list(READER.values())))
    if random.random() < 0.3:
        name = random.choice(["il titolare", "la società", "la fondazione"])
        words.update({we: f"{name} {it}" for we, it in COMPANY.items()})
    return re.sub(r"\w+", lambda m: words.get(m[0].lower(), m[0]), text)


def fill(text: str) -> str:
    if LANG == "it": text = rephrase(text)
    text = re.sub(r"\{(\w+)\}", lambda m: random.choice(SLOTS[m[1]]), text)
    return text[0].upper() + text[1:]


def vector(labels: str) -> list[float]:
    unknown = set(labels.split()) - set(LABELS)
    assert not unknown, f"unknown labels: {unknown}"
    return [float(l in labels.split()) for l in LABELS]


def load_train():
    """The sentences of train.csv one by one, then paragraphs made of them, as (text, label vector)."""
    with (HERE / LANG / "train.csv").open(encoding="utf-8") as f:
        pool = [(r["text"], vector(r["labels"])) for r in csv.DictReader(f)]
    rows = [(fill(t), y) for t, y in pool for _ in range(4 if "{" in t or LANG == "it" else 2)]
    # A paragraph is mostly about one thing: one label, or none, gives most of its sentences.
    about = [[r for r in pool if r[1][i]] for i in range(len(LABELS))] + [[r for r in pool if not any(r[1])]]
    for _ in range(PARAGRAPHS):
        main = random.choice(about)
        parts = [random.choice(main if random.random() < 0.8 else pool) for _ in range(random.choice([2, 2, 3, 3, 4, 5, 6, 8]))]
        rows.append((" ".join(fill(t) for t, _ in parts), [max(v) for v in zip(*(y for _, y in parts))]))
    return rows


def load_test():
    """source -> clauses of a real policy, as (text, label vector)"""
    out = defaultdict(list)
    with (HERE / LANG / "test.csv").open(encoding="utf-8") as f:
        for r in csv.DictReader(f):
            out[r["source"]].append((r["text"], vector(r["labels"])))
    return out


def add_joined(words, vectors):
    """The Italian vectors come from a text where "della" was cut into "di la" and "inviarti" into "inviar ti": those words get the mean of their parts."""
    at = {w: i for i, w in enumerate(words)}
    joined = {}
    for start, of in {"de": "di", "a": "a", "da": "da", "ne": "in", "su": "su"}.items():
        for end, article in {"l": "il", "llo": "lo", "lla": "la", "i": "i", "gli": "gli", "lle": "le", "ll": "la"}.items():
            joined[start + end] = (of, article)
    for verb in [w for w in words[:8000] if re.search("[aei]re$", w)]:
        for end in ["mi", "ti", "ci", "vi", "si", "lo", "la", "li", "le", "ne"]:
            joined[verb[:-1] + end] = (verb, end)
    for w, parts in joined.items():
        if w not in at and all(p in at for p in parts):
            words.append(w)
            vectors.append(np.mean([vectors[at[p]] for p in parts], axis=0))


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
    ap.add_argument("--lang", choices=["en", "it"], default="en")  # read above, as LANG
    ap.add_argument("--units", type=int, default=96)
    ap.add_argument("--out", type=Path, default=HERE / "out" / LANG)
    args = ap.parse_args()
    import tensorflow as tf
    random.seed(7), np.random.seed(7), tf.random.set_seed(7)

    rows, real = load_train(), load_test()
    vrows = real.pop(VAL)
    trows = [r for part in real.values() for r in part]
    print(f"train {len(rows)}, val {len(vrows)}, test {len(trows)}; positives",
          dict(zip(LABELS, (np.array([r[1] for r in rows]) == 1).sum(0))), flush=True)

    # The most common words of the vectors plus every training word it knows: the site meets words train.csv never used.
    seen = Counter(t for r in rows for t in tokenize(r[0]))
    words, vectors = [], []
    with gzip.open(DATA / VECTORS, "rt", encoding="utf-8", errors="replace") as f:
        next(f)
        for rank, line in enumerate(f):
            w, rest = line.split(" ", 1)
            if re.fullmatch(TOKEN, w) and (rank < COMMON_WORDS or w in seen or (LANG == "it" and re.search("(iamo|remo)$", w))):
                words.append(w)
                vectors.append(np.array(rest.split(), "float32"))
    if LANG == "it": add_joined(words, vectors)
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
            loss = -tf.reduce_mean(y * tf.math.log(p) + (1 - y) * tf.math.log(1 - p))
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

    y = np.array([r[1] for r in trows])
    p, r, f, tp, fp, fn = prf(y, (predict(model, [r[0] for r in trows], index) >= thresholds).astype(float))
    metrics = {"valMacroF1": round(float(best), 4), "clauses": {"train": len(rows), "val": len(vrows), "test": len(trows)},
               "macroF1": round(float(f.mean()), 3), "microF1": round(float(2 * tp.sum() / (2 * tp.sum() + fp.sum() + fn.sum())), 3),
               "labels": {l: {"precision": round(float(p[i]), 3), "recall": round(float(r[i]), 3), "f1": round(float(f[i]), 3), "support": int(y[:, i].sum())} for i, l in enumerate(LABELS)}}
    print(json.dumps(metrics, indent=1))

    args.out.mkdir(exist_ok=True, parents=True)
    model.save(args.out / "model.h5", include_optimizer=False)
    (args.out / "metrics.json").write_text(json.dumps(metrics, indent=1))
    (args.out / "vocab.json").write_text(json.dumps({"labels": LABELS, "thresholds": [round(float(t), 2) for t in thresholds], "buckets": BUCKETS, "tokenRe": TOKEN, "words": words}))
    # A few made-up clauses with Python's scores: lib/analyze.check.ts checks that TensorFlow.js gives the same ones.
    texts = {"en": ["We share your email address with advertising partners.", "We keep your account data for 30 days, then we delete it.", "Cookies."],
             "it": ["Condividiamo il tuo indirizzo email con i partner pubblicitari.", "Conserviamo i dati dell’account per 30 giorni, poi li cancelliamo.", "Finalità."]}[LANG]
    (args.out / "parity.json").write_text(json.dumps([{"text": t, "scores": [float(v) for v in p]} for t, p in zip(texts, predict(model, texts, index))]))


if __name__ == "__main__":
    assert tokenize("We don't keep E-mail for 30 days.") == ["we", "don", "t", "keep", "e", "mail", "for", "30", "days"]
    assert vector("usage rights") == [0, 1, 0, 0, 0, 1, 0] and "{" not in fill("{data} for {time}")
    assert encode("we zzz", {"we": 2}) == [2, 1] + [0] * 14
    main()
