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
      <VStack gap={6} width="100%" maxWidth={1040}>
        <VStack gap={2}>
          <Text as="h1" type="display-2">Browse privacy policies</Text>
          <Text color="secondary" textWrap="pretty">Pick a site to see its policy scored and explained in plain words.</Text>
        </VStack>
        <SiteList />
      </VStack>
    </Center>
  );
}
