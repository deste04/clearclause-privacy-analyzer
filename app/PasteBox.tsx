"use client";

import { useState, type CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import { ScanSearch } from "lucide-react";
import { TextMorph } from "torph/react";
import { useAnalysisLink } from "./useAnalysisLink";

const MIN_WORDS = 100;
const newSlug = () => `text-${Date.now()}`;

// The text stays in this tab (sessionStorage): the address only carries its slug, so a reload works and nothing leaks in a shared link.
export function PasteBox() {
  const [text, setText] = useState("");
  const words = text.split(/\s+/).filter(Boolean).length;
  // Chosen before the click, so that its page can be fetched early; each text gets its own.
  const [slug, setSlug] = useState(newSlug);
  const { isOpening, open } = useAnalysisLink(words < MIN_WORDS ? undefined : `/analysis/${slug}`);

  function submit() {
    if (words < MIN_WORDS) return;
    sessionStorage.setItem(slug, text);
    open(`/analysis/${slug}`);
    setSlug(newSlug());
  }

  return (
    <VStack gap={3}>
      <div onKeyDown={(e) => e.key === "Enter" && (e.metaKey || e.ctrlKey) && submit()}>
        <TextArea
          label="Policy text"
          isLabelHidden
          value={text}
          onChange={setText}
          rows={6}
          placeholder="Paste the policy text here"
          hasAutoFocus
          containerClassName="paste-box"
          // Bare text area: no frame or fill of its own, the surrounding box is the frame. Text lines up with the box's.
          controlStyle={{ border: "none", background: "transparent", boxShadow: "none", outline: "none", paddingInline: 0, "--_textarea-inline-padding": "0px" } as CSSProperties}
        />
      </div>
      <HStack hAlign="between" vAlign="center" gap={3}>
        <Text type="supporting" color="secondary" hasTabularNumbers aria-live="polite">
          <TextMorph>{words < MIN_WORDS ? `${words} of ${MIN_WORDS} words needed` : `${words.toLocaleString("en-US")} words`}</TextMorph>
        </Text>
        <Button
          label="Analyze text"
          icon={<ScanSearch size={16} />}
          endContent={<span className="kbd-hint"><Kbd keys="mod+enter" /></span>}
          isDisabled={words < MIN_WORDS}
          isLoading={isOpening}
          onClick={submit}
        />
      </HStack>
    </VStack>
  );
}
