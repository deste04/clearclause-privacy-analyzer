import type { CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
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
import { HOME_SITES, SITES } from "@/lib/sites";
import { GoodToKnow } from "./GoodToKnow";
import { HowItWorks } from "./HowItWorks";
import { LinkForm } from "./LinkForm";
import { ScoredSiteCard } from "./ScoredSiteCard";
import { SevenQuestions } from "./SevenQuestions";
import { SocialButtons } from "./SocialButtons";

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
                {HOME_SITES.map((site) => <ScoredSiteCard key={site.url} {...site} />)}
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
              <HowItWorks />
            </VStack>
          </Section>

          <Section id="what-you-find" variant="transparent" padding={0}>
            <SevenQuestions />
          </Section>

          <Section id="good-to-know" variant="transparent" padding={0}>
            <VStack gap={5}>
              <Heading level={2} type="display-3" justify="center" textWrap="balance">Good to know</Heading>
              <GoodToKnow />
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
