"use client";
import { useRef, useState, type CSSProperties } from "react";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { Step, Stepper } from "@astryxdesign/core/Stepper";
import { VStack } from "@astryxdesign/core/VStack";
import { useMotionValueEvent, useScroll } from "motion/react";

const STEPS = ["Paste a link", "We read it all", "See the result"];
/** Three lines of a policy, the middle one highlighted, and the note beside it, in the colours of the report. */
const NOTES = [
  { tone: "mid", note: "Knows where you are", lines: ["Whenever you access or use the Services,", "we collect your precise location", "as further described in Section 4 below."] },
  { tone: "bad", note: "Sells your data", lines: ["Subject to applicable law, you agree that", "we may sell your information", "to the third parties identified herein."] },
  { tone: "good", note: "Lets you delete it", lines: ["By writing to the address given above,", "you can ask us to delete your data", "except where its retention is required."] },
];

/** The drawing follows the scroll: --p goes from 0 to 1 while the section comes up, and globals.css says which part each thing moves in. */
export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.8"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    ref.current?.style.setProperty("--p", String(p));
    setStep(p < 0.15 ? 0 : p < 0.64 ? 1 : 2);
  });

  // Beside each other, or on phones each under its own step.
  const upright = useMediaQuery("(max-width: 768px)");
  const drawings = [
    <div key="link" className="how-link" aria-hidden><span>site.com/privacy</span></div>,
    <div key="page" className="how-page" aria-hidden>
      {NOTES.map(({ tone, note, lines: [before, found, after] }, i) => (
        <p key={note} data-tone={tone} style={{ "--step": i } as CSSProperties}>{before}<br /><mark>{found}</mark><br />{after}</p>
      ))}
    </div>,
    <ul key="notes" className="how-notes" aria-label="For example">
      {NOTES.map(({ tone, note }, i) => <li key={note} data-tone={tone} style={{ "--step": i } as CSSProperties}><span>{note}</span></li>)}
    </ul>,
  ];

  return (
    <VStack gap={5} ref={ref}>
      <Stepper label="How it works" activeStep={step} orientation={upright ? "vertical" : "horizontal"} indicatorPosition={upright ? "on-track" : "separated"}>
        {STEPS.map((label, i) => <Step key={label} step={i} label={label} indicator="number">{upright && drawings[i]}</Step>)}
      </Stepper>
      {!upright && <div className="how">{drawings}</div>}
    </VStack>
  );
}
