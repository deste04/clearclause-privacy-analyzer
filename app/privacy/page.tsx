import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export const metadata: Metadata = {
  title: "Privacy",
  description: "ClearClause does not store the texts you paste, keeps the report of a link for 24 hours at most, and has no accounts, cookies or tracking.",
  alternates: { canonical: "/privacy" },
};

// Every sentence describes what the code or the hosting does: change them together. Still to add: the name and a private contact of who is
// responsible for the site, the legal basis and how long Vercel keeps the logs (GDPR art. 13).
const SECTIONS: [title: string, ...paragraphs: string[]][] = [
  ["In short",
    "ClearClause has no accounts, no cookies, no ads and no analytics. We use the link or the text you give us only to prepare your report, we don't store the texts or files you give us, and we keep the report of a link for 24 hours at most."],
  ["What we collect",
    "Like any website, ClearClause receives your IP address, the time and the page you open. Vercel, the company that hosts the site, may record them in its technical logs.",
    "The address of a report contains the link of the policy or, with the Chrome extension, the name of the site you were on, so the logs can show which policy you looked at. They do not contain the texts you paste, the files you choose or the pages the extension reads.",
    "If you choose a PDF, your browser reads it and sends us only its text, while a text file or a saved web page is sent with its content.",
    "We never ask for your name, email address or phone number. Leave personal details out of the texts and files you give us, because the report doesn't need them.",
    "The Chrome extension reads a page only when you click its icon, and only that page. It is better not to use it on pages that show your personal details."],
  ["How we use it",
    "We use the link, the text or the page you give us only to provide the service you asked for, which is the report. We do not use your information to train AI models.",
    "A neural network on our own server reads the policy, and nothing is passed to outside AI services.",
    "The technical logs, which include your IP address, are used to keep the site secure and working."],
  ["Who receives your data",
    "We do not sell your personal information to anyone, and we do not share your personal information with advertisers.",
    "We share the data above with Vercel, the service provider that runs our server and keeps the technical logs. Our server is in the United States, so your information is transferred there when you ask for a report.",
    "The logos of the sites are loaded by your browser from Brandfetch, which therefore receives your IP address and the name of our site, but not the page you are on or the policy you are reading.",
    "When you analyze a link, our server downloads the page for you, so that site receives a request from our server and not from your device. When you open an original policy or our page on GitHub, the privacy policy of that site applies."],
  ["How long we keep it",
    "We do not store the texts you paste, the files you choose or the pages the extension reads: our server holds them only while it prepares the report. A copy stays in your browser tab, so that you can reload the page, and is deleted when you close the tab.",
    "We retain the link of a policy and its report, which includes the text of the policy, for 24 hours at most, then we delete them from our cache. They carry no information about who asked for them, and they let the next person who asks for the same link get the report at once.",
    "Vercel decides how long the technical logs are retained, and we don't have an exact time to give you."],
  ["How we protect it",
    "The connection between your browser and ClearClause is always encrypted with HTTPS.",
    "Our security measures also include collecting as little as possible: without accounts and stored texts, there are none to steal. Our server refuses links that lead to private networks. No website can guarantee complete security."],
  ["Ads, profiling and tracking",
    "We do not use your data for targeted advertising, we do not build a profile of you and we do not make automated decisions about you: the score is about the policy, not about who reads it.",
    "We use no cookies and no scripts from other companies, and we do not follow you on other sites."],
  ["Your rights",
    "Under the GDPR you have the right to access your personal data and receive a copy of it. You can ask us to correct your personal data if it is wrong, or to delete it. You can object to the processing of your personal data or ask us to restrict it. You have the right to data portability, which means receiving your data in a machine-readable format to take it elsewhere. You can lodge a complaint with the data protection authority of your country.",
    "Since we don't store the texts or files you give us, and the links in our cache are not tied to anyone, the only personal data about you there may be is in the technical logs.",
    "You can remove the text kept in your tab yourself, by closing it or by clearing the site's data in your browser settings."],
];

export default function Privacy() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={720}>
        <VStack gap={2} className="rise" style={{ "--i": 0 } as CSSProperties}>
          <Text as="h1" type="display-2">Privacy</Text>
          <Text color="secondary">Last updated 25 December 2026</Text>
        </VStack>

        {SECTIONS.map(([title, ...paragraphs], i) => (
          <VStack key={title} gap={2} className="rise" style={{ "--i": Math.min(i + 1, 4) } as CSSProperties}>
            <Heading level={2}>{title}</Heading>
            {paragraphs.map((text) => <Text key={text} as="p" textWrap="pretty" className="prose">{text}</Text>)}
          </VStack>
        ))}

        <VStack gap={2} className="rise" style={{ "--i": 4 } as CSSProperties}>
          <Heading level={2}>Contact</Heading>
          <Text textWrap="pretty" className="prose">
            ClearClause is made by <Link href="https://github.com/deste04" isExternalLink>deste04</Link>. For questions or to use your rights you can <Link href="https://github.com/deste04/clearclause-privacy-analyzer/issues" isExternalLink>write on GitHub</Link>, where messages are public, so please don&rsquo;t include personal details.
          </Text>
        </VStack>
      </VStack>
    </Center>
  );
}
