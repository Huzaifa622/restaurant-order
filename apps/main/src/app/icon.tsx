import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1816",
          borderRadius: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 19,
            fontWeight: 400,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          <span style={{ color: "#f6f3ec" }}>Q</span>
          <span style={{ color: "#c05c38", fontSize: 22, lineHeight: 0.7 }}>.</span>
        </div>
      </div>
    ),
    { width: 32, height: 32 }
  );
}
