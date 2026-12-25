"use client";

import { useState } from "react";
import { FileInput } from "@astryxdesign/core/FileInput";
import { isHtml, readFile } from "@/lib/fileText";
import { MIN_WORDS, useTextAnalysis, wordsOf } from "./useTextAnalysis";

/** A chosen or dropped file is analyzed at once, like a pasted link. */
export function FileBox() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const { isOpening, analyze } = useTextAnalysis(true);

  async function read(chosen: File | File[] | null) {
    if (!(chosen instanceof File)) return;
    try {
      const text = await readFile(chosen);
      if (!isHtml(text) && wordsOf(text) < MIN_WORDS) throw new Error("There is too little text in this file");
      analyze(text);
    } catch (e) {
      // The browser keeps about 5 MB per site.
      setError(e instanceof DOMException ? "This file is too large to read" : (e as Error).message);
    }
  }

  return (
    <FileInput
      label="Policy file"
      isLabelHidden
      mode="dropzone"
      accept=".pdf,.html,.htm,.txt,.md"
      maxSize={10_000_000}
      placeholder="Drop a PDF, a saved web page or a text file here, or click to choose it"
      value={file}
      onChange={(f) => { setFile(f instanceof File ? f : null); setError(""); }}
      changeAction={read}
      isLoading={isOpening}
      status={error ? { type: "error", message: error } : undefined}
      width="100%"
    />
  );
}
