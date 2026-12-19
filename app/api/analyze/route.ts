import { analyze, isEnglish } from "@/lib/analyze";
import { fetchPolicy, readHtml, textToBlocks, type Block } from "@/lib/fetchPolicy";

const MIN_WORDS = 100;
const MAX_CHARS = 300_000;

const fail = (error: string, status = 422) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  const pasted = typeof body?.text === "string" ? body.text.slice(0, MAX_CHARS) : "";
  const html = typeof body?.html === "string" ? body.html : "";
  let title = "";
  let blocks: Block[];
  if (pasted.trim()) blocks = textToBlocks(pasted);
  else if (html.trim()) {
    try {
      ({ title, blocks } = readHtml(html));
    } catch {
      return fail("We could not read this page");
    }
  } else if (url) {
    try {
      ({ title, blocks } = await fetchPolicy(url));
    } catch (e) {
      return fail(e instanceof Error ? e.message : "We could not read this link");
    }
  } else return fail("A link or a text is required", 400);

  let chars = 0;
  blocks = blocks.filter((b) => (chars += b.text.length) <= MAX_CHARS);
  const text = blocks.map((b) => b.text).join(" ");
  if (text.split(/\s+/).length < MIN_WORDS) return fail("There is too little text on this page");
  if (!isEnglish(text)) return fail("We only read policies in English for now");

  // The network only knows policies and would find categories in any text, a recipe included.
  if ((`${title} ${text}`.match(/\bprivacy\b|\b(personal|your) (data|information)\b|\bGDPR\b|\bthird part(y|ies)\b/gi)?.length ?? 0) < 3) return fail("This doesn't look like a privacy policy");

  const result = await analyze(blocks);
  return Response.json({ title, truncated: chars > MAX_CHARS, ...result });
}
