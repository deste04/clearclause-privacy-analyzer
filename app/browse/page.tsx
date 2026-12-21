import type { Metadata } from "next";
import { Center } from "@astryxdesign/core/Center";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { SITES } from "@/lib/sites";
import { SiteList } from "./SiteList";

export const metadata: Metadata = {
  title: "Browse privacy policies",
  description: `Pick one of ${SITES.length} well known sites and see its privacy policy scored and explained in plain words.`,
  alternates: { canonical: "/browse" },
};

export default function Browse() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={1040}>
        <VStack gap={3} hAlign="center" paddingBlockStart={10}>
          <Text as="h1" type="display-1" justify="center" textWrap="balance">{SITES.length} privacy policies, already read for you</Text>
          <Text color="secondary" justify="center" textWrap="balance">Pick a site to see what it collects, who gets it and how it scores, with the original clause next to each point.</Text>
        </VStack>
        <SiteList />
      </VStack>
    </Center>
  );
}
