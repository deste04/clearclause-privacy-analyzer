import { cacheLife } from "next/cache";
import { analyze, isEnglish, isPolicy } from "@/lib/analyze";
import { fetchPolicy, readHtml, textToBlocks, type Block } from "@/lib/fetchPolicy";

const MIN_WORDS = 100;
const MAX_CHARS = 300_000;

type Result = { status: number; body: object };
const fail = (error: string, status = 422): Result => ({ status, body: { error } });
// We could not get the text, but a browser may: the report suggests the extension.
const unread = (error: string): Result => ({ status: 422, body: { error, unread: true } });

async function check(title: string, blocks: Block[]): Promise<Result> {
  let chars = 0;
  blocks = blocks.filter((b) => (chars += b.text.length) <= MAX_CHARS);
  const text = blocks.map((b) => b.text).join(" ");
  if (text.split(/\s+/).length < MIN_WORDS) return unread("There is too little text on this page");
  if (!isEnglish(text)) return fail("We only read policies in English for now");

  if (!isPolicy(`${title} ${text}`)) return fail("This doesn't look like a privacy policy");

  const result = await analyze(blocks);
  // Saved with the report: one from the cache keeps the time it was made.
  return { status: 200, body: { title, truncated: chars > MAX_CHARS, analyzedAt: Date.now(), ...result } };
}

// A link's report is kept for a day at most, shared by every server instance. Failures only for a minute: a site that is down for a moment would stay broken for a day.
async function checkUrl(url: string): Promise<Result> {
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

const send = ({ status, body }: Result) => Response.json(body, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  const pasted = typeof body?.text === "string" ? body.text.slice(0, MAX_CHARS) : "";
  const html = typeof body?.html === "string" ? body.html : "";
  // Pasted text and page HTML are never cached: they can be anyone's.
  if (pasted.trim()) return send(await check("", textToBlocks(pasted)));
  if (html.trim()) {
    let read;
    try {
      read = readHtml(html);
    } catch {
      return send(fail("We could not read this page"));
    }
    return send(await check(read.title, read.blocks));
  }
  if (url) return send(await checkUrl(url));
  return send(fail("A link or a text is required", 400));
}
