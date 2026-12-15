import { ImageResponse } from "next/og";

export const alt = "Every Time Zones converter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          background: "#111414",
          color: "white",
        }}
      >
        <div style={{ fontSize: 28, color: "#b8ff41" }}>Every Time Zones</div>
        <div style={{ fontSize: 64, marginTop: 16 }}>Compare time zones visually</div>
        <div style={{ fontSize: 28, marginTop: 20, color: "#c5c9ca" }}>Find a meeting time across cities</div>
      </div>
    ),
    size,
  );
}
