"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Check, Copy } from "lucide-react";

const ADDRESS = "chrome://extensions";

// Chrome doesn't let sites link to its own pages: the address can only be copied.
export function CopyAddress() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(ADDRESS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="copy-address">
      <code>{ADDRESS}</code>
      <Button label={copied ? "Copied" : "Copy"} variant="primary" size="sm" icon={copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />} onClick={copy} />
    </div>
  );
}
