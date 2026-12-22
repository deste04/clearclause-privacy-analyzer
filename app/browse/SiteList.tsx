"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { HStack } from "@astryxdesign/core/HStack";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { Link2, Search } from "lucide-react";
import { analysisPath, searchSites } from "@/lib/sites";
import { SiteCard } from "../SiteCard";
import { useFocusKey } from "../useFocusKey";

export function SiteList() {
  const [query, setQuery] = useState("");
  const router = useRouter();
  useFocusKey("site-search-input");
  const found = searchSites(query);
  const first = query.trim() ? found[0] : undefined;

  return (
    <VStack gap={4}>
      <div className="site-search" style={{ width: "100%", maxWidth: 640, marginInline: "auto" }}>
        <TextInput
          id="site-search-input"
          label="Search sites"
          isLabelHidden
          placeholder="Search sites"
          size="lg"
          startIcon={<Search size={18} />}
          value={query}
          onChange={setQuery}
          onEnter={() => first && router.push(analysisPath(first.url))}
          onKeyDown={(e) => e.key === "Escape" && (query ? setQuery("") : e.currentTarget.blur())}
          autoComplete="off"
          hasSpellCheck={false}
          hasClear
        />
        {!query && <span className="kbd-hint" aria-hidden><Kbd keys="f" /></span>}
      </div>
      <HStack vAlign="center" hAlign="center" gap={4} style={{ minHeight: query.trim() ? 24 : 0 }}>
        <Text type="supporting" color="secondary" role="status">{query.trim() && `${found.length} ${found.length === 1 ? "site" : "sites"}`}</Text>
        {first && (
          <span className="kbd-hint">
            <Text type="supporting" color="secondary"><Kbd keys="enter" /> opens {first.name}</Text>
          </span>
        )}
      </HStack>
      {found.length ? (
        <Grid columns={{ minWidth: 280, max: 3 }} gap={4} className="site-grid">
          {found.map((site) => <SiteCard key={site.url} {...site} />)}
        </Grid>
      ) : (
        <EmptyState
          headingLevel={2}
          title="No site found"
          description="You can still analyze it: paste the link to its privacy policy on the home page."
          actions={<Button label="Paste a link" icon={<Link2 size={16} />} href="/" />}
        />
      )}
    </VStack>
  );
}
