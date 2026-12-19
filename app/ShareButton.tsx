"use client";

import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Check, Share2 } from "lucide-react";
import { nameOfSlug } from "@/lib/sites";

/** What gets shared: the open analysis, or the site. A pasted text only exists in this tab, so its address would open nothing. */
function subject() {
  const { origin, pathname, search } = location;
  const name = pathname.startsWith("/analysis/") ? nameOfSlug(decodeURI(pathname.slice("/analysis/".length))) : undefined;
  if (name) return { url: origin + pathname + search, text: `See what ${name} does with your data: its privacy policy in plain words, with a score.` };
  return {
    url: pathname.startsWith("/analysis/") ? origin : origin + pathname,
    text: "See what a site does with your data: ClearClause explains privacy policies in plain words and gives them a score.",
  };
}

// Native share sheet where available (mobile), otherwise copy the link.
export function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const { url, text } = subject();
    if (navigator.share) {
      await navigator.share({ title: "ClearClause", text, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      label={copied ? "Link copied" : "Share"}
      tooltip={copied ? "Link copied" : "Share"}
      variant="ghost"
      isIconOnly
      icon={copied ? <Check size={20} /> : <Share2 size={20} />}
      onClick={share}
      style={{ color: "var(--color-text-primary)" }}
    />
  );
}
