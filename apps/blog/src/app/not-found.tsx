import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-content" style={{ padding: "80px 24px", textAlign: "center" }}>
      <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-4)", letterSpacing: "0.1em", marginBottom: 12 }}>
        404
      </div>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 36, marginBottom: 16 }}>
        Post not found
      </h1>
      <p style={{ color: "var(--fg-3)", marginBottom: 28 }}>
        This article doesn&apos;t exist or may have been removed.
      </p>
      <Link href="/" style={{ color: "var(--accent)", fontSize: 14 }}>
        ← Back to all posts
      </Link>
    </div>
  );
}
