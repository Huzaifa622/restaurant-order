"use client";

const LINKS = [
  ["Product", "#product"],
  ["Features", "#features"],
  ["Pricing", "#pricing"],
  ["Customers", "#customers"],
] as const;

export function NavLinks() {
  return (
    <div style={{ display: "flex", gap: 26 }} className="lp-navlinks">
      {LINKS.map(([l, h]) => (
        <a
          key={l}
          href={h}
          style={{ fontFamily: "var(--font-sans)", fontSize: 14, color: "var(--fg-3)", transition: "color .12s" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--fg-3)")}
        >
          {l}
        </a>
      ))}
    </div>
  );
}
