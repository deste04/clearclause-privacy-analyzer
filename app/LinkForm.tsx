"use client";

import { startTransition, useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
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

const PLACEHOLDER = "Paste a privacy policy link";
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
  const router = useRouter();
  const urlOk = /^https?:\/\/\S+\.\S+/.test(url.trim());

  function submit() {
    if (!urlOk) return focusInput();
    router.push(analysisPath(url.trim()));
  }

  // Next keeps the state of pages left behind: coming back home, the fields start empty. Closing the paste box drops its text.
  useLayoutEffect(() => () => {
    setUrl("");
    setPasteOpen(false);
  }, []);

  // F focuses the link field. Skipped while typing or with modifiers.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (e.metaKey || e.ctrlKey || e.altKey || t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key.toLowerCase() !== "f") return;
      e.preventDefault();
      focusInput();
    }
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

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
        <div className="input-hint">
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
            <Button label="Analyze" variant="primary" icon={<ScanSearch size={18} />} onClick={submit} style={{ paddingInline: "clamp(14px, 2.5vw, 28px)" }} />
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
