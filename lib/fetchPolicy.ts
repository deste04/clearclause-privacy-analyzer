import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";
import { decode } from "./fileText";

const blocked = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16], ["100.64.0.0", 10]] as const)
  blocked.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [["::", 128], ["::1", 128], ["fc00::", 7], ["fe80::", 10]] as const)
  blocked.addSubnet(net, bits, "ipv6");

// Blocks URLs pointing to the local network (SSRF). ponytail: no DNS pinning, add it if exposed to hostile users.
async function assertPublic(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Invalid link");
  const addrs = await lookup(url.hostname.replace(/^\[|\]$/g, ""), { all: true }).catch(() => { throw new Error("Site not found"); });
  for (const { address, family } of addrs) {
    const v4mapped = address.startsWith("::ffff:") && isIP(address.slice(7)) === 4;
    if (v4mapped ? blocked.check(address.slice(7), "ipv4") : blocked.check(address, family === 6 ? "ipv6" : "ipv4"))
      throw new Error("Link not allowed");
  }
}

const UA = "Mozilla/5.0 ClearClause";

const BOT_WALL =
  /enable (cookies|javascript)|security service to protect|checking your browser|verify (you are|that you are) (a )?human|just a moment|attention required|access denied|are you a robot|captcha/i;

// Crawlers whose block in robots.txt reserves text and data mining (EU Directive 2019/790, art. 4).
const TDM_AGENTS = /^(\*|clearclause|gptbot|ccbot|google-extended|claudebot|anthropic-ai|applebot-extended|perplexitybot|bytespider|meta-externalagent|cohere-ai|ai2bot)$/i;
const TDM_ERROR = "This site reserves its texts from automated analysis";

/**
 * True when the site's robots.txt disallows this path to a TDM_AGENTS crawler. Unreachable robots.txt counts as no reservation.
 * ponytail: Allow lines don't override Disallow, which only errs on the side of not reading; no /.well-known/tdmrep.json.
 */
export function robotsReserves(robots: string, path: string) {
  let agents: string[] = [];
  let inRules = false;
  for (const line of robots.split(/\r?\n/)) {
    const [key, ...rest] = line.replace(/#.*/, "").split(":");
    const field = key.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (field === "user-agent") {
      if (inRules) {
        agents = [];
        inRules = false;
      }
      agents.push(value);
    } else if (field === "allow" || field === "disallow") {
      inRules = true;
      if (field !== "disallow" || !value || !agents.some((a) => TDM_AGENTS.test(a))) continue;
      // Robots patterns: * is any text, a trailing $ ends the path; the rest is literal.
      if (new RegExp("^" + value.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")).test(path)) return true;
    }
  }
  return false;
}

// robots.txt per site, kept 10 minutes: several checks on one site ask for it once. "" when unreachable.
const robotsCache = new Map<string, { at: number; text: Promise<string> }>();
function robotsTxt(url: URL): Promise<string> {
  const hit = robotsCache.get(url.origin);
  if (hit && Date.now() - hit.at < 600_000) return hit.text;
  const text = fetch(new URL("/robots.txt", url), { redirect: "manual", signal: AbortSignal.timeout(4000), headers: { "user-agent": UA } })
    .then(async (res) => (res.ok ? (await res.text()).slice(0, 500_000) : ""))
    .catch(() => "");
  robotsCache.set(url.origin, { at: Date.now(), text });
  return text;
}

async function tdmReserved(url: URL) {
  return robotsReserves(await robotsTxt(url), url.pathname + url.search);
}

export type Block = { kind: "heading" | "item" | "text"; text: string };

const SKIP = /^(script|style|noscript|template|svg|button|select|form|iframe|nav|header|footer|aside)$/i;
const BLOCK = /^(p|div|section|article|main|ul|ol|li|dl|dt|dd|table|thead|tbody|tr|td|th|h[1-6]|blockquote|pre|br|hr|details|summary|figure|address|body)$/i;

// Page controls that are not part of the text.
const JUNK = /^(back to top|print|skip to (main )?content)$/i;
const NUMBERED = /^(\d{1,2}(\.\d+)*\.?|[IVXL]+\.|[A-Z]\.)\s+\S/;

/** A paragraph used as a title: short, without final punctuation, and numbered ("IV. Your rights") or all in bold. */
function looksLikeHeading(el: Element) {
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!text || text.split(" ").length > 12 || /[.;:,]$/.test(text)) return false;
  if (NUMBERED.test(text)) return true;
  const bold = [...el.querySelectorAll("b, strong")].filter((b) => !b.parentElement?.closest("b, strong")).map((b) => b.textContent).join("");
  return bold.replace(/\s+/g, "") === text.replace(/\s+/g, "");
}

/** A list item that opens with its title in bold, then a nested list: an outline such as "<li><b>Your rights</b><ol>…" (Yahoo). */
function leadsWithTitle(node: Node, text: string) {
  const first = (node as Element).firstElementChild;
  return node.nodeName === "LI" && !!first && /^(b|strong)$/i.test(first.nodeName) && text.split(" ").length <= 12 && !/[.;:,]$/.test(text)
    && (first.textContent ?? "").replace(/\s+/g, " ").trim() === text;
}

/** The page as headings, list items and paragraphs, in reading order. */
export function toBlocks(root: Node): Block[] {
  const out: Block[] = [];
  let buffer = "";
  function flush(kind: Block["kind"]) {
    const text = buffer.replace(/\s+/g, " ").trim();
    buffer = "";
    if (text && !JUNK.test(text)) out.push({ kind, text });
  }
  function walk(node: Node, kind: Block["kind"]) {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) buffer += child.textContent;
      if (child.nodeType !== 1 || SKIP.test(child.nodeName)) continue;
      const name = child.nodeName.toLowerCase();
      if (!BLOCK.test(name)) { walk(child, kind); continue; }
      flush(kind === "item" && leadsWithTitle(node, buffer.replace(/\s+/g, " ").trim()) ? "heading" : kind);
      const own = /^(h[1-6]|summary)$/.test(name) || (kind === "text" && /^(p|div)$/.test(name) && looksLikeHeading(child as Element))
        ? "heading" : name === "li" ? "item" : kind;
      walk(child, own);
      flush(own);
    }
  }
  walk(root, "text");
  flush("text");
  return out;
}

/** Pasted text: one block per line, bullets become list items, short lines without a full stop become headings. */
export function textToBlocks(text: string): Block[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => {
    const item = line.match(/^(?:[-*•–]|\(?[a-z0-9]{1,2}[.)])\s+(.*)$/i);
    if (/^[-*•–]/.test(line) && item) return { kind: "item", text: item[1] };
    if (line.split(/\s+/).length <= 10 && !/[.;:,]$/.test(line)) return { kind: "heading", text: line };
    return { kind: "text", text: line };
  });
}

const length = (blocks: Block[]) => blocks.reduce((n, b) => n + b.text.length, 0);
const headings = (blocks: Block[]) => blocks.filter((b) => b.kind === "heading").length;

/** The title and the blocks of a page's HTML, downloaded here or sent by the Chrome extension. */
export function readHtml(raw: string): { title: string; blocks: Block[] } {
  const html = raw.slice(0, 5_000_000).replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, "");
  const { document } = parseHTML(html);
  const title = (document.querySelector("title")?.textContent ?? "").replace(/\s+/g, " ").trim();
  const page = document.body ? toBlocks(document.querySelector("main") ?? document.body) : [];
  // Readability drops banners and menus, but on long policies it also drops whole sections (Google's on retention)
  // or every section title (OpenAI's): then the full page is used.
  const content = new Readability(document).parse()?.content;
  const article = content ? toBlocks(parseHTML(`<html><body>${content}</body></html>`).document.body) : [];
  const keeps = length(article) > length(page) * 0.9 && headings(article) >= headings(page) / 2 - 1;
  return { title, blocks: keeps ? article : page };
}

/** Downloads a privacy policy and returns its title and its blocks. Pages that reserve text and data mining are refused. */
export async function fetchPolicy(raw: string): Promise<{ title: string; blocks: Block[] }> {
  let url = URL.canParse(raw) ? new URL(raw) : undefined;
  if (!url) throw new Error("Invalid link");
  for (let hop = 0; hop < 6; hop++) {
    await assertPublic(url);
    if (await tdmReserved(url)) throw new Error(TDM_ERROR);
    const res: Response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10_000), headers: { "user-agent": UA, "accept-language": "en" } })
      .catch(() => { throw new Error("The site is not responding"); });
    const next = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && next) { url = new URL(next, url); continue; }
    if (!res.ok) throw new Error(`Page not reachable (${res.status})`);
    // TDMRep reservation, as an HTTP header or a meta tag: the page is dropped unread.
    if (res.headers.get("tdm-reservation")?.trim() === "1") throw new Error(TDM_ERROR);
    if (!/html|text\/plain/i.test(res.headers.get("content-type") ?? "html")) throw new Error("This link is not a web page");
    const html = decode(await res.arrayBuffer(), res.headers.get("content-type") ?? "").slice(0, 5_000_000);
    const tdmMeta = html.match(/<meta[^>]+name=["']tdm-reservation["'][^>]*>/i)?.[0].match(/content=["']\s*1\s*["']/i);
    if (tdmMeta) throw new Error(TDM_ERROR);
    const { title, blocks } = readHtml(html);
    if (length(blocks) < 1500 && BOT_WALL.test(`${title} ${blocks.map((b) => b.text).join(" ")}`))
      throw new Error("This site blocks automated downloads");
    return { title, blocks };
  }
  throw new Error("Too many redirects");
}
