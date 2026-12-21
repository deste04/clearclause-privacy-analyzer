import sites from "./sites.json";

// Well known policies, all on /browse; the first 12 are also on the home page. Checked on 2026-12-19: all in English,
// readable without JavaScript and open to automated reading. Facebook, Instagram, WhatsApp, TikTok, Amazon, X, LinkedIn
// and Reddit reserve or hide theirs; PayPal, Booking and The Guardian answer once, then block.
// Adobe, Epic Games, Intel, Sony, Tripadvisor and Zalando refuse the production server, and 23andMe reserves its US texts: try a new site online, not only here.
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

/** What to call the subject of an analysis: "Netflix", "example.com", or undefined for a pasted text. */
export function nameOfSlug(slug: string) {
  const url = urlOfSlug(slug);
  return siteBySlug(slug)?.name ?? (url ? hostOf(url) : undefined);
}

export const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : url);

/** The site's icon from Brandfetch's Logo API, by its domain: policies.google.com → google.com. Only browsers may load it. */
// ponytail: last two labels of the host, wrong for hosts like example.co.uk; add a domain to sites.json if one appears.
export const logoOf = (url: string) =>
  `https://cdn.brandfetch.io/${hostOf(url).split(".").slice(-2).join(".")}/w/128/h/128/type/icon?c=${process.env.NEXT_PUBLIC_BRANDFETCH_CLIENT_ID}`;

const SORTED = [...SITES].sort((a, b) => a.name.localeCompare(b.name, "en"));
const plain = (text: string) => text.toLowerCase().replace(/^https?:\/\/(www\.)?|[^a-z0-9]/g, "");

/** The sites matching a search by name or address, names that start with it first. Spaces, case and punctuation don't count. */
export function searchSites(query: string) {
  const q = plain(query.trim());
  if (!q) return query.trim() ? [] : SORTED;
  const found = SORTED.filter(({ name, url }) => plain(name).includes(q) || plain(hostOf(url)).includes(q));
  const first = (s: Site) => plain(s.name).startsWith(q);
  return [...found.filter(first), ...found.filter((s) => !first(s))];
}
