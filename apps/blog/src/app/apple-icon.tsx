import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1a1816",
          borderRadius: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontFamily: "Georgia, 'Times New Roman', serif",
            fontSize: 110,
            fontWeight: 400,
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          <span style={{ color: "#f6f3ec" }}>Q</span>
          <span style={{ color: "#c05c38", fontSize: 128, lineHeight: 0.7 }}>.</span>
        </div>
      </div>
    ),
    { width: 180, height: 180 }
  );
}
