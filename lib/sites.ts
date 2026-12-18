// Well known policies on the home page. Checked on 2026-12-18: all in English, readable without JavaScript and open to
// automated reading. Facebook, Instagram, WhatsApp, TikTok, Amazon, X, LinkedIn and Reddit reserve or hide theirs;
// PayPal and Booking answer once, then block.
export const SITES: [name: string, url: string][] = [
  ["Google", "https://policies.google.com/privacy?hl=en"],
  ["Netflix", "https://help.netflix.com/legal/privacy"],
  ["Spotify", "https://www.spotify.com/us/legal/privacy-policy/"],
  ["OpenAI", "https://openai.com/policies/row-privacy-policy/"],
  ["Apple", "https://www.apple.com/legal/privacy/en-ww/"],
  ["Microsoft", "https://www.microsoft.com/en-us/privacy/privacystatement"],
  ["GitHub", "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"],
  ["Dropbox", "https://www.dropbox.com/privacy"],
  ["Snapchat", "https://values.snap.com/privacy/privacy-policy"],
  ["Discord", "https://discord.com/privacy"],
  ["Telegram", "https://telegram.org/privacy"],
  ["Wikipedia", "https://foundation.wikimedia.org/wiki/Policy:Privacy_policy"],
];

const slugOf = (name: string) => name.toLowerCase();
export const siteBySlug = (slug: string) => SITES.find(([name]) => slugOf(name) === slug);

/**
 * The address of an analysis: /analysis/netflix for the sites above, /analysis/<host>/<path> for any other policy.
 * ponytail: https only, an http:// link is read as https; keep the scheme in the slug if a site without https matters.
 */
export function analysisPath(url: string) {
  const site = SITES.find(([, u]) => u === url);
  return `/analysis/${site ? slugOf(site[0]) : url.replace(/^https?:\/\//i, "").replace(/#.*$/, "")}`;
}

/** The inverse of analysisPath: "netflix" or "example.com/privacy" → the policy's link. A host has a dot, a known slug doesn't. */
export function urlOfSlug(slug: string, search = "") {
  const site = siteBySlug(slug);
  return site ? site[1] : slug.split("/")[0].includes(".") ? `https://${slug}${search && `?${search}`}` : "";
}

export const hostOf = (url: string) => (URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : url);
