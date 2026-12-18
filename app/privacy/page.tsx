import type { Metadata } from "next";
import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export const metadata: Metadata = {
  title: "Privacy",
  description: "ClearClause saves nothing about the links and texts you analyze: no accounts, no history, no tracking.",
  alternates: { canonical: "/privacy" },
};

// Before going online: add who is responsible for the site, a contact address and the hosting provider (GDPR art. 13).
const SECTIONS: [string, string][] = [
  ["In short", "ClearClause saves nothing. There is no database, no account and no cookie. The link or text you analyze is used to compute the result and then discarded."],
  ["What happens to the link", "Our server downloads the page, so that site sees a request from our server, not from you. The text is analyzed in memory, never written to disk and never sent to other services."],
  ["What happens to pasted text", "It stays in your browser tab until you close it. The server receives it to analyze it and does not keep it."],
  ["Technical logs", "Whoever hosts the site may record IP address, time and page requested for a short time, to keep it secure and running."],
  ["Cookies and tracking", "No cookies, no analytics, no advertising, no third party scripts."],
  ["Your rights", "You can ask to access, correct or delete your data, to restrict or object to its use, and to receive it in a portable format (GDPR arts. 15 to 21). Since ClearClause keeps nothing, there is usually nothing to hand over."],
];

export default function Privacy() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={8} width="100%" maxWidth={1040}>
        <VStack gap={2}>
          <Text as="h1" type="display-2">Privacy</Text>
          <Text color="secondary">Last updated 18 December 2026</Text>
        </VStack>

        {SECTIONS.map(([title, body]) => (
          <VStack key={title} gap={2}>
            <Heading level={2}>{title}</Heading>
            <Text textWrap="pretty">{body}</Text>
          </VStack>
        ))}
      </VStack>
    </Center>
  );
}
