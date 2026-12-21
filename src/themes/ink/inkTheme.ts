import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/** Dark only: warm near-black surfaces, cream accent. */
export const colorModes = ["dark"] as const;

const dark = (v: string): [string, string] => [v, v];

export const inkTheme = defineTheme({
  name: "ink",
  extends: neutralTheme,
  tokens: {
    "--color-background-body": dark("#151514"),
    "--color-background-surface": dark("#151514"),
    "--color-background-card": dark("#1a1a19"),
    "--color-background-muted": dark("#212121"),
    "--color-border": dark("#30302c"),
    "--color-border-control": dark("#353531"),
    "--color-border-emphasized": dark("#393938"),
    "--color-text-primary": dark("#f6f4ea"),
    "--color-text-secondary": dark("#aeada0"),
    "--color-text-accent": dark("#f5f1d1"),
    "--color-accent": dark("#f5f1d1"),
    "--color-on-accent": dark("#100e0e"),
  },
  // Phones: display titles one step smaller, so a headline doesn't take the whole screen.
  adaptations: {
    rules: [
      {
        when: { width: { below: "sm" } },
        value: {
          tokens: {
            "--text-display-1-size": "var(--font-size-3xl)",
            "--text-display-2-size": "var(--font-size-3xl)",
            "--text-display-3-size": "var(--font-size-2xl)",
          },
        },
      },
    ],
  },
});
