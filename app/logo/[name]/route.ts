import { iconOf } from "@/lib/logo";
import { siteBySlug } from "@/lib/sites";

/** /logo/netflix: the icon of a listed site, kept 29 days by the CDN and one by the browser: Brandfetch allows 30. */
export async function GET(_: Request, { params }: RouteContext<"/logo/[name]">) {
  const site = siteBySlug((await params).name);
  const icon = site && (await iconOf(site.url));
  if (!icon) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, s-maxage=3600" } });
  return new Response(icon.bytes, { headers: { "Content-Type": icon.type, "Cache-Control": "public, max-age=86400, s-maxage=2505600" } });
}
