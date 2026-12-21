import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export const metadata: Metadata = {
  title: "Privacy",
  description: "ClearClause does not store the texts you paste, keeps the report of a link for a day at most, and has no accounts, cookies or tracking.",
  alternates: { canonical: "/privacy" },
};

// Still to add: the name and a private contact of who is responsible for the site and how long Vercel keeps the logs (GDPR art. 13).
const SECTIONS: [string, string][] = [
  ["In short", "ClearClause has no accounts, no database and no cookies. We use the link or the text you give us only to prepare the analysis: we don't store texts, and we keep the report of a link for a day at most."],
  ["When you analyze a link", "Our server downloads the page for you, so the site receives a request from our server and not from your device. The policy is analyzed on our server and is not passed on to other companies. So that the next person asking for the same link gets the report at once, we keep the link and its report in our cache for a day at most, without any information about you. To avoid asking twice, we keep in memory for about ten minutes a copy of the file where each site lists its rules for automatic reading, without any information about you."],
  ["When you paste a text", "The text stays in your browser tab, so that you can reload the page, and disappears when you close it. Our server receives it to prepare the analysis and does not keep it, so it is better to leave out personal details that are not part of the policy."],
  ["When you use the Chrome extension", "It reads a page only when you click its icon, and only that page. Our server receives the page to prepare the report and does not keep it, so it is better not to use it on pages that show your personal details. The address of the report contains the name of the site, so the technical logs can show it. The extension stores nothing else and does not follow the sites you visit."],
  ["Technical logs", "Like any website, Vercel, the company that hosts ClearClause, may record for a short time your IP address, the time and the page you open, to keep the site secure and working. The address of an analysis contains the link of the policy, so these records can show which policy you looked at. They do not contain the texts you paste or the pages the extension reads."],
  ["Site logos", "The logos of the sites are loaded by your browser from Brandfetch, which therefore receives your IP address and the name of our site, but not the page you are on or the policy you are reading."],
  ["Cookies and tracking", "We use no cookies, no analytics, no ads and no scripts from other companies, so we don't follow you here or on other sites."],
  ["Links to other sites", "When you open an original policy or our page on GitHub you leave ClearClause, and the privacy policy of that site applies."],
  ["Your rights", "Under the GDPR you can ask to see, correct or delete your personal data, to limit or object to its use and to receive a copy you can take elsewhere. Since we don't store texts, and the links in our cache are not tied to anyone, the only data about you there may be is in the technical logs. You can also complain to the data protection authority of your country."],
];

export default function Privacy() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={720}>
        <VStack gap={2} className="rise" style={{ "--i": 0 } as CSSProperties}>
          <Text as="h1" type="display-2">Privacy</Text>
          <Text color="secondary">Last updated 21 December 2026</Text>
        </VStack>

        {SECTIONS.map(([title, body], i) => (
          <VStack key={title} gap={2} className="rise" style={{ "--i": Math.min(i + 1, 4) } as CSSProperties}>
            <Heading level={2}>{title}</Heading>
            <Text textWrap="pretty" className="prose">{body}</Text>
          </VStack>
        ))}

        <VStack gap={2} className="rise" style={{ "--i": 4 } as CSSProperties}>
          <Heading level={2}>Contact</Heading>
          <Text textWrap="pretty" className="prose">
            ClearClause is made by <Link href="https://github.com/deste04" isExternalLink>deste04</Link>. For questions about this page you can <Link href="https://github.com/deste04/clearclause-privacy-analyzer/issues" isExternalLink>write on GitHub</Link>, where messages are public, so please don&rsquo;t include personal details.
          </Text>
        </VStack>
      </VStack>
    </Center>
  );
}
