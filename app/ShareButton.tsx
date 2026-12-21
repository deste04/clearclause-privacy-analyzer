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

// Inside the extension's side panel the site is a frame of another origin, where Chrome refuses the share sheet and the
// clipboard API unless the panel allows them, and older installs don't.
// ponytail: execCommand is deprecated but is the one copy that works in such a frame; drop it once old installs are gone.
async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

// Native share sheet where available (mobile), otherwise copy the link.
export function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function share() {
    const { url, text } = subject();
    if (navigator.share && window.self === window.top) {
      await navigator.share({ title: "ClearClause", text, url }).catch(() => {});
      return;
    }
    await copy(url);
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
