import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@astryxdesign/core/Button";
import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Download } from "lucide-react";
import icon from "@/extension/icon.png";
import { CopyAddress } from "./CopyAddress";
import { PlayWhenSeen } from "./PlayWhenSeen";
import panel from "./panel.png";
import policy from "./policy.png";

export const metadata: Metadata = {
  title: "Chrome extension",
  description: "One click on any privacy policy in English opens its score and a plain explanation next to it, free for Chrome.",
  alternates: { canonical: "/extension" },
};

// Button passes it on to the link but its types leave it out. Without it next/link would treat the zip as a page.
const DOWNLOAD = { download: true };

/** Chrome's extensions page in outline, with only the control to click drawn in full. The step's text says the same. */
function ChromeSketch({ target }: { target: "switch" | "button" }) {
  return (
    <div className="sketch" data-target={target} aria-hidden>
      <div className="sketch-row">
        <span className="sketch-title" />
        {target === "switch" && <span>Turn on Developer mode</span>}
        <span className="sketch-switch" />
      </div>
      <div className="sketch-row">
        <span className="sketch-button">{target === "button" && "Load unpacked"}</span>
        <span className="sketch-other" />
      </div>
      <span className="sketch-cards"><span /><span /><span /></span>
    </div>
  );
}

const STEPS = [
  {
    title: "Download the extension",
    body: "Then double-click the file to unzip it, and keep the folder because Chrome reads the extension from there.",
    action: (
      <>
        <Image src={icon} alt="" width={64} height={64} className="install-icon" />
        <Button label="Download" variant="primary" size="lg" icon={<Download size={18} aria-hidden />} href="/clearclause-extension.zip" {...DOWNLOAD} />
      </>
    ),
  },
  {
    title: "Open Chrome\u2019s extensions page",
    body: "Copy this address, paste it in a new tab and press Enter.",
    action: <CopyAddress />,
  },
  {
    title: "Turn on Developer mode",
    body: "The switch is in the top right corner of that page.",
    action: <ChromeSketch target="switch" />,
  },
  {
    title: "Click Load unpacked",
    body: "It appears in the top left corner, and there you choose the clearclause-extension folder.",
    action: <ChromeSketch target="button" />,
  },
];

export default function Extension() {
  return (
    <Center axis="horizontal" padding={6}>
      <VStack gap={10} width="100%" maxWidth={1040}>
        <div className="ext-hero">
          <Text as="h1" type="display-1" textWrap="balance">Know what you&rsquo;re agreeing to</Text>
          <Text color="secondary" textWrap="balance">One click on a privacy policy, and its score and a plain explanation open right next to it.</Text>
          <Button label="Download for Chrome" variant="primary" size="lg" icon={<Download size={18} aria-hidden />} href="/clearclause-extension.zip" {...DOWNLOAD} />
        </div>

        <PlayWhenSeen>
          <div className="window-bar" aria-hidden>
            <span className="window-address">telegram.org/privacy</span>
            <Image src={icon} alt="" width={26} height={26} className="window-icon" />
          </div>
          <div className="window-body">
            <Image src={policy} alt="Telegram's privacy policy open in Chrome" sizes="(max-width: 560px) 620px, 900px" loading="eager" />
            <Image src={panel} alt="The ClearClause panel next to it: 64 out of 100, with a score for each category" sizes="400px" loading="eager" />
          </div>
        </PlayWhenSeen>

        <section id="install">
          <VStack gap={6}>
            <Text as="h2" type="display-3" weight="semibold">Install it in four steps</Text>
            <ol className="install">
              {STEPS.map(({ title, body, action }, i) => (
                <li key={title}>
                  <div className="install-stage">{action}</div>
                  <div className="install-text">
                    <span className="step-number" aria-hidden>{i + 1}</span>
                    <VStack gap={1}>
                      <Heading level={3}>{title}</Heading>
                      <Text color="secondary" textWrap="pretty">{body}</Text>
                    </VStack>
                  </div>
                </li>
              ))}
            </ol>
          </VStack>
        </section>
      </VStack>
    </Center>
  );
}
