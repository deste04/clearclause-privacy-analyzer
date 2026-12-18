import type { CSSProperties } from "react";
import Image from "next/image";
import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ChevronRight } from "lucide-react";
import metrics from "@/public/model/metrics.json";
import { SITES, analysisPath, hostOf } from "@/lib/sites";
import { CATEGORY_TEXT, CATEGORIES } from "@/lib/topics";
import { LinkForm } from "./LinkForm";

const percent = (n: number) => `${Math.round(n * 100)}%`;
const { labels } = metrics.paragraph;

const STEPS = [
  ["Read the page", "ClearClause downloads the policy and splits it into clauses: paragraphs and lists, without menus or banners."],
  ["Recognize the clauses", "A BiLSTM neural network gives each clause one or more of seven categories, from data collected to ads."],
  ["Put them in plain words", "In each category it looks for set topics, such as location or the sale of data, and uses an explanation written in advance. No text is made up by an AI."],
  ["Quote the original", "Next to each explanation is the sentence it comes from, with section, paragraph and a link to that point of the page."],
  ["Give a score", "Each practice is worth fixed points, shown next to its explanation: targeted ads take some away, an exact retention time adds some. The average of the categories gives a score from 0 to 100."],
];
const LIMITS = [
  ["English only", "The training datasets are in English, so it only reads policies in English."],
  ["It can miss things", `On policies it never saw, it finds ${percent(labels.collection.recall)} of the paragraphs about data collected, but only ${percent(labels.retention.recall)} of those about retention. A fixed rule helps with these.`],
  ["It reports what is written", "It sums up what the site declares. It can't check whether the site does it and doesn't judge GDPR compliance. The score weighs the declared practices by criteria we chose."],
  ["Some sites can't be read", "Facebook, Amazon, TikTok and others reserve their texts from automated analysis. You can paste the text instead."],
];

export default function Home() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={10} width="100%" maxWidth={1040}>
        <VStack gap={4}>
          <VStack gap={2} className="rise" style={{ "--i": 0 } as CSSProperties}>
            <Text as="h1" type="display-2" textWrap="balance">What does a site do with your data?</Text>
            <Text color="secondary" textWrap="pretty">
              Paste a privacy policy link. We explain and score it in plain words, next to the original clauses.
            </Text>
          </VStack>
          <div className="rise" style={{ "--i": 1 } as CSSProperties}><LinkForm /></div>
        </VStack>

        <div className="rise" style={{ "--i": 2 } as CSSProperties}>
          <Section id="sites" variant="transparent" padding={0}>
            <VStack gap={4}>
              <Heading level={2}>Policies of well known sites</Heading>
              <Grid columns={{ minWidth: 220, max: 4 }} gap={3}>
                {SITES.map(([name, url]) => (
                  <ClickableCard key={url} label={`Analyze the ${name} privacy policy`} href={analysisPath(url)} padding={4}>
                    <HStack gap={2} vAlign="center" hAlign="between">
                      <HStack gap={3} vAlign="center" style={{ minWidth: 0 }}>
                      <Image src={`/sites/${name.toLowerCase()}.png`} alt="" width={32} height={32} className="site-icon" unoptimized />
                      <VStack gap={0} style={{ minWidth: 0 }}>
                        <Text weight="semibold">{name}</Text>
                        <Text type="supporting" color="secondary" maxLines={1}>{hostOf(url)}</Text>
                      </VStack>
                      </HStack>
                      <ChevronRight size={16} color="var(--color-text-secondary)" aria-hidden style={{ flex: "none" }} />
                    </HStack>
                  </ClickableCard>
                ))}
              </Grid>
            </VStack>
          </Section>
        </div>

        <VStack gap={10} className="rise" style={{ "--i": 3 } as CSSProperties}>
          <Section id="how-it-works" variant="transparent" padding={0}>
            <VStack gap={4}>
              <Heading level={2}>How it works</Heading>
              <List listStyle="decimal" hasDividers>
                {STEPS.map(([label, description]) => (
                  <ListItem key={label} label={label} description={<Text type="supporting" color="secondary">{description}</Text>} />
                ))}
              </List>
              <Card variant="muted">
                <MetadataList title={<Heading level={3}>The model</Heading>}>
                  <MetadataListItem label="Training data">
                    <Link href="https://usableprivacy.org/data" isExternalLink>OPP-115</Link>, 115 website policies annotated by law students, and the training part of APP-350, app policies
                  </MetadataListItem>
                  <MetadataListItem label="Test accuracy">
                    Average F1 {percent(metrics.paragraph.macroF1)} on {metrics.policies.test} policies it never saw. {CATEGORIES.map((c) => `${CATEGORY_TEXT[c].title} ${percent(labels[c].f1)}`).join(", ")}
                  </MetadataListItem>
                  <MetadataListItem label="Where it runs">On this server. The text is not sent to third parties</MetadataListItem>
                  <MetadataListItem label="Your data">Links and texts are not saved</MetadataListItem>
                </MetadataList>
              </Card>
            </VStack>
          </Section>

          <Section id="limits" variant="transparent" padding={0}>
            <VStack gap={4}>
              <Heading level={2}>What it can&rsquo;t do</Heading>
              <Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
                {LIMITS.map(([title, body]) => (
                  <Card key={title} variant="muted">
                    <VStack gap={2}>
                      <Heading level={3}>{title}</Heading>
                      <Text color="secondary">{body}</Text>
                    </VStack>
                  </Card>
                ))}
              </Grid>
            </VStack>
          </Section>

          <footer>
            <VStack gap={4}>
              <Divider />
              <HStack gap={4} hAlign="between" vAlign="start" wrap="wrap">
                <VStack gap={1} style={{ maxWidth: 420 }}>
                  <Text weight="semibold">ClearClause</Text>
                  <Text type="supporting" color="secondary" textWrap="pretty">An automated reading that can be wrong. Not legal advice.</Text>
                </VStack>
                <HStack gap={4} vAlign="center" wrap="wrap">
                  <Link href="/#how-it-works">How it works</Link>
                  <Link href="/#limits">Limits</Link>
                  <Link href="/privacy">Privacy</Link>
                </HStack>
              </HStack>
              <HStack gap={2} hAlign="between" wrap="wrap">
                <Text type="supporting" color="secondary">
                  Datasets: Wilson et al., OPP-115, ACL 2016. Zimmeck et al., APP-350, PETS 2019. Ravichander et al., PrivacyQA, EMNLP 2019. For research and teaching only
                </Text>
                <Text type="supporting" color="secondary">
                  Created by <Link href="https://github.com/deste04" isExternalLink>deste04</Link>
                </Text>
              </HStack>
            </VStack>
          </footer>
        </VStack>
      </VStack>
    </Center>
  );
}
