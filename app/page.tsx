import type { CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { ArrowRight } from "lucide-react";
import { band } from "@/lib/score";
import { HOME_SITES, SITES } from "@/lib/sites";
import { CATEGORY_TEXT, CATEGORIES } from "@/lib/topics";
import { ICONS } from "./categoryIcons";
import { LinkForm } from "./LinkForm";
import { SiteCard } from "./SiteCard";
import { SocialButtons } from "./SocialButtons";

const STEPS = [
  ["Pick a site or paste a link", "Choose one of the sites above, paste the link to any privacy policy in English, or choose a file such as a PDF."],
  ["We read it for you", "In a few seconds, pages of legal text become short explanations in plain words."],
  ["Check it yourself", "Next to each explanation is the original sentence, with a link to where it is on the page."],
];
const BANDS: [range: string, score: number][] = [["70 to 100", 70], ["45 to 69", 45], ["0 to 44", 0]];
const GOOD_TO_KNOW = [
  ["Nothing about you is saved", "There are no accounts and no database, the texts and files you give us are not stored, and the report of a link stays in our cache for a day at most without anything about you."],
  ["It can miss things", "If something is marked as not found, the policy may still say it, so open the original when it matters to you."],
  ["It trusts what is written", "We explain what the policy says, but we can't check whether the site really does it or whether it follows the law."],
  ["The score is our view", "We chose how many points each practice is worth, and you can see them next to each explanation."],
  ["English only", "For now we can only read policies written in English, so look for the English version of the page."],
  ["Some sites don't let us in", "Facebook, Amazon, TikTok and others don't allow automatic reading, but you can copy their text and paste it here, or choose a file."],
];

export default function Home() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={10} width="100%" maxWidth={1040}>
        <VStack gap={6} hAlign="center" className="hero">
          <VStack gap={3} hAlign="center" maxWidth={720} className="rise" style={{ "--i": 0 } as CSSProperties}>
            <Text as="h1" type="display-1" justify="center" textWrap="balance">You clicked “I agree”, here’s what you agreed to</Text>
            <Text color="secondary" justify="center" textWrap="pretty">
              Paste a privacy policy link and see in plain words what the site collects, who gets it and for how long.
            </Text>
          </VStack>
          <div className="rise" style={{ "--i": 1, width: "100%", maxWidth: 800 } as CSSProperties}><LinkForm /></div>
        </VStack>

        <div className="rise" style={{ "--i": 2 } as CSSProperties}>
          <Section id="sites" variant="transparent" padding={0}>
            <VStack gap={4}>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">What big sites do with your data</Heading>
              <Grid columns={{ minWidth: 280, max: 3 }} gap={4} className="site-grid">
                {HOME_SITES.map((site) => <SiteCard key={site.url} {...site} />)}
              </Grid>
              <div className="browse-all">
                <Button label={`Browse all ${SITES.length} sites`} variant="secondary" size="lg" href="/browse" endContent={<ArrowRight size={18} aria-hidden />} />
              </div>
            </VStack>
          </Section>
        </div>

        <VStack gap={10} className="rise" style={{ "--i": 3 } as CSSProperties}>
          <Section id="how-it-works" variant="transparent" padding={0}>
            <VStack gap={5}>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">How it works</Heading>
              <ol className="steps">
                {STEPS.map(([title, body], i) => (
                  <li key={title}>
                    <span className="step-number" aria-hidden>{i + 1}</span>
                    <VStack gap={1}>
                      <Heading level={3}>{title}</Heading>
                      <Text color="secondary" textWrap="pretty">{body}</Text>
                    </VStack>
                  </li>
                ))}
              </ol>
            </VStack>
          </Section>

          <Section id="what-you-find" variant="transparent" padding={0}>
            <VStack gap={5}>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">Seven questions every policy should answer</Heading>
              <Card padding={6} className="result-card">
                <div className="findings">
                  <ul className="questions">
                    {CATEGORIES.map((id) => {
                      const Icon = ICONS[id];
                      return <li key={id}><Icon size={20} aria-hidden /><Text weight="medium">{CATEGORY_TEXT[id].question}</Text></li>;
                    })}
                  </ul>
                  <VStack gap={4}>
                    <VStack gap={1}>
                      <Heading level={3}>And a score from 0 to 100</Heading>
                      <Text color="secondary" textWrap="pretty">The higher it is, the better the policy is for you.</Text>
                    </VStack>
                    <ul className="bands">
                      {BANDS.map(([range, score]) => (
                        <li key={range} data-tone={band(score).tone}><span className="pill pill-lg">{range}</span><Text>{band(score).label}</Text></li>
                      ))}
                    </ul>
                  </VStack>
                </div>
              </Card>
            </VStack>
          </Section>

          <Section id="good-to-know" variant="transparent" padding={0}>
            <VStack gap={5}>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">Good to know</Heading>
              <Grid columns={{ minWidth: 280, max: 3 }} gap={4}>
                {GOOD_TO_KNOW.map(([title, body]) => (
                  <Card key={title} variant="muted">
                    <VStack gap={2}>
                      <Heading level={3}>{title}</Heading>
                      <Text color="secondary" textWrap="pretty">{body}</Text>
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
                  <Text type="supporting" color="secondary" textWrap="pretty">An automated reading that can be wrong and is not legal advice.</Text>
                </VStack>
                <HStack gap={4} vAlign="center" wrap="wrap">
                  <Link href="/#how-it-works">How it works</Link>
                  <Link href="/#good-to-know">Good to know</Link>
                  <Link href="/extension">Chrome extension</Link>
                  <Link href="/privacy">Privacy</Link>
                  <Link href="https://github.com/deste04/clearclause-privacy-analyzer#readme" isExternalLink>Technical details</Link>
                </HStack>
              </HStack>
              <HStack gap={4} hAlign="between" vAlign="center" wrap="wrap">
                <Text type="supporting" color="secondary">
                  Created by <Link href="https://github.com/deste04" isExternalLink>deste04</Link>
                </Text>
                <SocialButtons />
              </HStack>
            </VStack>
          </footer>
        </VStack>
      </VStack>
    </Center>
  );
}
