"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type ClipboardEvent, type CSSProperties } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Field } from "@astryxdesign/core/Field";
import { HStack } from "@astryxdesign/core/HStack";
import { InputGroup } from "@astryxdesign/core/InputGroup";
import { Kbd } from "@astryxdesign/core/Kbd";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { FileUp, Link2, ScanSearch, TextCursorInput } from "lucide-react";
import { AnimatePresence, domAnimation, LazyMotion, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { analysisPath } from "@/lib/sites";
import { FileBox } from "./FileBox";
import { PasteBox } from "./PasteBox";
import { useAnalysisLink } from "./useAnalysisLink";
import { useFocusKey } from "./useFocusKey";

const MODES = ["link", "text", "file"] as const;
type Mode = (typeof MODES)[number];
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

// The new content comes in from the side its tab is on, and the old one leaves from the other.
const SLIDE = {
  enter: (side: number) => ({ opacity: 0, x: 32 * side }),
  shown: { opacity: 1, x: 0 },
  leave: (side: number) => ({ opacity: 0, x: -32 * side }),
};

export function LinkForm() {
  const [url, setUrl] = useState("");
  // side: 1 when the chosen tab is on the right of the last one, -1 on the left.
  const [{ mode, side }, setSource] = useState<{ mode: Mode; side: number }>({ mode: "link", side: 1 });
  const show = (next: Mode) => setSource((now) => (now.mode === next ? now : { mode: next, side: Math.sign(MODES.indexOf(next) - MODES.indexOf(now.mode)) }));
  // The contents have different heights: the box around them is told the current one, to grow or shrink to it.
  const [height, setHeight] = useState<number>();
  const measure = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const observer = new ResizeObserver(() => setHeight(el.offsetHeight));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const transition = useReducedMotion() ? { duration: 0 } : { type: "spring", duration: 0.4, bounce: 0 } as const;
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

  // Next keeps the state of pages left behind: coming back home, the fields start empty. Leaving the text or the file drops it.
  useLayoutEffect(() => () => {
    setUrl("");
    setSource({ mode: "link", side: 1 });
  }, []);

  useFocusKey("policy-link-input");

  // A file dragged over the page finds the place to drop it already open.
  useEffect(() => {
    const onDrag = (e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) show("file"); };
    addEventListener("dragenter", onDrag);
    return () => removeEventListener("dragenter", onDrag);
  }, []);

  return (
    <VStack gap={4}>
      <HStack hAlign="center">
        <TabList role="tablist" aria-label="What you have" value={mode} onChange={(tab) => show(tab as Mode)}>
          <Tab value="link" label="Link" icon={<Link2 size={16} />} panelId="policy-source" />
          <Tab value="text" label="Text" icon={<TextCursorInput size={16} />} panelId="policy-source" />
          <Tab value="file" label="File" icon={<FileUp size={16} />} panelId="policy-source" />
        </TabList>
      </HStack>
      <LazyMotion features={domAnimation} strict>
        <m.div id="policy-source" className="sources" role="tabpanel" aria-label={`Policy ${mode}`} initial={false} animate={{ height: height ?? "auto" }} transition={transition}>
          <div ref={measure} className="source">
            <AnimatePresence mode="popLayout" initial={false} custom={side}>
              <m.div key={mode} custom={side} variants={SLIDE} initial="enter" animate="shown" exit="leave" transition={transition}>
                {mode === "text" && <div className="paste-card"><PasteBox /></div>}
                {mode === "file" && <FileBox />}
                {/* Field gives the joined bar the attached warning box (InputGroup only does detached). */}
                {mode === "link" && (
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
                )}
              </m.div>
            </AnimatePresence>
          </div>
        </m.div>
      </LazyMotion>
    </VStack>
  );
}
