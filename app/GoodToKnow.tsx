"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Text } from "@astryxdesign/core/Text";
import { useMotionValueEvent, useScroll } from "motion/react";
import { TextMorph } from "torph/react";

/** Comes in when the row has played this much of its scene, from 0 to 1. */
const In = ({ from, tone, children }: { from: number; tone?: string; children: ReactNode }) => <span className="scene-in" data-tone={tone} style={{ "--from": from } as CSSProperties}>{children}</span>;

/** Each has a small scene that shows what the text says. */
const ROWS: [title: string, body: string, scene: (played: boolean) => ReactNode][] = [
  ["Nothing about you is saved", "There are no accounts and no database. We only keep the report of a link, for a day at most, with nothing about you in it.",
    () => <><span className="scene-gone">my-policy.pdf</span><In from={0.75}>not kept</In></>],
  ["It can miss things", "“Not found” doesn’t mean it isn’t there, so open the original when it matters to you.",
    () => <><span className="scene-empty">Not found</span><In from={0.5} tone="mid">or missed?</In></>],
  ["It trusts what is written", "We can’t check whether a site does what it writes, or whether it follows the law.",
    () => <><mark className="policy-mark" data-tone="good">“We never sell your data”</mark><In from={0.7} tone="mid">true?</In></>],
  ["The score is our view", "We chose the points, and you can see them next to each explanation.",
    () => <><span>10</span><In from={0.25} tone="bad">− 3</In><In from={0.5} tone="mid">− 1</In><In from={0.75}>= 6</In></>],
  ["English and Italian", "We read policies in these two languages, and we always explain them in English.",
    (played) => <TextMorph>{played ? "Privacy policy" : "Informativa privacy"}</TextMorph>],
  ["Some sites block us", "Facebook, Amazon and TikTok do, for example. You can paste their text or choose a file.",
    () => <><span className="scene-struck" data-tone="bad">Link</span><In from={0.55} tone="good">Text</In><In from={0.75} tone="good">File</In></>],
];

/** A row follows the scroll: its --p goes from 0 to 1 as the top of its scene goes from 20 to 200 pixels above the bottom of the window, which the last row can reach too. */
function Row({ title, body, scene }: { title: string; body: string; scene: (played: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLElement>(null);
  const [played, setPlayed] = useState(false);
  const { scrollYProgress } = useScroll({ target: sceneRef, offset: ["20px end", "200px end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    ref.current?.style.setProperty("--p", String(p));
    setPlayed(p > 0.6);
  });
  return (
    <div ref={ref}>
      <dt>{title}</dt>
      <dd><Text color="secondary" textWrap="pretty">{body}</Text></dd>
      <dd ref={sceneRef} className="scene" aria-hidden>{scene(played)}</dd>
    </div>
  );
}

export function GoodToKnow() {
  return <dl className="good-to-know">{ROWS.map(([title, body, scene]) => <Row key={title} title={title} body={body} scene={scene} />)}</dl>;
}
