"use client";

import { useEffect, useRef } from "react";

/** The frame of the demo. Its animation waits (see .window in globals.css) for the images to be ready and for a good part of it to be on screen. */
export function PlayWhenSeen({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.playing = "";
      observer.disconnect();
    }, { threshold: 0.4 });
    const ready = [...el.querySelectorAll("img")].map((img) => img.decode().catch(() => {}));
    Promise.all(ready).then(() => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return <figure ref={ref} className="window">{children}</figure>;
}
