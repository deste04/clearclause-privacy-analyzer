"use client";

import { useState } from "react";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { Search } from "lucide-react";
import { SITES, hostOf } from "@/lib/sites";
import { SiteCard } from "../SiteCard";

const SORTED = [...SITES].sort((a, b) => a.name.localeCompare(b.name, "en"));

export function SiteList() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const found = SORTED.filter(({ name, url }) => `${name} ${hostOf(url)}`.toLowerCase().includes(q));

  return (
    <VStack gap={4}>
      <TextInput label="Search sites" isLabelHidden placeholder="Search sites" size="lg" startIcon={<Search size={18} />} value={query} onChange={setQuery} hasClear />
      <Text type="supporting" color="secondary" role="status">{found.length} {found.length === 1 ? "site" : "sites"}</Text>
      {found.length ? (
        <Grid columns={{ minWidth: 220, max: 4 }} gap={3}>
          {found.map((site) => <SiteCard key={site.url} {...site} />)}
        </Grid>
      ) : (
        <EmptyState headingLevel={2} title="No site found" description="Paste the link to its privacy policy on the home page instead." />
      )}
    </VStack>
  );
}
