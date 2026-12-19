import sites from "./sites.json";

// Well known policies, all on /browse; the first 12 are also on the home page. Checked on 2026-12-19: all in English,
// readable without JavaScript and open to automated reading. Facebook, Instagram, WhatsApp, TikTok, Amazon, X, LinkedIn
// and Reddit reserve or hide theirs; PayPal, Booking and The Guardian answer once, then block.
// A new site also needs its icon in public/sites/<slug>.png.
export type Site = { name: string; url: string };
export const SITES: Site[] = sites;
export const HOME_SITES = SITES.slice(0, 12);

export const slugOf = (name: string) => name.toLowerCase().replace(/ /g, "-");
export const siteBySlug = (slug: string) => SITES.find((s) => slugOf(s.name) === slug);

/**
 * The address of an analysis: /analysis/netflix for the sites above, /analysis/<host>/<path> for any other policy.
 * ponytail: https only, an http:// link is read as https; keep the scheme in the slug if a site without https matters.
 */
export function analysisPath(url: string) {
  const site = SITES.find((s) => s.url === url);
  return `/analysis/${site ? slugOf(site.name) : url.replace(/^https?:\/\//i, "").replace(/#.*$/, "")}`;
}

/** The inverse of analysisPath: "netflix" or "example.com/privacy" → the policy's link. A host has a dot, a known slug doesn't. */
export function urlOfSlug(slug: string, search = "") {
  const site = siteBySlug(slug);
  return site ? site.url : slug.split("/")[0].includes(".") ? `https://${slug}${search && `?${search}`}` : "";
}

export const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : url);
