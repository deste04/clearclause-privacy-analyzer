import { cacheLife } from "next/cache";
import { analyze, isPolicy, languageOf, type Analysis } from "./analyze";
import { fetchPolicy, type Block } from "./fetchPolicy";

const MIN_WORDS = 100;
export const MAX_CHARS = 300_000;

type Report = Analysis & { title: string; truncated: boolean; analyzedAt: number };
type Result = { status: 200; body: Report } | { status: 400 | 422; body: { error: string; unread?: true } };
export const fail = (error: string, status: 400 | 422 = 422): Result => ({ status, body: { error } });
// We could not get the text, but a browser may: the report suggests the extension.
const unread = (error: string): Result => ({ status: 422, body: { error, unread: true } });

export async function check(title: string, blocks: Block[]): Promise<Result> {
  let chars = 0;
  blocks = blocks.filter((b) => (chars += b.text.length) <= MAX_CHARS);
  const text = blocks.map((b) => b.text).join(" ");
  if (text.split(/\s+/).length < MIN_WORDS) return unread("There is too little text on this page");
  const lang = languageOf(text);
  if (!lang) return fail("We only read policies in English and Italian for now");

  if (!isPolicy(`${title} ${text}`, lang)) return fail("This doesn't look like a privacy policy");

  const result = await analyze(blocks, lang);
  // Saved with the report: one from the cache keeps the time it was made.
  return { status: 200, body: { title, truncated: chars > MAX_CHARS, analyzedAt: Date.now(), ...result } };
}

// A link's report is kept for a day at most, shared by every server instance. Failures only for a minute: a site that is down for a moment would stay broken for a day.
export async function checkUrl(url: string): Promise<Result> {
  "use cache: remote";
  let result: Result;
  try {
    const { title, blocks } = await fetchPolicy(url);
    result = await check(title, blocks);
  } catch (e) {
    result = unread(e instanceof Error ? e.message : "We could not read this link");
  }
  if (result.status === 200) cacheLife({ stale: 300, revalidate: 82_800, expire: 86_400 });
  else cacheLife("seconds");
  return result;
}
