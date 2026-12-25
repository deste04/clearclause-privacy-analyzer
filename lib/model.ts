import { readFile } from "node:fs/promises";
import path from "node:path";
import * as tf from "@tensorflow/tfjs";
import { setWasmPaths } from "@tensorflow/tfjs-backend-wasm";
import type { Category, Lang } from "./topics";

const DIR = path.join(process.cwd(), "models");

type Loaded = { model: tf.LayersModel; index: Map<string, number>; labels: Category[]; thresholds: number[]; buckets: number[]; tokenRe: RegExp };
// Kept on globalThis: a dev hot reload re-runs this module, and tfjs refuses to register the same layers twice.
const cache = globalThis as { clearClauseModels?: Partial<Record<Lang, Promise<Loaded>>> };

async function load(lang: Lang): Promise<Loaded> {
  const dir = path.join(DIR, lang);
  // WebAssembly runs the BiLSTM several times faster than plain JavaScript.
  setWasmPaths(path.join(process.cwd(), "node_modules/@tensorflow/tfjs-backend-wasm/dist/"));
  await tf.setBackend("wasm");
  const json = JSON.parse(await readFile(path.join(dir, "model.json"), "utf8"));
  const specs = json.weightsManifest.flatMap((g: { weights: tf.io.WeightsManifestEntry[] }) => g.weights);
  const buffers = await Promise.all(
    json.weightsManifest.flatMap((g: { paths: string[] }) => g.paths).map((p: string) => readFile(path.join(dir, p))),
  );
  const weightData = new Uint8Array(Buffer.concat(buffers)).buffer;
  const model = await tf.loadLayersModel(tf.io.fromMemory({ modelTopology: json.modelTopology, weightSpecs: specs, weightData }));
  const vocab = JSON.parse(await readFile(path.join(dir, "vocab.json"), "utf8"));
  const index = new Map<string, number>(vocab.words.map((w: string, i: number) => [w, i + 2]));
  return { model, index, labels: vocab.labels, thresholds: vocab.thresholds, buckets: vocab.buckets, tokenRe: new RegExp(vocab.tokenRe, "g") };
}

export type Scores = Record<Category, number>;

/** For each text, the probability (0..1) of every category. `thresholds` says from where each one counts. */
export async function classify(texts: string[], lang: Lang): Promise<{ scores: Scores[]; thresholds: Scores }> {
  const { model, index, labels, thresholds, buckets, tokenRe } = await ((cache.clearClauseModels ??= {})[lang] ??= load(lang));
  const max = buckets[buckets.length - 1];
  const named = (values: ArrayLike<number>) => Object.fromEntries(labels.map((l, i) => [l, values[i]])) as Scores;
  // Same padding as ml/train.py: each text is padded to the first bucket that fits, and texts of one bucket run together.
  const groups = new Map<number, { at: number; ids: number[] }[]>();
  texts.forEach((text, at) => {
    const ids = (text.toLowerCase().match(tokenRe) ?? []).slice(0, max).map((t) => index.get(t) ?? 1);
    const size = buckets.find((b) => ids.length <= b) ?? max;
    while (ids.length < size) ids.push(0);
    groups.set(size, [...(groups.get(size) ?? []), { at, ids }]);
  });
  const scores: Scores[] = new Array(texts.length);
  for (const [size, rows] of groups) {
    for (let i = 0; i < rows.length; i += 32) {
      const batch = rows.slice(i, i + 32);
      const input = tf.tensor2d(batch.map((r) => r.ids), [batch.length, size], "int32");
      const out = model.predict(input) as tf.Tensor;
      const p = await out.data();
      tf.dispose([input, out]);
      batch.forEach((r, j) => { scores[r.at] = named(p.slice(j * labels.length, (j + 1) * labels.length)); });
      // tfjs blocks the thread: let other requests in between batches.
      await new Promise((r) => setImmediate(r));
    }
  }
  return { scores, thresholds: named(thresholds) };
}
