import { ImageResponse } from "next/og";

export const alt = "Barzi Bahaalddin. I build software that speaks Kurdish, Arabic and English.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#1f3a32", color: "#fff" }}>
        <div style={{ fontSize: 84, lineHeight: 1.1, letterSpacing: -3, maxWidth: 1000 }}>
          I build software that speaks Kurdish, Arabic and English.
        </div>
        <div style={{ fontSize: 36, color: "#f0c68a" }}>Barzi Bahaalddin</div>
      </div>
    ),
    size
  );
}
