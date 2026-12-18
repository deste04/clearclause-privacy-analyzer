import { ImageResponse } from "next/og";
import { worldMap } from "./worldMap";

export const alt = "ClearClause: privacy policies in plain words";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Same look as the page in the dark theme: body background, secondary-text dots at 0.35 with the hero's fade from the top right.
const map = `data:image/svg+xml;utf8,${encodeURIComponent(worldMap.replaceAll("currentColor", "#9e9e9e"))}`;

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#1b1b1b", color: "#fff", position: "relative" }}>
        <img
          src={map}
          width={900}
          height={450}
          style={{ position: "absolute", top: 0, right: 0, opacity: 0.35, maskImage: "radial-gradient(ellipse 100% 100% at 100% 0%, #000 45%, transparent 90%)" }}
          alt=""
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 40, fontWeight: 600 }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284" />
            <path d="M3 21h18" />
          </svg>
          ClearClause
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>What does a site do with your data?</div>
          <div style={{ fontSize: 32, color: "#9e9e9e" }}>Privacy policies in plain words, next to the original clauses.</div>
        </div>
      </div>
    ),
    size,
  );
}
