import { useState } from "react";
import { useAnalysisLink } from "./useAnalysisLink";

export const MIN_WORDS = 100;
export const wordsOf = (text: string) => text.split(/\s+/).filter(Boolean).length;
const newSlug = () => `text-${Date.now()}`;

/** Opens the report of a text, pasted or read from a file. It stays in this tab (sessionStorage): the address only carries its slug, so a reload works and nothing leaks in a shared link. */
export function useTextAnalysis(isReady: boolean) {
  // Chosen before the click, so that its page can be fetched early; each text gets its own.
  const [slug, setSlug] = useState(newSlug);
  const { isOpening, open } = useAnalysisLink(isReady ? `/analysis/${slug}` : undefined);

  function analyze(text: string) {
    sessionStorage.setItem(slug, text);
    open(`/analysis/${slug}`);
    setSlug(newSlug());
  }

  return { isOpening, analyze };
}
