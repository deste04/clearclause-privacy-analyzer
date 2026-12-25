import type { StructuredTextItem } from "unpdf";

type Piece = Pick<StructuredTextItem, "str" | "x" | "y" | "width" | "fontSize">;
type Line = { text: string; y: number; right: number; size: number; page: number };

const middle = (n: number[]) => n.sort((a, b) => a - b)[Math.floor(n.length / 2)] ?? 0;

/**
 * A PDF only says where each piece of text sits. This puts its lines back into paragraphs, one per row, the way pasted text is read.
 * ponytail: tables come out row by row, and titles as large and as close as the text around them stay joined to it.
 */
export function pdfToText(pages: Piece[][]): string {
  const lines: Line[] = [];
  pages.forEach((items, page) => {
    let last: Line | undefined;
    for (const { str, x, y, width, fontSize } of items) {
      if (!str.trim()) { if (last) last.text += " "; continue; }
      if (last && Math.abs(last.y - y) < fontSize / 2 && x > last.right - fontSize) {
        // Words drawn one by one may come without the space between them.
        last.text += (x - last.right > fontSize * 0.2 ? " " : "") + str;
        last.right = x + width;
      } else lines.push(last = { text: str, y, right: x + width, size: fontSize, page });
    }
  });
  // Joined letters such as "ﬁ" and odd apostrophes would hide words like "don't" from the templates.
  for (const l of lines) l.text = l.text.normalize("NFKC").replace(/[\u02BC\u2032]/g, "’").replace(/\s+/g, " ").trim();

  // Page headers and footers come back on most pages, with only the page number changing.
  const same = (l: Line) => l.text.replace(/\d+/g, "#");
  const onPages = new Map<string, Set<number>>();
  for (const l of lines) onPages.set(same(l), (onPages.get(same(l)) ?? new Set()).add(l.page));
  const body = lines.filter((l) => !/^(page )?\d+( (of|\/) \d+)?$/i.test(l.text) && onPages.get(same(l))!.size < Math.max(3, pages.length / 2));

  const pitch = middle(body.flatMap((l, i) => { const gap = i && body[i - 1].page === l.page ? body[i - 1].y - l.y : 0; return gap > 0 ? [gap / l.size] : []; }));
  const right = Math.max(...body.map((l) => l.right));
  const out: string[] = [];
  body.forEach((l, i) => {
    const bullet = /^[•●▪■◦‣·○∙]\s*/;
    const before = body[i - 1];
    const sameText = before && Math.abs(before.size - l.size) < l.size * 0.08;
    // A line that stops early ends its paragraph. A new page or column does only if the sentence had ended.
    const jumped = before && (before.page !== l.page || before.y <= l.y);
    const goesOn = sameText && !bullet.test(l.text)
      && before.right > right * 0.7 && (jumped ? !/[.:;!?]$/.test(before.text) : (before.y - l.y) / l.size < pitch * 1.25);
    if (goesOn) out[out.length - 1] += (/[a-z]-$/.test(before.text) ? "" : " ") + l.text;
    else out.push(l.text.replace(bullet, "- "));
  });
  return out.filter((t) => t !== "-").join("\n");
}

/**
 * The text of a page or file. Old ones are often not UTF-8, and not all say so: then what they declare counts, or else windows-1252,
 * which is what browsers assume in the West.
 */
export function decode(bytes: ArrayBuffer | Uint8Array, contentType = ""): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    const declared = /charset\s*=\s*["']?([\w-]+)/i;
    const charset = (contentType.match(declared) ?? new TextDecoder("latin1").decode(bytes.slice(0, 4096)).match(declared))?.[1];
    try {
      return new TextDecoder(charset || "windows-1252").decode(bytes);
    } catch {
      return new TextDecoder("windows-1252").decode(bytes); // a charset that doesn't exist
    }
  }
}

/** What a file the reader chose says: the text of a PDF, or a text or a saved web page as it is. Runs in the browser, so the file stays there. */
export async function readFile(file: File): Promise<string> {
  if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
    const text = decode(await file.arrayBuffer());
    // Scripts, styles and pictures saved inside a page weigh the most and say nothing. Same limit as the extension: the server takes 4.5 MB.
    return isHtml(text) ? text.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "").replace(/\bdata:[^"')\s>]+/gi, "").slice(0, 3_000_000) : text;
  }
  const { extractTextItems } = await import("unpdf");
  let items;
  try {
    ({ items } = await extractTextItems(new Uint8Array(await file.arrayBuffer())));
  } catch {
    throw new Error("We could not open this PDF, which may be damaged or protected by a password");
  }
  const text = pdfToText(items);
  if (!text) throw new Error("There is no text in this PDF, which may be a scan");
  return text;
}

/** A saved web page goes to the server as HTML, everything else as text. */
export const isHtml = (text: string) => /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]{0,500}?-->\s*)*<(!doctype html|html)\b/i.test(text);
