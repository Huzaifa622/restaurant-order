"use client";

import { useState, useEffect } from "react";

/* ── Types ─────────────────────────────────────────────────────────────── */
type Tab = "orders" | "menu" | "analytics" | "tables";

const TABS: { id: Tab; label: string }[] = [
  { id: "orders",    label: "Live Orders" },
  { id: "menu",      label: "Menu" },
  { id: "analytics", label: "Analytics" },
  { id: "tables",    label: "Tables" },
];

const AUTO_MS = 4400;

/* ── Sidebar icons ──────────────────────────────────────────────────────── */
function IcoOrders() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <rect x="2" y="2" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M4.5 5h6M4.5 7.5h6M4.5 10h3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}
function IcoMenu() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <path d="M7.5 2.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z" stroke="currentColor" strokeWidth="1.3"/>
      <path d="M7.5 5v5M5 7.5h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}
function IcoAnalytics() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <rect x="1.5" y="9.5" width="3" height="4" rx=".7" fill="currentColor" opacity=".5"/>
      <rect x="6" y="6.5" width="3" height="7" rx=".7" fill="currentColor" opacity=".75"/>
      <rect x="10.5" y="2.5" width="3" height="11" rx=".7" fill="currentColor"/>
    </svg>
  );
}
function IcoTables() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <rect x="1.5" y="1.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3"/>
      <rect x="8.5" y="1.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3"/>
      <rect x="1.5" y="8.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3"/>
      <rect x="8.5" y="8.5" width="5" height="5" rx="1.4" stroke="currentColor" strokeWidth="1.3"/>
    </svg>
  );
}
function IcoLock() {
  return (
    <svg width="9" height="11" viewBox="0 0 9 11" fill="none" aria-hidden>
      <rect x="1" y="4.5" width="7" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.1"/>
      <path d="M2.5 4.5V3a2 2 0 0 1 4 0v1.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
    </svg>
  );
}
function IcoUp() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path d="M5 8V3M2 5.5l3-3 3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IcoDown() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path d="M5 2v5M2 4.5l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ── Orders panel ───────────────────────────────────────────────────────── */
const ORDERS_DATA = [
  { id: "4525", table: "08", desc: "Beef Tagliata × 1, Barolo × 2",    total: "£36", status: "pending",   isNew: true  },
  { id: "4524", table: "06", desc: "Margherita × 2, Garlic Bread",      total: "£27", status: "pending",   isNew: false },
  { id: "4523", table: "03", desc: "Caesar Salad, Still Water × 2",     total: "£11", status: "preparing", isNew: false },
  { id: "4522", table: "11", desc: "House Red × 3",                     total: "£21", status: "ready",     isNew: false },
  { id: "4521", table: "01", desc: "Pasta Carbonara × 2",               total: "£26", status: "delivered", isNew: false },
];

function OrdersPanel() {
  return (
    <div className="dp-pane">
      <div className="dp-pane-hd">
        <div className="dp-title-row">
          <span className="dp-pane-title">Live Orders</span>
          <span className="dp-live-badge">
            <span className="dp-live-dot" />
            LIVE
          </span>
        </div>
        <span className="dp-chip dp-chip-warn">3 pending</span>
      </div>

      <div className="dp-order-list">
        {ORDERS_DATA.map((o, i) => (
          <div
            key={o.id}
            className={`dp-order-row${o.isNew ? " dp-order-new" : ""}`}
            style={{ animationDelay: `${i * 55}ms` }}
          >
            <div className="dp-order-meta">
              <span className="dp-order-num">#{o.id}</span>
              <span className="dp-order-tbl">TABLE {o.table}</span>
            </div>
            <span className="dp-order-desc">{o.desc}</span>
            <span className="dp-order-total">{o.total}</span>
            <span className={`dp-status dp-status-${o.status}`}>{o.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Menu panel ─────────────────────────────────────────────────────────── */
const MENU_INITIAL = [
  { name: "Margherita",      desc: "Tomato, mozzarella, basil",       price: "£12", available: true,  ci: 0 },
  { name: "Grilled Salmon",  desc: "Lemon butter, asparagus",          price: "£18", available: true,  ci: 1 },
  { name: "Pasta Carbonara", desc: "Guanciale, egg, pecorino",         price: "£14", available: false, ci: 2 },
  { name: "Beef Tagliata",   desc: "Rocket, parmesan, balsamic",       price: "£22", available: true,  ci: 3 },
  { name: "Tiramisu",        desc: "Espresso, mascarpone, ladyfingers",price: "£7",  available: true,  ci: 4 },
];

const THUMB_FROM = ["#e8c89a", "#b8d4a8", "#c4a0c0", "#a0b8d4", "#d4c4a0"];
const THUMB_TO   = ["#c9906a", "#7aaa5c", "#8a5880", "#5880aa", "#aa9058"];

function MenuPanel() {
  const [cat, setCat] = useState("Mains");
  const [items, setItems] = useState(MENU_INITIAL);
  const cats = ["Starters", "Mains", "Desserts", "Drinks"];

  const toggle = (name: string) =>
    setItems((prev) =>
      prev.map((it) => (it.name === name ? { ...it, available: !it.available } : it))
    );

  return (
    <div className="dp-pane dp-menu-pane">
      {/* Category rail */}
      <div className="dp-cats">
        <div className="dp-cats-label">CATEGORIES</div>
        {cats.map((c) => (
          <button
            key={c}
            className={`dp-cat${cat === c ? " dp-cat-active" : ""}`}
            onClick={() => setCat(c)}
          >
            {c}
            {c === "Mains" && <span className="dp-cat-count">5</span>}
          </button>
        ))}
      </div>

      {/* Item list */}
      <div className="dp-items">
        <div className="dp-pane-hd">
          <span className="dp-pane-title">{cat}</span>
          <button className="dp-add-btn">+ Add item</button>
        </div>
        {items.map((it, i) => (
          <div key={it.name} className="dp-item-row" style={{ animationDelay: `${i * 50}ms` }}>
            <div
              className="dp-item-thumb"
              style={{ background: `linear-gradient(135deg, ${THUMB_FROM[it.ci]}, ${THUMB_TO[it.ci]})` }}
            />
            <div className="dp-item-info">
              <div className="dp-item-name">{it.name}</div>
              <div className="dp-item-desc">{it.desc}</div>
            </div>
            <span className="dp-item-price">{it.price}</span>
            <button
              className={`dp-toggle${it.available ? " dp-toggle-on" : ""}`}
              onClick={() => toggle(it.name)}
              title={it.available ? "Mark sold out" : "Mark available"}
            >
              <span className="dp-toggle-knob" />
            </button>
          </div>
        ))}
        <p className="dp-hint">Toggle to mark items as sold out</p>
      </div>
    </div>
  );
}

/* ── Analytics panel ────────────────────────────────────────────────────── */
const BARS = [38, 52, 44, 68, 58, 82, 100, 76, 90, 62, 84, 70, 88, 96];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

const STATS = [
  { label: "Revenue",     value: "£2,847", trend: "+18%", up: true  },
  { label: "Orders",      value: "142",    trend: "+12%", up: true  },
  { label: "Avg ticket",  value: "£20.05", trend: "+5%",  up: true  },
  { label: "Repeat rate", value: "38%",    trend: "-3%",  up: false },
];

function AnalyticsPanel() {
  return (
    <div className="dp-pane dp-analytics-pane">
      <div className="dp-pane-hd">
        <span className="dp-pane-title">Analytics</span>
        <span className="dp-period">Last 14 days</span>
      </div>

      <div className="dp-stats">
        {STATS.map((s, i) => (
          <div key={s.label} className="dp-stat" style={{ animationDelay: `${i * 55}ms` }}>
            <div className="dp-stat-label">{s.label}</div>
            <div className="dp-stat-value">{s.value}</div>
            <div className={`dp-stat-trend${s.up ? "" : " dp-trend-dn"}`}>
              {s.up ? <IcoUp /> : <IcoDown />}
              {s.trend}
            </div>
          </div>
        ))}
      </div>

      <div className="dp-chart-wrap">
        <div className="dp-chart">
          {BARS.map((h, i) => (
            <div
              key={i}
              className={`dp-bar${i === 6 || i === 12 || i === 13 ? " dp-bar-hi" : ""}`}
              style={{ "--h": `${h}%`, animationDelay: `${i * 28}ms` } as React.CSSProperties}
            />
          ))}
        </div>
        <div className="dp-chart-days">
          {DAYS.map((d, i) => <span key={i}>{d}</span>)}
        </div>
      </div>

      <div className="dp-insight">
        <span className="dp-insight-tag">✦ AI INSIGHT</span>
        <p className="dp-insight-text">
          Margherita is trending up 32% this week — consider featuring it as a
          daily special to capitalise on demand.
        </p>
      </div>
    </div>
  );
}

/* ── Tables panel ───────────────────────────────────────────────────────── */
const INIT_TABLES = [
  { num: "01", area: "Inside",  status: "free"     },
  { num: "02", area: "Inside",  status: "occupied" },
  { num: "03", area: "Inside",  status: "occupied" },
  { num: "04", area: "Inside",  status: "free"     },
  { num: "05", area: "Outside", status: "occupied" },
  { num: "06", area: "Outside", status: "free"     },
  { num: "07", area: "Outside", status: "occupied" },
  { num: "08", area: "Bar",     status: "free"     },
  { num: "09", area: "Bar",     status: "occupied" },
  { num: "10", area: "Bar",     status: "free"     },
  { num: "11", area: "Inside",  status: "occupied" },
  { num: "12", area: "Inside",  status: "free"     },
];

function TablesPanel() {
  const [tables, setTables] = useState(INIT_TABLES);

  const toggle = (num: string) =>
    setTables((prev) =>
      prev.map((t) =>
        t.num === num
          ? { ...t, status: t.status === "free" ? "occupied" : "free" }
          : t
      )
    );

  const free     = tables.filter((t) => t.status === "free").length;
  const occupied = tables.filter((t) => t.status === "occupied").length;

  return (
    <div className="dp-pane">
      <div className="dp-pane-hd">
        <span className="dp-pane-title">Tables</span>
        <div className="dp-table-summary">
          <span className="dp-tbl-stat dp-tbl-free">{free} free</span>
          <span className="dp-tbl-stat dp-tbl-occ">{occupied} occupied</span>
        </div>
      </div>

      <div className="dp-table-grid">
        {tables.map((t, i) => (
          <button
            key={t.num}
            className={`dp-tbl-card dp-tbl-${t.status}`}
            onClick={() => toggle(t.num)}
            style={{ animationDelay: `${i * 38}ms` }}
          >
            <div className="dp-tbl-num">{t.num}</div>
            <div className="dp-tbl-area">{t.area}</div>
            <div className={`dp-tbl-dot dp-dot-${t.status}`} />
          </button>
        ))}
      </div>
      <p className="dp-hint">Click any table to toggle its status</p>
    </div>
  );
}

/* ── Main export ────────────────────────────────────────────────────────── */
const TAB_ICONS = [IcoOrders, IcoMenu, IcoAnalytics, IcoTables];

export function DemoSection() {
  const [tab,    setTab]    = useState<Tab>("orders");
  const [paused, setPaused] = useState(false);
  const [tick,   setTick]   = useState(0); // resets progress bar

  const goto = (next: Tab) => {
    setTab(next);
    setTick((n) => n + 1);
  };

  /* Auto-advance */
  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => {
      const idx = TABS.findIndex((t) => t.id === tab);
      goto(TABS[(idx + 1) % TABS.length].id);
    }, AUTO_MS);
    return () => clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, paused, tick]);

  return (
    <section className="demo-section">
      <div className="wrap">
        {/* Section header */}
        <div className="demo-hd" data-reveal>
          <span className="overline">PLATFORM DEMO</span>
          <h2 className="demo-h2">
            See Quinta<br /><em>in action.</em>
          </h2>
          <p className="demo-sub">
            Click any tab to explore — or watch it run itself.
          </p>
        </div>

        {/* Browser chrome + app */}
        <div
          className="demo-browser"
          data-reveal
          data-delay="80"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Chrome bar */}
          <div className="demo-chrome">
            <div className="demo-dots">
              <span className="demo-dot demo-dot-r" />
              <span className="demo-dot demo-dot-y" />
              <span className="demo-dot demo-dot-g" />
            </div>
            <div className="demo-url">
              <IcoLock />
              <span>app.quinta.com/admin/{tab}</span>
            </div>
            <div className="demo-chrome-right" />
          </div>

          {/* App shell */}
          <div className="demo-app">
            {/* Sidebar */}
            <div className="demo-sidebar">
              <div className="demo-brand">
                <span className="demo-brand-q">Q.</span>
                <span className="demo-brand-name">Quinta</span>
              </div>

              <nav className="demo-nav">
                {TABS.map((t, i) => {
                  const Icon = TAB_ICONS[i];
                  return (
                    <button
                      key={t.id}
                      className={`demo-nav-btn${tab === t.id ? " demo-nav-active" : ""}`}
                      onClick={() => goto(t.id)}
                    >
                      <Icon />
                      {t.label}
                    </button>
                  );
                })}
              </nav>

              {/* Restaurant chip at bottom of sidebar */}
              <div className="demo-restaurant">
                <div className="demo-rest-dot" />
                <div>
                  <div className="demo-rest-name">Bella Roma</div>
                  <div className="demo-rest-status">Open · Since 11:00</div>
                </div>
              </div>
            </div>

            {/* Content pane */}
            <div className="demo-content">
              {/* Auto-progress bar — re-mounts (and resets) on each tick */}
              <div
                key={tick}
                className={`demo-progress${paused ? " demo-progress-paused" : ""}`}
              />

              {/* Panel — re-mounts on tab change so animations replay */}
              <div key={tab} className="demo-panel-wrap">
                {tab === "orders"    && <OrdersPanel />}
                {tab === "menu"      && <MenuPanel />}
                {tab === "analytics" && <AnalyticsPanel />}
                {tab === "tables"    && <TablesPanel />}
              </div>
            </div>
          </div>
        </div>

        {/* Tab pill row below the browser (mobile-friendly alternative) */}
        <div className="demo-pill-row">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`demo-pill${tab === t.id ? " demo-pill-active" : ""}`}
              onClick={() => goto(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
