import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoSection } from "@/components/demo-section";
import { NavLinks } from "@/components/nav-links";
import { InteractivePhone } from "@/components/interactive-phone";

const APP_URL  = process.env.NEXT_PUBLIC_APP_URL  ?? "https://app.quinta.com";
const BLOG_URL = process.env.NEXT_PUBLIC_BLOG_URL ?? "https://blogs.quinta.com";

/* ── Icons (all from shared.jsx) ───────────────────────────── */
const ico = (d: string, size = 18, stroke = 1.6) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d}/>
  </svg>
);
function IcoArrowRight({ size = 16 }: { size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 5l7 7-7 7"/></svg>; }
function IcoCheck({ size = 15, stroke = 2.4 }: { size?: number; stroke?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6L9 17l-5-5"/></svg>; }
function IcoFlame() { return ico("M8.5 14.5A2.5 2.5 0 0 0 11 17c3 0 5-2 5-5 0-2-1-3.5-2-5-1.5 1-3 2.5-3 4 0 1-1 2-2 2s-2-1-2-2.5C7 8 8 6 9 5c-3 1-5.5 4-5.5 7.5C3.5 17 7 21 12 21s8.5-4 8.5-8.5"); }
function IcoKitchen() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M7 6h.01M11 6h.01"/></svg>; }
function IcoChart() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 3v18h18M7 14l4-4 4 4 5-5"/></svg>; }
function IcoUtensils() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 2v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V2M5 11v11M14 2c-1 0-2 2-2 5s1 5 2 5h1v9"/></svg>; }
function IcoQr() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M20 14v.01M14 20h.01M17 17v4M20 17h.01M20 20h.01"/></svg>; }
function IcoUsers() { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="9" cy="8" r="4"/><path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M17 11a4 4 0 1 0 0-6M22 21v-1a6 6 0 0 0-4-5.7"/></svg>; }
function IcoEye()  { return <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>; }

/* ── Quinta wordmark ────────────────────────────────────────── */
function Wordmark({ size = 22, color = "var(--fg)" }: { size?: number; color?: string }) {
  return (
    <span style={{ fontFamily: "var(--font-serif)", fontSize: size, color, letterSpacing: "-0.03em", lineHeight: 1 }}>
      Quinta<span style={{ color: "var(--accent)" }}>.</span>
    </span>
  );
}

export default function LandingPage() {
  return (
    <>
      {/* ══ 1. NAV ════════════════════════════════════════════════ */}
      <nav style={{ position: "sticky", top: 0, zIndex: 100, background: "color-mix(in srgb, var(--bg) 80%, transparent)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid var(--hairline)" }}>
        <div className="lp-wrap-wide" style={{ height: 68, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <Wordmark size={22} />
            <NavLinks />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <ThemeToggle />
            <Link href={`${APP_URL}/auth/login`} style={{ fontSize: 14, color: "var(--fg-3)" }}>Sign in</Link>
            <Link href={`${APP_URL}/onboarding`} className="btn btn-primary" style={{ fontSize: 14 }}>Book a demo</Link>
          </div>
        </div>
      </nav>

      {/* ══ 2. HERO ═══════════════════════════════════════════════ */}
      <header style={{ position: "relative", overflow: "hidden" }}>
        {/* dot-grid bg, radially masked */}
        <div className="lp-dotgrid" style={{ position: "absolute", inset: 0, opacity: 0.5, maskImage: "radial-gradient(120% 80% at 70% 0%, #000 30%, transparent 75%)", WebkitMaskImage: "radial-gradient(120% 80% at 70% 0%, #000 30%, transparent 75%)" }} />

        <div className="lp-wrap-wide" style={{ position: "relative", display: "grid", gridTemplateColumns: "1.05fr 0.95fr", gap: 40, alignItems: "center", padding: "32px 32px 88px" }}>
          {/* Left copy */}
          <div>
            {/* pill badge */}
            <div className="reveal" style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 6px 6px 14px", borderRadius: 999, border: "1px solid var(--hairline-2)", background: "var(--surface)", marginBottom: 26 }}>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: ".1em", color: "var(--fg-3)", textTransform: "uppercase" }}>New · AI menu import</span>
              <span className="badge accent" style={{ background: "var(--accent)", color: "#fff", border: "none" }}>Live →</span>
            </div>

            <h1 className="reveal" style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(48px, 6vw, 82px)", lineHeight: 0.96, margin: "0 0 22px", letterSpacing: "-0.03em" }}>
              Turn every table<br />into a <em style={{ fontStyle: "italic", color: "var(--accent)" }}>checkout.</em>
            </h1>

            <p className="reveal" style={{ fontSize: 19, lineHeight: 1.5, color: "var(--fg-2)", margin: "0 0 32px", maxWidth: 520 }}>
              Quinta is the table-side operating system for restaurants. Guests scan, browse, and order from their phone — your kitchen, menu, and analytics run on one platform. No app, no hardware, no waiting.
            </p>

            <div className="reveal" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href={`${APP_URL}/onboarding`} className="btn btn-accent btn-lg">
                Start free <IcoArrowRight />
              </Link>
              <a href="#product" className="btn btn-lg">See it in action</a>
            </div>

            {/* 3 inline metrics */}
            <div className="reveal" style={{ display: "flex", gap: 28, marginTop: 36, flexWrap: "wrap" }}>
              {[["10 min", "to go live"], ["No app", "for guests"], ["0%", "order errors"]].map(([v, l]) => (
                <div key={l}>
                  <div style={{ fontFamily: "var(--font-serif)", fontSize: 28, lineHeight: 1 }}>{v}</div>
                  <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 3 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — phone + 3 floating cards */}
          <div style={{ position: "relative", height: 720, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {/* accent glow */}
            <div style={{ position: "absolute", width: 460, height: 460, borderRadius: "50%", background: "var(--accent)", opacity: 0.12, filter: "blur(80px)" }} />

            {/* phone at 0.82 scale */}
            <div style={{ transform: "scale(0.82)", transformOrigin: "center", position: "relative", zIndex: 2 }}>
              <InteractivePhone defaultScreen="menu" />
              {/* interaction hint */}
              <div style={{ position: "absolute", bottom: -38, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 7, background: "var(--bg-2)", border: "1px solid var(--hairline-2)", borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap" }}>
                <span style={{ fontSize: 13 }}>👆</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em" }}>Tap items · drag top to open shade</span>
              </div>
            </div>

            {/* floating card 1: order placed */}
            <div className="card lp-float" style={{ position: "absolute", top: 70, right: -6, zIndex: 3, width: 232, padding: 14, boxShadow: "var(--shadow-lg)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <IcoCheck size={18} stroke={2.4} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Order Q-2151 placed</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)" }}>TABLE 14 · SENT TO KITCHEN</div>
                </div>
              </div>
            </div>

            {/* floating card 2: kitchen ticket */}
            <div className="card lp-float-2" style={{ position: "absolute", bottom: 86, left: -14, zIndex: 3, width: 210, padding: 14, boxShadow: "var(--shadow-lg)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: 20 }}>T·14</span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, padding: "2px 7px", borderRadius: 999, background: "var(--accent)", color: "#fff" }}>NEW · 4m</span>
              </div>
              {["1× Funghi & truffle", "1× Burrata", "1× Cacio e pepe"].map((t) => (
                <div key={t} style={{ fontSize: 12, color: "var(--fg-2)", padding: "2px 0" }}>{t}</div>
              ))}
              <div style={{ marginTop: 8, paddingTop: 8, borderTop: "1px dashed var(--hairline)", display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
                <span>$64.07</span><span>CHEF MARCO</span>
              </div>
            </div>

            {/* floating card 3: revenue */}
            <div className="card lp-float" style={{ position: "absolute", bottom: 200, right: 6, zIndex: 3, padding: "10px 14px", boxShadow: "var(--shadow-lg)", animationDelay: "-3s" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--fg-3)", letterSpacing: "0.1em" }}>TONIGHT</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: 22 }}>$1,847</span>
                <span style={{ fontSize: 11, color: "var(--ok)" }}>↑12%</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ══ 3. TRUST / MARQUEE ════════════════════════════════════ */}
      <section style={{ borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)", padding: "28px 0", background: "var(--surface)" }}>
        <div className="lp-wrap" style={{ textAlign: "center", marginBottom: 20 }}>
          <span className="eyebrow">Powering service at 1,200+ restaurants</span>
        </div>
        <div style={{ overflow: "hidden", maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)" }}>
          <div className="lp-marquee-track">
            {["QUINTA", "OSTERIA 9", "BLUE FIG", "KOJI BAR", "THE LARDER", "CASA NOVA", "SALT & SEA", "MERIDIAN", "PALOMA",
              "QUINTA", "OSTERIA 9", "BLUE FIG", "KOJI BAR", "THE LARDER", "CASA NOVA", "SALT & SEA", "MERIDIAN", "PALOMA"].map((n, i) => (
              <span key={i} style={{ fontFamily: "var(--font-serif)", fontSize: 26, color: "var(--fg-4)", padding: "0 34px", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 4. STATS BAND (dark) ══════════════════════════════════ */}
      <section style={{ background: "#1a1816", color: "#f0ece3" }}>
        <div className="lp-wrap-wide" style={{ padding: "64px 32px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 32 }}>
          {[
            ["18%",  "higher average ticket",  "AI-driven upsells at the point of crave"],
            ["11m",  "faster table turns",      "No flagging down a server to order"],
            ["4.9M", "orders processed",        "Across 1,200+ venues, zero downtime"],
            ["0",    "order-entry errors",       "Guests order exactly what they want"],
          ].map(([v, l, d], i) => (
            <div key={i} className="reveal" style={{ borderLeft: "1px solid rgba(255,255,255,0.14)", paddingLeft: 22, transitionDelay: `${i * 80}ms` }}>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(44px, 4.5vw, 60px)", lineHeight: 0.95, letterSpacing: "-0.02em" }}>{v}</div>
              <div style={{ fontSize: 15, fontWeight: 500, marginTop: 10 }}>{l}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,0.55)", marginTop: 6, lineHeight: 1.45 }}>{d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ 5. PRODUCT SHOWCASE ═══════════════════════════════════ */}
      <section id="product" style={{ padding: "96px 0 40px" }}>
        <div className="lp-wrap reveal" style={{ textAlign: "center", maxWidth: 720, marginBottom: 56 }}>
          <span className="eyebrow">One platform · front to back</span>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(36px, 4.5vw, 56px)", lineHeight: 1.02, margin: "16px 0 18px", letterSpacing: "-0.025em" }}>
            Everything between<br />the scan and the bill.
          </h2>
          <p style={{ fontSize: 17, color: "var(--fg-2)", lineHeight: 1.55, margin: 0 }}>
            Quinta replaces the printed menu, the order pad, the POS ticket, and the spreadsheet — with a single multi-tenant system your whole team runs from a browser.
          </p>
        </div>

        <div className="lp-wrap-wide reveal">
          <div className="card" style={{ overflow: "hidden", display: "grid", gridTemplateColumns: "1fr 1fr", alignItems: "stretch" }}>
            {/* left copy */}
            <div style={{ padding: "52px 56px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <span className="eyebrow" style={{ color: "var(--accent)" }}>Guest ordering</span>
              <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 38, lineHeight: 1.05, margin: "14px 0 16px" }}>A menu that sells, not just lists.</h3>
              <p style={{ fontSize: 15, color: "var(--fg-2)", lineHeight: 1.6, margin: "0 0 24px" }}>
                Guests scan the QR at their table and land on a fast, beautiful menu — variants, extras, dietary tags and photos included. They build the order themselves and send it straight to the kitchen.
              </p>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
                {["No app download — opens in any browser", "Variants, extras & special requests", "Pay now or pay at the table"].map((t) => (
                  <li key={t} style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 14 }}>
                    <span style={{ width: 20, height: 20, borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <IcoCheck size={12} stroke={3} />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            {/* right: phone embedded in dotgrid */}
            <div style={{ position: "relative", background: "var(--bg-2)", display: "flex", alignItems: "flex-end", justifyContent: "center", overflow: "hidden", minHeight: 460 }}>
              <div className="lp-dotgrid" style={{ position: "absolute", inset: 0, opacity: 0.5 }} />
              <div style={{ transform: "scale(0.78) translateY(8%)", transformOrigin: "bottom center", position: "relative" }}>
                <InteractivePhone defaultScreen="detail" defaultItemId={5} />
                <div style={{ position: "absolute", bottom: -38, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 7, background: "var(--surface)", border: "1px solid var(--hairline-2)", borderRadius: 999, padding: "6px 14px", whiteSpace: "nowrap" }}>
                  <span style={{ fontSize: 13 }}>✦</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em" }}>Select size · toggle extras · add to order</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ 6. FEATURE GRID ═══════════════════════════════════════ */}
      <section id="features" style={{ padding: "72px 0 96px" }}>
        <div className="lp-wrap-wide">
          <div className="reveal" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40, flexWrap: "wrap", gap: 16 }}>
            <div>
              <span className="eyebrow">Built for the whole floor</span>
              <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(32px, 4vw, 48px)", lineHeight: 1.02, margin: "14px 0 0", letterSpacing: "-0.02em" }}>Six tools. One login.</h2>
            </div>
            <Link href={`${APP_URL}/onboarding`} className="btn">Explore the platform <IcoArrowRight /></Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {[
              { icon: <IcoQr />,       title: "QR & table management",   desc: "Generate a unique QR per table or venue. Print tent cards in one click. Track which tables are active in real time." },
              { icon: <IcoKitchen />,  title: "Live kitchen dashboard",   desc: "Orders flow into a kanban board — Pending, Preparing, Ready, Delivered — with overdue alerts your line cooks can read across the pass." },
              { icon: <IcoUtensils />, title: "Menu management",          desc: "Categories, items, variants and extras. Schedule items, 86 in a tap, and update prices that sync instantly to every table." },
              { icon: <IcoChart />,    title: "Analytics that act",       desc: "Top sellers, peak hours, average ticket, repeat scans — with AI insights that tell you what to prep and what to drop." },
              { icon: <IcoFlame />,    title: "AI menu import",           desc: "Drop a PDF or photo of your existing menu. Quinta extracts items, prices and categories, and writes the descriptions for you." },
              { icon: <IcoUsers />,    title: "Staff & roles",            desc: "Invite servers and kitchen staff with scoped permissions. Everyone sees exactly what they need, nothing they don't." },
            ].map((f, i) => (
              <div key={f.title} className="card lp-feature reveal" style={{ padding: 26, transitionDelay: `${(i % 3) * 70}ms` }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "var(--bg-2)", color: "var(--fg)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 600, margin: "0 0 8px", letterSpacing: "-0.01em" }}>{f.title}</h3>
                <p style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.55, margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 7. KITCHEN SHOWCASE ═══════════════════════════════════ */}
      <section style={{ background: "var(--bg-2)", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
        <div className="lp-wrap-wide" style={{ padding: "88px 32px", display: "grid", gridTemplateColumns: "0.85fr 1.15fr", gap: 56, alignItems: "center" }}>
          {/* copy */}
          <div className="reveal">
            <span className="eyebrow" style={{ color: "var(--accent)" }}>The pass</span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 4vw, 50px)", lineHeight: 1.02, margin: "14px 0 18px", letterSpacing: "-0.025em" }}>
              A kitchen board your line can read at a glance.
            </h2>
            <p style={{ fontSize: 16, color: "var(--fg-2)", lineHeight: 1.6, margin: "0 0 24px" }}>
              Every order lands as a ticket and moves left to right as it&apos;s made. Overdue orders glow. Modifiers and allergy notes are impossible to miss. No printer, no torn chits.
            </p>
            <div style={{ display: "flex", gap: 28 }}>
              {[["Real-time", "order sync"], ["Overdue", "alerts"], ["One-tap", "status"]].map(([a, b]) => (
                <div key={b}><div style={{ fontSize: 15, fontWeight: 600 }}>{a}</div><div style={{ fontSize: 13, color: "var(--fg-3)" }}>{b}</div></div>
              ))}
            </div>
          </div>

          {/* mini kanban */}
          <div className="card reveal" style={{ padding: 0, overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
            <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--hairline)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600 }}>
                <span style={{ width: 7, height: 7, borderRadius: 999, background: "var(--ok)", boxShadow: "0 0 0 3px oklch(0.55 0.10 150 / .2)" }} />
                Live orders
              </span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>FRI · 8:14 PM</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1, background: "var(--hairline)" }}>
              {[
                { label: "Pending",  color: "var(--accent)",            orders: [{ t: 14, m: "4m", items: ["Funghi & truffle", "Burrata", "Cacio e pepe"], urgent: false }, { t: 3, m: "6m", items: ["2× Margherita", "Caesar"], urgent: false }] },
                { label: "Preparing",color: "oklch(0.55 0.13 75)",      orders: [{ t: 11, m: "now", items: ["Pappardelle", "Funghi 12\"", "Affogato"], urgent: true }, { t: 7, m: "4m", items: ["Branzino", "Focaccia"], urgent: false }] },
                { label: "Ready",    color: "var(--ok)",                 orders: [{ t: 2, m: "✓",  items: ["Margherita", "Sparkling"], urgent: false }] },
              ].map((col) => (
                <div key={col.label} style={{ background: "var(--surface)", minHeight: 320 }}>
                  <div style={{ padding: "10px 12px", display: "flex", alignItems: "center", gap: 7, borderBottom: "1px solid var(--hairline)" }}>
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: col.color }} />
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{col.label}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)" }}>{col.orders.length}</span>
                  </div>
                  <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 8 }}>
                    {col.orders.map((o, i) => (
                      <div key={i} style={{ border: "1px solid var(--hairline)", borderRadius: 8, padding: 10, background: "var(--bg)", boxShadow: o.urgent ? "0 0 0 2px var(--accent)" : "none" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                          <span style={{ fontFamily: "var(--font-serif)", fontSize: 18 }}>T·{String(o.t).padStart(2, "0")}</span>
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, padding: "2px 6px", borderRadius: 999, background: o.urgent ? "var(--accent)" : "var(--bg-2)", color: o.urgent ? "#fff" : "var(--fg-2)" }}>{o.m}</span>
                        </div>
                        <div style={{ marginTop: 6, display: "flex", flexDirection: "column", gap: 2 }}>
                          {o.items.map((it) => <div key={it} style={{ fontSize: 11, color: "var(--fg-2)" }}>{it}</div>)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ 8. HOW IT WORKS ═══════════════════════════════════════ */}
      <section style={{ padding: "96px 0" }}>
        <div className="lp-wrap-wide">
          <div className="reveal" style={{ textAlign: "center", marginBottom: 52 }}>
            <span className="eyebrow">Live in an afternoon</span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.02, margin: "14px 0 0", letterSpacing: "-0.025em" }}>
              Three steps to your first order.
            </h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {[
              { n: "01", t: "Build your menu",        d: "Upload a PDF or photo and let AI import it — or add items, prices, variants and photos by hand. Most restaurants finish in minutes." },
              { n: "02", t: "Print your QR codes",    d: "Generate a code per table or per venue and print tidy tent cards. Set them down and you're open." },
              { n: "03", t: "Start taking orders",    d: "Guests scan and order. Tickets hit the kitchen instantly. You watch sales climb from the dashboard." },
            ].map((s, i) => (
              <div key={s.n} className="reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 30, color: "var(--accent)" }}>{s.n}</span>
                  <span style={{ flex: 1, height: 1, background: "var(--hairline-2)" }} />
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 10px", letterSpacing: "-0.01em" }}>{s.t}</h3>
                <p style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.6, margin: 0 }}>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PLATFORM DEMO (existing component) ═══════════════════ */}
      <DemoSection />

      {/* ══ 9. AI BAND (dark) ═════════════════════════════════════ */}
      <section style={{ background: "#1a1816", color: "#f0ece3", overflow: "hidden", position: "relative" }}>
        <div className="lp-dotgrid" style={{ position: "absolute", inset: 0, opacity: 0.06 }} />
        <div className="lp-wrap-wide" style={{ position: "relative", padding: "88px 32px" }}>
          <div className="reveal" style={{ maxWidth: 620, marginBottom: 48 }}>
            <span className="eyebrow" style={{ color: "var(--accent)" }}>Quinta Intelligence</span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.04, margin: "14px 0 16px", letterSpacing: "-0.025em" }}>
              The menu that learns what sells.
            </h2>
            <p style={{ fontSize: 16, color: "rgba(255,255,255,0.62)", lineHeight: 1.6, margin: 0 }}>
              Quinta watches every order and turns it into action — what to prep, what to push, and what to pull. Built in, not bolted on.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
            {[
              { icon: <IcoFlame />,  t: "AI menu import",      d: "Turn a PDF or photo into a structured, described, categorized menu in seconds." },
              { icon: <IcoEye />,    t: "Photo enhancement",   d: "Low-light phone shots become crisp, appetizing menu images automatically." },
              { icon: <IcoChart />,  t: "Sales insights",      d: "Upsell pairings, prep forecasts, and weak-item alerts — written in plain English." },
            ].map((f, i) => (
              <div key={f.t} className="reveal" style={{ padding: 24, border: "1px solid rgba(255,255,255,0.12)", borderRadius: 14, background: "rgba(255,255,255,0.03)", transitionDelay: `${i * 80}ms` }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>{f.t}</h3>
                <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.6)", lineHeight: 1.55, margin: 0 }}>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 10. ENTERPRISE ════════════════════════════════════════ */}
      <section style={{ padding: "96px 0" }}>
        <div className="lp-wrap-wide" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 56, alignItems: "center" }}>
          <div className="reveal">
            <span className="eyebrow">Multi-tenant by design</span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(32px, 4vw, 48px)", lineHeight: 1.04, margin: "14px 0 18px", letterSpacing: "-0.025em" }}>
              Built for one table or a thousand.
            </h2>
            <p style={{ fontSize: 16, color: "var(--fg-2)", lineHeight: 1.6, margin: "0 0 24px" }}>
              Every restaurant gets fully isolated data, its own menu, its own QR codes, and its own branded pages. Run a single café or a national group from one console.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              {[
                ["Isolated tenant data",  "Row-level security per venue"],
                ["Custom subdomains",     "order.yourbrand.com"],
                ["Role-based access",     "Owner, manager, staff"],
                ["99.99% uptime",         "Redundant, audited infra"],
              ].map(([a, b]) => (
                <div key={a} style={{ display: "flex", gap: 10 }}>
                  <span style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }}><IcoCheck size={16} stroke={2.4} /></span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{a}</div>
                    <div style={{ fontSize: 13, color: "var(--fg-3)" }}>{b}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* tenant tiles */}
          <div className="reveal card" style={{ padding: 28, background: "var(--bg-2)" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", letterSpacing: "0.12em", marginBottom: 16 }}>YOUR GROUP · 4 VENUES</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {[
                ["Quinta · Bowery", "16 tables", "var(--accent)"],
                ["Quinta · SoHo",   "22 tables", "var(--ok)"],
                ["Osteria 9",       "12 tables", "oklch(0.55 0.13 75)"],
                ["Blue Fig",        "30 tables", "oklch(0.52 0.14 230)"],
              ].map(([n, t, c]) => (
                <div key={n} style={{ background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: 10, padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: 999, background: c }} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{n}</span>
                  </div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", marginTop: 8 }}>{t.toUpperCase()} · LIVE</div>
                  <div style={{ marginTop: 10, height: 4, borderRadius: 999, background: "var(--bg-3)", overflow: "hidden" }}>
                    <div style={{ width: n === "Quinta · Bowery" ? "65%" : n === "Quinta · SoHo" ? "80%" : n === "Osteria 9" ? "55%" : "90%", height: "100%", background: c }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ 11. PRICING ═══════════════════════════════════════════ */}
      <section id="pricing" style={{ background: "var(--bg-2)", borderTop: "1px solid var(--hairline)", padding: "96px 0" }}>
        <div className="lp-wrap-wide">
          <div className="reveal" style={{ textAlign: "center", maxWidth: 620, margin: "0 auto 52px" }}>
            <span className="eyebrow">Pricing</span>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 4vw, 52px)", lineHeight: 1.02, margin: "14px 0 14px", letterSpacing: "-0.025em" }}>Priced to pay for itself.</h2>
            <p style={{ fontSize: 16, color: "var(--fg-2)", margin: 0 }}>No hardware. No setup fees. Cancel anytime.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, alignItems: "start" }}>
            {[
              { name: "Starter",    price: "$0",  unit: "/mo",              tagline: "For a single small venue testing the waters.",              cta: "Start free",          pop: false, feats: ["1 venue · up to 10 tables", "QR menu & ordering", "Live kitchen board", "Basic analytics", "Email support"] },
              { name: "Pro",        price: "$89", unit: "/mo per venue",    tagline: "For busy restaurants running full service on Quinta.",     cta: "Start 14-day trial",  pop: true,  feats: ["Unlimited tables", "AI menu import & photos", "Advanced analytics & insights", "Online payments", "Custom branding", "Priority support"] },
              { name: "Enterprise", price: "Custom", unit: "",              tagline: "For groups and franchises operating at scale.",            cta: "Book a demo",         pop: false, feats: ["Multi-venue console", "Custom subdomains", "SSO & role management", "POS & WhatsApp integrations", "SLA & dedicated manager", "Onboarding & training"] },
            ].map((t, i) => (
              <div key={t.name} className="lp-price-pop reveal" style={{
                background: t.pop ? "#1a1816" : "var(--surface)",
                color: t.pop ? "#f0ece3" : "var(--fg)",
                border: "1px solid " + (t.pop ? "transparent" : "var(--hairline)"),
                borderRadius: "var(--r-lg)", padding: 30, position: "relative",
                boxShadow: t.pop ? "var(--shadow-lg)" : "var(--shadow-sm)",
                transitionDelay: `${i * 70}ms`,
                transform: t.pop ? "scale(1.03)" : "none",
              }}>
                {t.pop && (
                  <span className="badge" style={{ position: "absolute", top: -11, left: 30, background: "var(--accent)", color: "#fff", border: "none" }}>
                    MOST POPULAR
                  </span>
                )}
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.02em" }}>{t.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 6, margin: "14px 0 6px" }}>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 48, lineHeight: 1 }}>{t.price}</span>
                  <span style={{ fontSize: 13, color: t.pop ? "rgba(255,255,255,0.6)" : "var(--fg-3)" }}>{t.unit}</span>
                </div>
                <p style={{ fontSize: 13.5, color: t.pop ? "rgba(255,255,255,0.65)" : "var(--fg-3)", lineHeight: 1.5, margin: "0 0 22px", minHeight: 40 }}>{t.tagline}</p>
                <Link href={`${APP_URL}/onboarding`} className="btn btn-block" style={{
                  marginBottom: 24,
                  background: t.pop ? "var(--accent)" : "var(--fg)",
                  color: t.pop ? "#fff" : "var(--bg)",
                  borderColor: t.pop ? "var(--accent)" : "var(--fg)",
                  padding: "13px 18px",
                }}>{t.cta}</Link>
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 11 }}>
                  {t.feats.map((f) => (
                    <li key={f} style={{ display: "flex", gap: 10, fontSize: 13.5, alignItems: "flex-start" }}>
                      <span style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }}><IcoCheck size={15} stroke={2.4} /></span>
                      <span style={{ color: t.pop ? "rgba(255,255,255,0.85)" : "var(--fg-2)" }}>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ 12. TESTIMONIAL ═══════════════════════════════════════ */}
      <section id="customers" style={{ padding: "96px 0" }}>
        <div className="lp-wrap reveal" style={{ maxWidth: 880, textAlign: "center" }}>
          <span className="eyebrow" style={{ color: "var(--accent)" }}>Quinta · Bowery, NYC</span>
          <blockquote style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.18, letterSpacing: "-0.02em", margin: "22px 0 28px" }}>
            &ldquo;We turned 40% more tables on a Friday without adding a single server. Quinta paid for itself in the first weekend — and the kitchen actually{" "}
            <em style={{ fontStyle: "italic", color: "var(--accent)" }}>thanked us.</em>&rdquo;
          </blockquote>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: 999, background: "var(--fg)", color: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-serif)", fontSize: 22 }}>S</div>
            <div style={{ textAlign: "left" }}>
              <div style={{ fontSize: 15, fontWeight: 600 }}>Sofia Marchetti</div>
              <div style={{ fontSize: 13, color: "var(--fg-3)" }}>Owner, Quinta</div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ 13. FINAL CTA (accent bg) ═════════════════════════════ */}
      <section id="cta" style={{ padding: "20px 0 96px" }}>
        <div className="lp-wrap-wide reveal">
          <div style={{ position: "relative", overflow: "hidden", background: "#1a1816", borderRadius: "var(--r-xl)", padding: "72px 56px", textAlign: "center" }}>
            <div className="lp-dotgrid" style={{ position: "absolute", inset: 0, opacity: 0.07 }} />
            <div style={{ position: "relative" }}>
              <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(38px, 5vw, 64px)", lineHeight: 1.0, margin: "0 0 18px", letterSpacing: "-0.03em", color: "#f0ece3" }}>
                Open for orders<br /><em style={{ fontStyle: "italic", color: "var(--accent)" }}>by tonight.</em>
              </h2>
              <p style={{ fontSize: 18, color: "rgba(240,236,227,0.65)", margin: "0 0 30px", maxWidth: 520, marginInline: "auto" }}>
                Start free, no card required. Bring your menu — or let our AI build it for you.
              </p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href={`${APP_URL}/onboarding`} className="btn btn-lg" style={{ background: "var(--accent)", color: "#fff", borderColor: "var(--accent)" }}>
                  Start free <IcoArrowRight />
                </Link>
                <a href="mailto:hello@quinta.com" className="btn btn-lg" style={{ background: "transparent", color: "#f0ece3", borderColor: "rgba(240,236,227,0.25)" }}>
                  Talk to sales
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ 14. FOOTER (dark) ═════════════════════════════════════ */}
      <footer style={{ background: "#1a1816", color: "#f0ece3", paddingTop: 64 }}>
        <div className="lp-wrap-wide" style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr 1fr", gap: 32, paddingBottom: 56 }}>
          <div>
            <Wordmark size={22} color="#f0ece3" />
            <p style={{ fontSize: 14, color: "rgba(255,255,255,0.55)", lineHeight: 1.6, margin: "16px 0 0", maxWidth: 260 }}>
              The table-side operating system for modern restaurants.
            </p>
          </div>
          {[
            ["Product",   ["Guest ordering", "Kitchen board", "Menu management", "Analytics", "AI import"]],
            ["Solutions", ["Cafés", "Fine dining", "Bars", "Multi-venue groups", "Franchises"]],
            ["Company",   ["About", "Customers", "Careers", "Blog", "Contact"]],
            ["Legal",     ["Privacy", "Terms", "Security", "DPA", "Status"]],
          ].map(([h, items]) => (
            <div key={h as string}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.12em", color: "rgba(255,255,255,0.4)", marginBottom: 14 }}>{(h as string).toUpperCase()}</div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {(items as string[]).map((it) => (
                  <li key={it}><a href="#" style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: 14 }}>{it}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="lp-wrap-wide" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 32px", flexWrap: "wrap", gap: 12 }}>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.45)" }}>© {new Date().getFullYear()} Quinta. All rights reserved.</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "rgba(255,255,255,0.4)" }}>MADE FOR RESTAURANTS · SOC 2 TYPE II</span>
          </div>
        </div>
      </footer>
    </>
  );
}
