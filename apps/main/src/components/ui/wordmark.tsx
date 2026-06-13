interface WordmarkProps {
  size?: number;
  color?: string;
}

export function Wordmark({ size = 22, color = "var(--fg)" }: WordmarkProps) {
  return (
    <span
      style={{
        fontFamily: "var(--font-instrument-serif)",
        fontSize: size,
        color,
        letterSpacing: "-0.03em",
        lineHeight: 1,
        display: "inline-block",
      }}
    >
      Quinta<span style={{ color: "var(--accent)" }}>.</span>
    </span>
  );
}
