"use client";
import { useRef, useState, type ReactNode } from "react";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { useMotionValueEvent, useScroll } from "motion/react";
import { TextMorph } from "torph/react";
import type { Item } from "@/lib/analyze";
import { band, pointsOf, toneOf, totalScore } from "@/lib/score";
import { CATEGORIES, CATEGORY_TEXT } from "@/lib/topics";
import { ICONS } from "./categoryIcons";

/** Where each band of the score starts and where the next one does. */
const BANDS = [[0, 45], [45, 70], [70, 100]];
/** A policy with only the example sentences, scored like a real one. */
const EXAMPLE = CATEGORIES.map((id) => ({ id, items: [{ id: CATEGORY_TEXT[id].example.topic } as Item] }));

/** A stop of the path: its stretch of line follows the scroll down to the next stop, and it lights up once the line gets there. */
function Stop({ tone, onReach, children }: { tone: string; onReach: (reached: boolean) => void; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const [reached, setReached] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.7"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    ref.current?.style.setProperty("--p", String(p));
    if (p > 0 !== reached) { setReached(p > 0); onReach(p > 0); }
  });
  return <li ref={ref} data-tone={tone} data-reached={reached || undefined}>{children}</li>;
}

/** The seven questions as a path, and beside it the score of the answers met so far. */
export function SevenQuestions() {
  const [reached, setReached] = useState(() => EXAMPLE.map(() => false));
  const met = reached.filter(Boolean).length;
  // All seven count from the start, the ones not met yet with their starting points: a mean of the met ones alone would go down on a good answer to a category that starts low.
  const score = totalScore(EXAMPLE.map((section, i) => (reached[i] ? section : { ...section, items: [{ id: "unanswered" } as Item] })));
  return (
    <div className="seven">
      <div className="seven-side">
        <div className="seven-title">
          <Heading level={2} type="display-3" textWrap="balance">Seven questions every policy should answer</Heading>
          <Text color="secondary" textWrap="pretty">Each answer moves the score, up or down. Follow this example to see how.</Text>
        </div>
        <div className="seven-score">
          <p data-tone={band(score).tone} aria-hidden>
            <strong><TextMorph>{String(score)}</TextMorph></strong>
            <TextMorph>{met ? `${band(score).label}, ${met} of ${EXAMPLE.length} answers` : "Starting score, no answers yet"}</TextMorph>
          </p>
          <div className="scale-track">
            <span className="scale-marker" style={{ insetInlineStart: `${score}%` }} aria-hidden />
            <ul className="scale" aria-label="What the score means">
              {BANDS.map(([from, to]) => (
                <li key={from} data-tone={band(from).tone} style={{ flexGrow: to - from }}>
                  <span className="scale-from">{from}<VisuallyHidden> to {to === 100 ? to : to - 1}</VisuallyHidden></span>
                  <Text type="supporting" textWrap="balance">{band(from).label}</Text>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <ol className="questions">
        {EXAMPLE.map((section, i) => {
          const { question, example } = CATEGORY_TEXT[section.id];
          const Icon = ICONS[section.id];
          return (
            <Stop key={section.id} tone={toneOf(pointsOf(section.id, example.topic))} onReach={(now) => setReached((all) => all.map((r, at) => (at === i ? now : r)))}>
              <span className="path-line" aria-hidden />
              <span className="path-stop" aria-hidden><Icon size={18} /></span>
              <Heading level={3}>{question}</Heading>
              <p><mark className="policy-mark">{example.text}</mark></p>
            </Stop>
          );
        })}
      </ol>
    </div>
  );
}
