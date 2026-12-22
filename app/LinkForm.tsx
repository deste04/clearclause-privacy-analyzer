"use client";

import { startTransition, useLayoutEffect, useState, type ClipboardEvent, type CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Field } from "@astryxdesign/core/Field";
import { HStack } from "@astryxdesign/core/HStack";
import { InputGroup } from "@astryxdesign/core/InputGroup";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { Link2, ScanSearch } from "lucide-react";
import { analysisPath } from "@/lib/sites";
import { PasteBox } from "./PasteBox";
import { useAnalysisLink } from "./useAnalysisLink";
import { useFocusKey } from "./useFocusKey";

const PLACEHOLDER = "Paste a policy link";
const focusInput = () => document.getElementById("policy-link-input")?.focus();

// Puts the overlay where the link input's text starts, in the input's font. Re-measured on resize (the padding uses vw).
function alignToInput(el: HTMLElement | null) {
  if (!el) return;
  function place() {
    const input = document.getElementById("policy-link-input");
    if (!input || !el?.parentElement) return;
    el.style.left = `${input.getBoundingClientRect().left - el.parentElement.getBoundingClientRect().left}px`;
    el.style.font = getComputedStyle(input).font;
  }
  place();
  addEventListener("resize", place);
  return () => removeEventListener("resize", place);
}

export function LinkForm() {
  const [url, setUrl] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const urlOk = /^https?:\/\/\S+\.\S+/.test(url.trim());
  const { isOpening, open } = useAnalysisLink(urlOk ? analysisPath(url.trim()) : undefined);

  // A whole link pasted in the empty field is analyzed at once.
  function onPaste(e: ClipboardEvent) {
    const link = e.clipboardData.getData("text").trim();
    if (url || !/^https?:\/\/\S+\.\S+$/.test(link)) return;
    e.preventDefault();
    setUrl(link);
    open(analysisPath(link));
  }

  function submit() {
    if (!urlOk) return focusInput();
    open(analysisPath(url.trim()));
  }

  // Next keeps the state of pages left behind: coming back home, the fields start empty. Closing the paste box drops its text.
  useLayoutEffect(() => () => {
    setUrl("");
    setPasteOpen(false);
  }, []);

  useFocusKey("policy-link-input");

  return (
    <VStack gap={3}>
      {/* Field gives the joined bar the attached warning box (InputGroup only does detached). */}
      <Field
        label={PLACEHOLDER}
        isLabelHidden
        isGroupLabel
        inputID="policy-link"
        statusVariant="attached"
        status={url.trim() && !urlOk ? { type: "warning", message: "Enter a full link, starting with https://" } : undefined}
      >
        <div className="input-hint" onPaste={onPaste}>
          <span className="input-hint-ring" aria-hidden><span /></span>
          {/* Placeholder only takes text: an invisible copy of it, placed and styled like the input's own text, pushes the key badge right after the words. */}
          {!url && (
            <span className="kbd-hint placeholder-kbd" aria-hidden ref={alignToInput}>
              <span style={{ visibility: "hidden" }}>{PLACEHOLDER}</span> <Kbd keys="f" />
            </span>
          )}
          <InputGroup label={PLACEHOLDER} isLabelHidden size="lg" style={{ height: 56, fontSize: 17, "--radius-element": "var(--radius-container)" } as CSSProperties}>
            <TextInput
              type="url"
              label={PLACEHOLDER}
              isLabelHidden
              startIcon={<Link2 size={20} />}
              placeholder={PLACEHOLDER}
              value={url}
              onChange={setUrl}
              onEnter={submit}
              hasClear
              id="policy-link-input"
              controlStyle={{ paddingInline: "clamp(12px, 2vw, 20px)" }}
            />
            <Button label="Analyze" variant="primary" isLoading={isOpening} icon={<ScanSearch size={18} />} onClick={submit} style={{ paddingInline: "clamp(14px, 2.5vw, 28px)" }} />
          </InputGroup>
        </div>
      </Field>
      {/* For sites that block downloads or text with no link. */}
      <Collapsible
        isOpen={pasteOpen}
        onOpenChange={(open) => startTransition(() => setPasteOpen(open))}
        chevronPosition="start"
        trigger={
          <HStack gap={2} vAlign="center" wrap="wrap" className="paste-trigger">
            <Text weight="medium">Paste the text instead</Text>
            <Text type="supporting" color="secondary">for sites that block downloads</Text>
          </HStack>
        }
      >
        {pasteOpen && <div className="paste-card"><PasteBox /></div>}
      </Collapsible>
    </VStack>
  );
}
