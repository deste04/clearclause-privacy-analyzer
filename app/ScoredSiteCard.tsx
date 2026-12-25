"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Ring } from "loading-dev";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Text } from "@astryxdesign/core/Text";
import { band } from "@/lib/score";
import { analysisPath, hostOf, logoOf, slugOf, type Site } from "@/lib/sites";
import { CountUp } from "./CountUp";

type Found = { score: number; worst: string[] };

/** A site with its score and what weighs the most on it. Until they arrive a ring turns in place of the score. If they can't, only the site's address stays. */
export function ScoredSiteCard({ name, url }: Site) {
  const [found, setFound] = useState<Found | null>(); // undefined while loading, null when there is no score
  useEffect(() => {
    const gone = new AbortController();
    fetch(`/api/score/${slugOf(name)}`, { signal: gone.signal }).then((res) => (res.ok ? res.json() : null)).then(setFound).catch(() => { if (!gone.signal.aborted) setFound(null); });
    return () => gone.abort();
  }, [name]);
  const verdict = found && band(found.score);
  return (
    <ClickableCard label={`${name} privacy policy${verdict ? `, ${found.score} out of 100, ${verdict.label}` : ""}`} href={analysisPath(url)} padding={4}>
      <div className="scored-site" data-tone={verdict?.tone}>
        <Image src={logoOf(url)} alt="" width={40} height={40} className="site-icon" unoptimized />
        <div className="scored-site-name">
          <Text type="large" weight="semibold" maxLines={1}>{name}</Text>
          <Text type="supporting" color="secondary" maxLines={1}>{verdict?.label ?? hostOf(url)}</Text>
        </div>
        <strong>{found ? <CountUp value={found.score} /> : found === undefined && <Ring size={28} />}</strong>
        <span className="scored-site-bar"><span style={{ transform: `scaleX(${(found?.score ?? 0) / 100})` }} /></span>
        <Text type="supporting" maxLines={1} className="scored-site-worst">{found?.worst.length ? <><span className="scored-site-prefix">Watch for: </span>{found.worst.join(", ")}</> : "\u00a0"}</Text>
      </div>
    </ClickableCard>
  );
}
