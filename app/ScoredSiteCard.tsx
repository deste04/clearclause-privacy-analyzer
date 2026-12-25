"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Text } from "@astryxdesign/core/Text";
import { band } from "@/lib/score";
import { analysisPath, hostOf, logoOf, slugOf, type Site } from "@/lib/sites";
import { CountUp } from "./CountUp";

type Found = { score: number; worst: string[] };

/** A site with its score and what weighs the most on it. Until they arrive, or if they can't, it shows the site's address. */
export function ScoredSiteCard({ name, url }: Site) {
  const [found, setFound] = useState<Found>();
  useEffect(() => {
    const gone = new AbortController();
    fetch(`/api/score/${slugOf(name)}`, { signal: gone.signal }).then((res) => (res.ok ? res.json() : undefined)).then(setFound).catch(() => {});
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
        <strong>{found && <CountUp value={found.score} />}</strong>
        <span className="scored-site-bar"><span style={{ transform: `scaleX(${(found?.score ?? 0) / 100})` }} /></span>
        <Text type="supporting" maxLines={1} className="scored-site-worst">{found?.worst.length ? <><span className="scored-site-prefix">Watch for: </span>{found.worst.join(", ")}</> : "\u00a0"}</Text>
      </div>
    </ClickableCard>
  );
}
