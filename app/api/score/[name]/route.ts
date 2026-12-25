import { checkUrl } from "@/lib/report";
import { totalScore, worst } from "@/lib/score";
import { siteBySlug } from "@/lib/sites";

/** /api/score/netflix: the score of a listed site and what weighs the most on it, for its card. It is the same report the analysis shows, and the CDN keeps it an hour. */
export async function GET(_: Request, { params }: RouteContext<"/api/score/[name]">) {
  const site = siteBySlug((await params).name);
  if (!site) return Response.json({ error: "Not found" }, { status: 404 });
  const report = await checkUrl(site.url);
  if (report.status !== 200) return Response.json(report.body, { status: report.status });
  const { sections } = report.body;
  return Response.json({ score: totalScore(sections), worst: worst(sections, 2).map((w) => w.item.title) }, { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } });
}
