import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Quinta Blog", template: "%s | Quinta Blog" },
  description: "Insights, tips, and stories from the world of restaurant technology.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://blogs.quinta.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="site-header-inner">
            <Link href="/" className="site-wordmark">
              Quinta <span>BLOG</span>
            </Link>
            <Link
              href="https://quinta.com"
              style={{ fontSize: 13, color: "var(--fg-3)", textDecoration: "none" }}
            >
              ← Back to app
            </Link>
          </div>
        </header>

        <main>{children}</main>

        <footer className="site-footer">
          © {new Date().getFullYear()} Quinta · All rights reserved
        </footer>
      </body>
    </html>
  );
}
