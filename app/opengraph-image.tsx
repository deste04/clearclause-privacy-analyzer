import { ogFrame, size } from "./ogFrame";

export { size };
export const alt = "ClearClause: privacy policies in plain words";
export const contentType = "image/png";

export default function Image() {
  return ogFrame(
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.1, maxWidth: 900 }}>You clicked “I agree”, here’s what you agreed to</div>
      <div style={{ fontSize: 32, color: "#9e9e9e" }}>Privacy policies in plain words, with a score and the original clauses.</div>
    </div>,
  );
}
