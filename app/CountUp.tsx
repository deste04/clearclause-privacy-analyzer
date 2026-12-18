"use client";

import { useEffect, useState } from "react";
import { TextMorph } from "torph/react";
import { countup } from "torph/plugins/countup";

const plugins = [countup()];

/** A number that rolls up from 0 when it appears (torph skips the motion for readers who asked for less of it). */
export function CountUp({ value }: { value: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return <TextMorph plugins={plugins}>{String(shown)}</TextMorph>;
}
