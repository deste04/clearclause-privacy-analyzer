import type { Metadata } from "next";
import { Suspense } from "react";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { SITES, analysisPath } from "@/lib/sites";
import { Report } from "./Report";

export const generateStaticParams = () => SITES.map(({ url }) => ({ slug: [analysisPath(url).split("/").at(-1)!] }));

// Not indexed: any address typed by anyone would become a page. Report sets the title, which depends on the slug.
export const metadata: Metadata = { title: "Analysis", alternates: { canonical: null }, robots: { index: false } };

export default function AnalysisPage() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={1040}>
        <Suspense><Report /></Suspense>
      </VStack>
    </Center>
  );
}
