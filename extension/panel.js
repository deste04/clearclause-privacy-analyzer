// Where ClearClause runs. Change it together with the addresses in manifest.json.
const SITE = "https://clearclause-app.vercel.app";

// Runs in the page being read. Sends its HTML, not its plain text: titles and lists tell which sentences go together.
// Without what is never read it stays well under the server's limit (4.5 MB on Vercel).
function readPage() {
  if (!document.body.innerText.trim()) return { html: "" };
  const page = document.documentElement.cloneNode(true);
  page.querySelectorAll("script, style, noscript, template, svg, img, picture, video, canvas, iframe, link").forEach((el) => el.remove());
  return { site: location.hostname || "file", html: page.outerHTML.slice(0, 3_000_000) };
}

async function show() {
  const say = (message) => { document.querySelector("p").textContent = message; };
  const params = new URLSearchParams(location.search);
  let site, html;
  try {
    [{ result: { site, html } }] = await chrome.scripting.executeScript({ target: { tabId: Number(params.get("tab")) }, func: readPage });
  } catch {
    return say("ClearClause cannot read this page.");
  }
  if (!html) return say("There is no text on this page.");
  try {
    await fetch(`${SITE}/robots.txt`, { cache: "no-store" });
  } catch {
    return say("ClearClause is not reachable. Check your connection and click the icon again.");
  }
  const frame = document.createElement("iframe");
  frame.title = "ClearClause report";
  frame.allow = "clipboard-write; web-share";
  frame.name = html;
  frame.src = `${SITE}/analysis/text-${params.get("time")}?site=${encodeURIComponent(site)}`;
  document.body.append(frame);
}

show();
