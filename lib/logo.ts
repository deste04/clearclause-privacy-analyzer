import { domainOf } from "./sites";

type Logo = { type: string; formats: { src: string; format: string }[] };

/** A site's icon from Brandfetch's Brand API, server side only. Undefined if the key is missing or anything fails. */
export async function iconOf(url: string) {
  const key = process.env.BRANDFETCH_API_KEY;
  if (!key) return;
  try {
    const brand = await fetch(`https://api.brandfetch.io/v2/brands/${domainOf(url)}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(3000) });
    if (!brand.ok) return;
    const { logos = [] }: { logos?: Logo[] } = await brand.json();
    // The preview image renderer reads PNG and JPEG, not WebP.
    const src = ["icon", "symbol"]
      .flatMap((type) => logos.filter((l) => l.type === type))
      .flatMap((l) => l.formats)
      .find((f) => f.format === "png" || f.format === "jpeg")?.src;
    if (!src) return;
    const image = await fetch(src, { signal: AbortSignal.timeout(3000) });
    if (!image.ok) return;
    return { type: image.headers.get("content-type") ?? "image/png", bytes: await image.arrayBuffer() };
  } catch {}
}
