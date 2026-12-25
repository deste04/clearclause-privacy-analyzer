import { readHtml, textToBlocks } from "@/lib/fetchPolicy";
import { check, checkUrl, fail, MAX_CHARS } from "@/lib/report";

const send = ({ status, body }: Awaited<ReturnType<typeof check>>) => Response.json(body, { status });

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
