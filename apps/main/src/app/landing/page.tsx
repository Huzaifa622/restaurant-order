import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ROUTES } from "@/common/constants/routes";

export const metadata = {
  title: "Quinta — Digital ordering for restaurants",
  description:
    "QR menus, live kitchen orders, and table management — all from a single scan. No app needed.",
};

export default async function LandingPage() {
  const session = await getSession();
  if (session.user) {
    if (session.user.role === "staff") redirect(ROUTES.STAFF.ORDERS);
    redirect(ROUTES.ADMIN.ORDERS);
  }

  return (
    <div style={{ background: "var(--bg)", color: "var(--fg)", minHeight: "100dvh", overflowX: "hidden" }}>
      <LandingNav />
      <Hero />
      <StatsStrip />
      <Features />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <FooterCTA />
      <LandingFooter />
    </div>
  );
}

/* ─── Nav ─────────────────────────────────────────────────────────────────── */

function LandingNav() {
  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "color-mix(in srgb, var(--bg) 85%, transparent)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "0 24px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <Wordmark size={22} />

        <div
          className="landing-nav-links"
          style={{ display: "flex", alignItems: "center", gap: 36, flex: 1, justifyContent: "center" }}
        >
          {[
            ["Features", "#features"],
            ["How it works", "#how-it-works"],
            ["Pricing", "#pricing"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              style={{
                fontSize: 14,
                color: "var(--fg-2)",
                textDecoration: "none",
                fontWeight: 500,
                letterSpacing: "-0.01em",
              }}
            >
              {label}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            href={ROUTES.AUTH.LOGIN}
            style={{
              fontSize: 14,
              color: "var(--fg-2)",
              textDecoration: "none",
              fontWeight: 500,
              padding: "8px 16px",
              borderRadius: "var(--r-pill)",
            }}
          >
            Log in
          </Link>
          <Link
            href={ROUTES.AUTH.LOGIN}
            style={{
              fontSize: 14,
              color: "var(--accent-ink)",
              background: "var(--accent)",
              textDecoration: "none",
              fontWeight: 600,
              padding: "8px 20px",
              borderRadius: "var(--r-pill)",
              whiteSpace: "nowrap",
            }}
          >
            Get started
          </Link>
        </div>
      </div>
    </nav>
  );
}

/* ─── Hero ────────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <section
      style={{
        maxWidth: 1160,
        margin: "0 auto",
        padding: "clamp(72px, 10vw, 140px) 24px clamp(60px, 8vw, 100px)",
        textAlign: "center",
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          color: "var(--accent)",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          marginBottom: 36,
          padding: "5px 14px",
          background: "var(--accent-soft)",
          borderRadius: "var(--r-pill)",
          border: "1px solid oklch(0.58 0.16 32 / 0.2)",
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--accent)",
          }}
        />
        Now in open beta
      </div>

      <h1
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(38px, 6.5vw, 84px)",
          fontWeight: 600,
          lineHeight: 1.08,
          letterSpacing: "-0.035em",
          color: "var(--fg)",
          maxWidth: 880,
          margin: "0 auto 28px",
        }}
      >
        The restaurant operating
        <br />
        system your guests love.
      </h1>

      <p
        style={{
          fontSize: "clamp(16px, 2vw, 20px)",
          color: "var(--fg-2)",
          maxWidth: 560,
          margin: "0 auto 52px",
          lineHeight: 1.65,
        }}
      >
        Digital menus, live kitchen orders, and table management — all from a single QR scan. No app. No friction.
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          flexWrap: "wrap",
        }}
      >
        <Link
          href={ROUTES.AUTH.LOGIN}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "15px 34px",
            background: "var(--accent)",
            color: "var(--accent-ink)",
            borderRadius: "var(--r-pill)",
            fontWeight: 600,
            fontSize: 16,
            textDecoration: "none",
            boxShadow: "0 4px 20px oklch(0.58 0.16 32 / 0.35)",
            letterSpacing: "-0.01em",
          }}
        >
          Start free — no card needed
        </Link>
        <a
          href="#how-it-works"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "15px 28px",
            background: "transparent",
            color: "var(--fg)",
            border: "1.5px solid var(--hairline-2)",
            borderRadius: "var(--r-pill)",
            fontWeight: 500,
            fontSize: 16,
            textDecoration: "none",
            letterSpacing: "-0.01em",
          }}
        >
          See how it works →
        </a>
      </div>

      <div style={{ maxWidth: 900, margin: "80px auto 0" }}>
        <MockDashboard />
      </div>
    </section>
  );
}

function MockDashboard() {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--hairline)",
        borderRadius: "var(--r-xl)",
        overflow: "hidden",
        boxShadow: "var(--shadow-lg)",
      }}
    >
      {/* Browser chrome */}
      <div
        style={{
          background: "var(--bg-2)",
          borderBottom: "1px solid var(--hairline)",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", gap: 6 }}>
          {["#e57373", "#ffb74d", "#81c784"].map((c) => (
            <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c, opacity: 0.8 }} />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            background: "var(--bg-3)",
            borderRadius: "var(--r-pill)",
            height: 26,
            maxWidth: 360,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>
            quinta.app/admin/orders
          </span>
        </div>
      </div>

      {/* Mock content */}
      <div style={{ display: "flex", height: 340 }}>
        {/* Sidebar */}
        <div
          className="landing-mock-sidebar"
          style={{
            width: 180,
            borderRight: "1px solid var(--hairline)",
            padding: "16px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div style={{ padding: "10px 12px", marginBottom: 8 }}>
            <Wordmark size={16} />
          </div>
          {[
            ["Orders", true],
            ["Menu", false],
            ["Tables", false],
            ["Analytics", false],
            ["Staff", false],
            ["Settings", false],
          ].map(([label, active]) => (
            <div
              key={label as string}
              style={{
                padding: "8px 12px",
                borderRadius: "var(--r-md)",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                color: active ? "var(--accent)" : "var(--fg-3)",
                background: active ? "var(--accent-soft)" : "transparent",
              }}
            >
              {label as string}
            </div>
          ))}
        </div>

        {/* Kanban columns */}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}>
          {[
            { col: "New", accent: "var(--warn)", count: 3 },
            { col: "In progress", accent: "var(--ok)", count: 2 },
            { col: "Ready", accent: "var(--accent)", count: 1 },
          ].map(({ col, accent, count }) => (
            <div
              key={col}
              style={{
                borderRight: "1px solid var(--hairline)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--fg-2)" }}>{col}</span>
                <span
                  style={{
                    fontSize: 11,
                    fontFamily: "var(--font-mono)",
                    background: accent,
                    color: "#fff",
                    padding: "1px 7px",
                    borderRadius: "var(--r-pill)",
                    opacity: 0.85,
                  }}
                >
                  {count}
                </span>
              </div>
              {Array.from({ length: count }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--hairline)",
                    borderRadius: "var(--r-md)",
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      height: 9,
                      background: "var(--bg-3)",
                      borderRadius: 4,
                      width: `${60 + (i * 23) % 35}%`,
                      marginBottom: 6,
                    }}
                  />
                  <div
                    style={{
                      height: 7,
                      background: "var(--bg-2)",
                      borderRadius: 4,
                      width: `${40 + (i * 17) % 30}%`,
                    }}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Stats strip ─────────────────────────────────────────────────────────── */

function StatsStrip() {
  const stats = [
    { value: "500+", label: "Restaurants live" },
    { value: "2M+", label: "Orders processed" },
    { value: "< 3 s", label: "Avg. scan-to-order" },
    { value: "99.9%", label: "Uptime SLA" },
  ];

  return (
    <section
      style={{
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
        background: "var(--surface)",
      }}
    >
      <div
        className="landing-stats-grid"
        style={{
          maxWidth: 1160,
          margin: "0 auto",
          padding: "52px 24px",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 32,
          textAlign: "center",
        }}
      >
        {stats.map((s) => (
          <div key={s.value}>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(32px, 4vw, 48px)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: "var(--fg)",
                lineHeight: 1,
                marginBottom: 8,
              }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: 13, color: "var(--fg-3)", fontWeight: 500, letterSpacing: "-0.01em" }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Features ────────────────────────────────────────────────────────────── */

function Features() {
  const features = [
    {
      num: "01",
      title: "QR-first ordering",
      desc: "Guests scan a table QR, browse your menu, and order from their phone. Cart, customisations, and confirmation — all in the browser. No download.",
    },
    {
      num: "02",
      title: "Live kitchen display",
      desc: "Orders stream to your kitchen display the moment they're placed. Staff see status updates in real time — no tickets, no shouting, no missed items.",
    },
    {
      num: "03",
      title: "Instant menu control",
      desc: "Mark items sold out, adjust prices, or add specials mid-service. Changes propagate to every live table menu in seconds.",
    },
    {
      num: "04",
      title: "Operations analytics",
      desc: "Best-selling items, peak hours, table turnover — your dashboard gives operators the data to cut what's slow and double down on what works.",
    },
    {
      num: "05",
      title: "Role-based staff access",
      desc: "Kitchen staff see only the order queue. Managers see everything. Create and revoke accounts instantly from the admin panel.",
    },
    {
      num: "06",
      title: "Promo codes & offers",
      desc: "Launch discount codes, happy-hour specials, and seasonal offers without a third-party platform. Built in from day one.",
    },
  ];

  return (
    <section id="features" style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(72px, 10vw, 120px) 24px" }}>
      <SectionLabel>Features</SectionLabel>
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(28px, 4vw, 52px)",
          fontWeight: 600,
          letterSpacing: "-0.028em",
          lineHeight: 1.12,
          maxWidth: 560,
          marginBottom: 64,
        }}
      >
        Everything a modern restaurant needs. Nothing it doesn&apos;t.
      </h2>

      <div
        className="landing-features-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 1,
          background: "var(--hairline)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--r-xl)",
          overflow: "hidden",
        }}
      >
        {features.map((f) => (
          <div key={f.num} style={{ background: "var(--surface)", padding: "32px 28px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 36,
                height: 36,
                borderRadius: "var(--r-md)",
                background: "var(--accent-soft)",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                fontWeight: 500,
                color: "var(--accent)",
                letterSpacing: "0.04em",
                marginBottom: 20,
              }}
            >
              {f.num}
            </div>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 19,
                fontWeight: 600,
                letterSpacing: "-0.015em",
                marginBottom: 10,
                color: "var(--fg)",
                lineHeight: 1.25,
              }}
            >
              {f.title}
            </div>
            <div style={{ fontSize: 14, color: "var(--fg-2)", lineHeight: 1.7 }}>{f.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── How it works ────────────────────────────────────────────────────────── */

function HowItWorks() {
  const steps = [
    {
      num: "01",
      title: "Set up your restaurant",
      desc: "A 4-step onboarding wizard walks you through your restaurant profile, logo, tables, and QR code generation. Under 10 minutes to finish.",
    },
    {
      num: "02",
      title: "Build your digital menu",
      desc: "Create categories, add items with photos, set prices, and mark allergens. Changes go live the instant you save — no deployment, no cache purge.",
    },
    {
      num: "03",
      title: "Go live and take orders",
      desc: "Print or display QR codes. Guests scan, browse, and order. Your kitchen display shows every incoming order as it arrives.",
    },
  ];

  return (
    <section
      id="how-it-works"
      style={{
        background: "var(--surface)",
        borderTop: "1px solid var(--hairline)",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(72px, 10vw, 120px) 24px" }}>
        <SectionLabel>How it works</SectionLabel>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(28px, 4vw, 52px)",
            fontWeight: 600,
            letterSpacing: "-0.028em",
            lineHeight: 1.12,
            maxWidth: 520,
            marginBottom: 72,
          }}
        >
          From zero to live in under 15 minutes.
        </h2>

        <div
          className="landing-steps-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 56 }}
        >
          {steps.map((s, i) => (
            <div key={s.num} style={{ position: "relative" }}>
              {i < steps.length - 1 && (
                <div
                  className="landing-step-connector"
                  style={{
                    position: "absolute",
                    top: 18,
                    right: -28,
                    width: 56,
                    height: 1,
                    background: "linear-gradient(to right, var(--hairline-2), transparent)",
                  }}
                />
              )}
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 13,
                  color: "var(--accent)",
                  fontWeight: 500,
                  marginBottom: 20,
                  letterSpacing: "0.06em",
                }}
              >
                {s.num}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 22,
                  fontWeight: 600,
                  letterSpacing: "-0.015em",
                  marginBottom: 12,
                  lineHeight: 1.25,
                }}
              >
                {s.title}
              </div>
              <div style={{ fontSize: 15, color: "var(--fg-2)", lineHeight: 1.7 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Testimonials ────────────────────────────────────────────────────────── */

function Testimonials() {
  const quotes = [
    {
      text: "We replaced three different apps with Quinta. Orders are faster, the kitchen is calmer, and guests actually enjoy the experience.",
      author: "Sara M.",
      role: "Owner, Café Morena",
    },
    {
      text: "Setup was shockingly fast. We were taking QR orders on our first lunch service the same day we signed up.",
      author: "David K.",
      role: "GM, The Olive Branch",
    },
    {
      text: "The analytics alone paid for the subscription in the first month. We axed two slow items and added three winners.",
      author: "Priya N.",
      role: "Operations, Spice Route Group",
    },
  ];

  return (
    <section style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(72px, 10vw, 120px) 24px" }}>
      <SectionLabel>What operators say</SectionLabel>
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(28px, 4vw, 52px)",
          fontWeight: 600,
          letterSpacing: "-0.028em",
          lineHeight: 1.12,
          maxWidth: 520,
          marginBottom: 64,
        }}
      >
        Trusted by restaurants that take hospitality seriously.
      </h2>

      <div
        className="landing-testimonials-grid"
        style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}
      >
        {quotes.map((q) => (
          <div
            key={q.author}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-xl)",
              padding: "32px 28px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 28,
            }}
          >
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.75,
                color: "var(--fg)",
                fontStyle: "italic",
                fontFamily: "var(--font-serif)",
                margin: 0,
              }}
            >
              &ldquo;{q.text}&rdquo;
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "var(--bg-3)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--fg-2)",
                  flexShrink: 0,
                }}
              >
                {q.author[0]}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--fg)", letterSpacing: "-0.01em" }}>
                  {q.author}
                </div>
                <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>{q.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Pricing ─────────────────────────────────────────────────────────────── */

function Pricing() {
  const plans = [
    {
      name: "Starter",
      price: "Free",
      period: "",
      sub: "forever",
      desc: "Perfect for a single café testing digital ordering.",
      features: [
        "1 restaurant location",
        "Up to 10 tables",
        "Unlimited menu items",
        "QR code generation",
        "Basic order management",
        "7-day analytics history",
      ],
      cta: "Start free",
      accent: false,
    },
    {
      name: "Growth",
      price: "$49",
      period: "/ mo",
      sub: "billed monthly",
      desc: "For growing restaurants that need the full platform.",
      features: [
        "1 restaurant location",
        "Unlimited tables",
        "Full analytics dashboard",
        "Staff accounts",
        "Promo codes & offers",
        "WhatsApp notifications",
        "Priority support",
      ],
      cta: "Start 14-day trial",
      accent: true,
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "",
      sub: "contact us",
      desc: "Multi-location groups and franchise operators.",
      features: [
        "Multiple locations",
        "Dedicated account manager",
        "Custom integrations",
        "SLA guarantees",
        "White-label menus",
        "On-site onboarding",
      ],
      cta: "Talk to sales",
      accent: false,
    },
  ];

  return (
    <section
      id="pricing"
      style={{ background: "var(--surface)", borderTop: "1px solid var(--hairline)" }}
    >
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(72px, 10vw, 120px) 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 64 }}>
          <SectionLabel center>Pricing</SectionLabel>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(28px, 4vw, 52px)",
              fontWeight: 600,
              letterSpacing: "-0.028em",
              lineHeight: 1.12,
              marginBottom: 14,
            }}
          >
            Simple, honest pricing.
          </h2>
          <p style={{ fontSize: 16, color: "var(--fg-3)", maxWidth: 420, margin: "0 auto" }}>
            No setup fees. No per-order commissions. Cancel anytime.
          </p>
        </div>

        <div
          className="landing-pricing-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, alignItems: "start" }}
        >
          {plans.map((p) => (
            <div
              key={p.name}
              style={{
                background: p.accent ? "#1a1816" : "var(--bg)",
                border: p.accent ? "none" : "1px solid var(--hairline)",
                borderRadius: "var(--r-xl)",
                padding: "40px 32px",
                position: "relative",
                boxShadow: p.accent ? "var(--shadow-lg)" : "none",
              }}
            >
              {p.accent && (
                <div
                  style={{
                    position: "absolute",
                    top: -12,
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "var(--accent)",
                    color: "#fff",
                    fontSize: 10,
                    fontFamily: "var(--font-mono)",
                    fontWeight: 500,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    padding: "4px 14px",
                    borderRadius: "var(--r-pill)",
                    whiteSpace: "nowrap",
                  }}
                >
                  Most popular
                </div>
              )}

              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: p.accent ? "rgba(240,236,227,0.45)" : "var(--fg-4)",
                  marginBottom: 20,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {p.name}
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 4 }}>
                <span
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 52,
                    fontWeight: 600,
                    letterSpacing: "-0.03em",
                    color: p.accent ? "#f0ece3" : "var(--fg)",
                    lineHeight: 1,
                  }}
                >
                  {p.price}
                </span>
                {p.period && (
                  <span style={{ fontSize: 15, color: p.accent ? "rgba(240,236,227,0.45)" : "var(--fg-3)" }}>
                    {p.period}
                  </span>
                )}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: p.accent ? "rgba(240,236,227,0.35)" : "var(--fg-4)",
                  letterSpacing: "0.04em",
                  marginBottom: 20,
                }}
              >
                {p.sub}
              </div>

              <p
                style={{
                  fontSize: 14,
                  color: p.accent ? "rgba(240,236,227,0.6)" : "var(--fg-2)",
                  lineHeight: 1.65,
                  marginBottom: 32,
                }}
              >
                {p.desc}
              </p>

              <ul
                style={{
                  listStyle: "none",
                  padding: 0,
                  margin: "0 0 36px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 11,
                }}
              >
                {p.features.map((f) => (
                  <li
                    key={f}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 14,
                      color: p.accent ? "rgba(240,236,227,0.75)" : "var(--fg-2)",
                    }}
                  >
                    <span
                      style={{
                        width: 17,
                        height: 17,
                        borderRadius: "50%",
                        background: p.accent ? "rgba(240,236,227,0.1)" : "var(--accent-soft)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        color: p.accent ? "rgba(240,236,227,0.7)" : "var(--accent)",
                        flexShrink: 0,
                      }}
                    >
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={ROUTES.AUTH.LOGIN}
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "13px 24px",
                  borderRadius: "var(--r-pill)",
                  fontWeight: 600,
                  fontSize: 15,
                  textDecoration: "none",
                  letterSpacing: "-0.01em",
                  background: p.accent ? "var(--accent)" : "transparent",
                  color: p.accent ? "#fff" : "var(--fg)",
                  border: p.accent ? "none" : "1.5px solid var(--hairline-2)",
                }}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer CTA ──────────────────────────────────────────────────────────── */

function FooterCTA() {
  return (
    <section
      style={{ maxWidth: 1160, margin: "0 auto", padding: "clamp(72px, 10vw, 140px) 24px", textAlign: "center" }}
    >
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: "clamp(32px, 5.5vw, 72px)",
          fontWeight: 600,
          letterSpacing: "-0.035em",
          lineHeight: 1.08,
          maxWidth: 720,
          margin: "0 auto 20px",
        }}
      >
        Ready to transform your dining experience?
      </h2>
      <p style={{ fontSize: 17, color: "var(--fg-3)", marginBottom: 48 }}>
        Join 500+ restaurants already using Quinta. Free to start.
      </p>
      <Link
        href={ROUTES.AUTH.LOGIN}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "17px 44px",
          background: "var(--accent)",
          color: "#fff",
          borderRadius: "var(--r-pill)",
          fontWeight: 600,
          fontSize: 17,
          textDecoration: "none",
          boxShadow: "0 6px 28px oklch(0.58 0.16 32 / 0.38)",
          letterSpacing: "-0.01em",
        }}
      >
        Start free — no credit card required
      </Link>
    </section>
  );
}

/* ─── Footer ──────────────────────────────────────────────────────────────── */

function LandingFooter() {
  const MUTED = "rgba(240,236,227,0.45)";
  const DIM = "rgba(240,236,227,0.25)";

  return (
    <footer style={{ background: "#1a1816" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "72px 24px 44px" }}>
        <div
          className="landing-footer-grid"
          style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr 1fr 1fr", gap: 48, marginBottom: 64 }}
        >
          <div>
            <div style={{ marginBottom: 16 }}>
              <span style={{ fontFamily: "var(--font-instrument-serif)", fontSize: 24, color: "#f0ece3" }}>
                Quinta<span style={{ color: "var(--accent)" }}>.</span>
              </span>
            </div>
            <p style={{ fontSize: 14, color: MUTED, lineHeight: 1.7, maxWidth: 240 }}>
              The restaurant operating system built for the modern dining experience.
            </p>
          </div>

          {[
            {
              heading: "Product",
              links: [["Features", "#features"], ["How it works", "#how-it-works"], ["Pricing", "#pricing"]],
            },
            {
              heading: "Company",
              links: [["About", "#"], ["Blog", "#"], ["Careers", "#"]],
            },
            {
              heading: "Legal",
              links: [["Privacy", "#"], ["Terms", "#"], ["Security", "#"]],
            },
          ].map((col) => (
            <div key={col.heading}>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: DIM,
                  textTransform: "uppercase",
                  letterSpacing: "0.1em",
                  marginBottom: 20,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {col.heading}
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 13 }}>
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} style={{ fontSize: 14, color: MUTED, textDecoration: "none", letterSpacing: "-0.01em" }}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          style={{
            borderTop: "1px solid rgba(240,236,227,0.08)",
            paddingTop: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <span style={{ fontSize: 13, color: DIM }}>© 2026 Quinta. All rights reserved.</span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "rgba(240,236,227,0.15)", letterSpacing: "0.04em" }}>
            v1.0
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ─── Shared primitives ───────────────────────────────────────────────────── */

function Wordmark({ size = 20 }: { size?: number }) {
  return (
    <span style={{ fontFamily: "var(--font-instrument-serif)", fontSize: size, letterSpacing: "-0.01em", lineHeight: 1 }}>
      Quinta<span style={{ color: "var(--accent)" }}>.</span>
    </span>
  );
}

function SectionLabel({ children, center }: { children: React.ReactNode; center?: boolean }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        color: "var(--fg-3)",
        textTransform: "uppercase",
        letterSpacing: "0.1em",
        marginBottom: 18,
        textAlign: center ? "center" : undefined,
      }}
    >
      {children}
    </div>
  );
}
