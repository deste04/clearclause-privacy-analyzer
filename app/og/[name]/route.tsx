/* eslint-disable @next/next/no-img-element -- drawn into a PNG, next/image doesn't apply */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { analyze } from "@/lib/analyze";
import { fetchPolicy } from "@/lib/fetchPolicy";
import { band, totalScore } from "@/lib/score";
import { siteBySlug } from "@/lib/sites";
import { ogFrame } from "../../ogFrame";

const COLORS = { good: "#3ddc84", mid: "#ffb020", bad: "#ff6161" };
const DAY = 86_400;
const LENGTH = 2 * Math.PI * 52;

/** The score, or undefined when the policy can't be read in time: crawlers give up after a few seconds. */
async function scoreOf(url: string) {
  const score = fetchPolicy(url).then(({ blocks }) => analyze(blocks)).then(({ sections }) => totalScore(sections)).catch(() => undefined);
  return Promise.race([score, new Promise<undefined>((done) => setTimeout(done, 7000))]);
}

/**
 * /og/netflix: the preview image of an analysis. Only the sites of lib/sites.json get a score, kept a day by the CDN.
 * Any other address is a plain host name: nothing is downloaded for it.
 */
export async function GET(_: Request, { params }: RouteContext<"/og/[name]">) {
  const { name } = await params;
  const site = siteBySlug(name);
  if (!site && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(name)) return new Response("Not found", { status: 404 });

  const [score, icon] = site
    ? await Promise.all([scoreOf(site.url), readFile(path.join(process.cwd(), "public", "sites", `${name}.png`), "base64")])
    : [];
  const title = site?.name ?? name.replace(/^www\./, "");
  const verdict = score === undefined ? undefined : band(score);
  // Without its score a listed site is asked again after a minute.
  const seconds = site && !verdict ? 60 : DAY;

  return ogFrame(
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 60 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          {icon && <img src={`data:image/png;base64,${icon}`} width={96} height={96} style={{ borderRadius: 20, background: "#fff", padding: 8 }} alt="" />}
          <div style={{ fontSize: title.length > 24 ? 48 : 80, fontWeight: 700, lineHeight: 1.1, wordBreak: "break-all" }}>{title.length > 60 ? `${title.slice(0, 59)}…` : title}</div>
        </div>
        {verdict && <div style={{ fontSize: 44, color: COLORS[verdict.tone] }}>{verdict.label}</div>}
        <div style={{ fontSize: 32, color: "#9e9e9e" }}>What its privacy policy says, in plain words.</div>
      </div>
      {verdict && (
        <div style={{ display: "flex", position: "relative", width: 260, height: 260, alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <svg width="260" height="260" viewBox="0 0 120 120" style={{ position: "absolute", top: 0, left: 0 }}>
            <circle cx="60" cy="60" r="52" fill="none" stroke="#3a3a3a" strokeWidth="9" />
            <circle cx="60" cy="60" r="52" fill="none" stroke={COLORS[verdict.tone]} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(LENGTH * score!) / 100} ${LENGTH}`} transform="rotate(-90 60 60)" />
          </svg>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1, color: COLORS[verdict.tone] }}>{String(score)}</div>
          <div style={{ fontSize: 26, color: "#9e9e9e" }}>out of 100</div>
        </div>
      )}
    </div>,
    { "cache-control": `public, max-age=${seconds}, s-maxage=${seconds}` },
  );
}
