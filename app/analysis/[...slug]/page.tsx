import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Center } from "@astryxdesign/core/Center";
import { VStack } from "@astryxdesign/core/VStack";
import { SITES, analysisPath, nameOfSlug, siteBySlug } from "@/lib/sites";
import { Report } from "./Report";

export const generateStaticParams = () => SITES.map(({ url }) => ({ slug: [analysisPath(url).split("/").at(-1)!] }));

// Not indexed: any address typed by anyone would become a page.
export async function generateMetadata({ params }: PageProps<"/analysis/[...slug]">): Promise<Metadata> {
  const slug = (await params).slug.map(decodeURIComponent).join("/");
  const name = nameOfSlug(slug);
  const base: Metadata = { alternates: { canonical: null }, robots: { index: false } };
  if (!name) return { ...base, title: "Analysis of a pasted text" };
  const image = { url: `/og/${siteBySlug(slug) ? slug : name}`, width: 1200, height: 630, alt: `${name} privacy policy, explained by ClearClause` };
  return {
    ...base,
    title: `${name} privacy policy explained`,
    description: `What ${name} does with your data: what it collects, who gets it and for how long, in plain words and with a score.`,
    openGraph: { type: "website", siteName: "ClearClause", images: [image] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

// Tells Next that the title of an address outside the list is only known at request time. The listed sites stay static.
async function DynamicTitle({ params }: Pick<PageProps<"/analysis/[...slug]">, "params">) {
  if (!siteBySlug((await params).slug.join("/"))) await connection();
  return null;
}

export default function AnalysisPage({ params }: PageProps<"/analysis/[...slug]">) {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={1040}>
        <Suspense><Report /></Suspense>
        <Suspense><DynamicTitle params={params} /></Suspense>
      </VStack>
    </Center>
  );
}
