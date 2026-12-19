"use client";

import { useEffect, useRef } from "react";

/** The frame of the demo, one picture for screen readers. Its animation waits (see .window in globals.css) for a good part of it to be on screen. */
export function PlayWhenSeen({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.playing = "";
      observer.disconnect();
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} role="img" aria-label={label} className="window">{children}</div>;
}
