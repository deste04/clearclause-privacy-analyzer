"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import { ScanSearch } from "lucide-react";
import { TextMorph } from "torph/react";

const MIN_WORDS = 100;

// The text stays in this tab (sessionStorage): the address only carries its slug, so a reload works and nothing leaks in a shared link.
export function PasteBox() {
  const [text, setText] = useState("");
  const router = useRouter();
  const words = text.split(/\s+/).filter(Boolean).length;

  function submit() {
    if (words < MIN_WORDS) return;
    const slug = `text-${Date.now()}`;
    sessionStorage.setItem(slug, text);
    router.push(`/analysis/${slug}`);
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
          onClick={submit}
        />
      </HStack>
    </VStack>
  );
}
