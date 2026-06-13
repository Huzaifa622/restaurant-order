"use client";

import { useState, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════════════════ */
const CATS = ["All", "Starters", "Mains", "Pizza", "Pasta", "Drinks"] as const;

// Unsplash food photos — w=160&h=160 for thumbnails, w=400&h=280 for hero
const IMG = (id: string, w = 160, h = 160) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=center&auto=format&q=80`;

const ALL_ITEMS = [
  { id: 0, name: "Burrata, peach, basil",  desc: "White peach, aged balsamic, Puglian burrata",    price: 14, kcal: 420, time:  8, cat: "Starters", popular: false,
    thumb: IMG("1572453800999-e8d2d1589b7c"), hero: IMG("1572453800999-e8d2d1589b7c", 400, 280) },
  { id: 1, name: "Arancini al ragù",       desc: "Fried risotto, slow-cooked beef, fontina",       price: 12, kcal: 580, time:  6, cat: "Starters", popular: true,
    thumb: IMG("1565557623262-b51c2513a641"), hero: IMG("1565557623262-b51c2513a641", 400, 280) },
  { id: 2, name: "Branzino al forno",      desc: "Lemon, fennel, salsa verde, capers",             price: 32, kcal: 620, time: 18, cat: "Mains",    popular: false,
    thumb: IMG("1519708227418-c8fd9a32b7a2"), hero: IMG("1519708227418-c8fd9a32b7a2", 400, 280) },
  { id: 3, name: "Ossobuco milanese",      desc: "Braised veal, gremolata, saffron risotto",       price: 38, kcal: 820, time: 22, cat: "Mains",    popular: true,
    thumb: IMG("1547592180-85f173990554"),    hero: IMG("1547592180-85f173990554",    400, 280) },
  { id: 4, name: "Margherita",             desc: "San Marzano, fior di latte, fresh basil",        price: 16, kcal: 740, time: 14, cat: "Pizza",    popular: false,
    thumb: IMG("1574071318508-1cdbab80d002"), hero: IMG("1574071318508-1cdbab80d002", 400, 280) },
  { id: 5, name: "Funghi & truffle",       desc: "Cremini, fontina, black truffle pecorino",       price: 19, kcal: 780, time: 14, cat: "Pizza",    popular: true,
    thumb: IMG("1565299624946-b28f40a0ae38"), hero: IMG("1565299624946-b28f40a0ae38", 400, 280) },
  { id: 6, name: "Cacio e pepe",           desc: "Tonnarelli, Pecorino Romano, black pepper",      price: 18, kcal: 680, time: 12, cat: "Pasta",    popular: false,
    thumb: IMG("1621996346565-e3dbc646d9a9"), hero: IMG("1621996346565-e3dbc646d9a9", 400, 280) },
  { id: 7, name: "Tagliatelle al ragù",    desc: "Fresh egg pasta, slow-cooked Bolognese",         price: 22, kcal: 760, time: 14, cat: "Pasta",    popular: true,
    thumb: IMG("1555949258-eb67b1ef0ceb"),    hero: IMG("1555949258-eb67b1ef0ceb",    400, 280) },
] as const;
type Item = typeof ALL_ITEMS[number];

const SIZES  = [{ label: '10"', sub: "Personal", add: 0 }, { label: '14"', sub: "For two · +$4", add: 4 }];
const EXTRAS = [{ n: "Extra black truffle", p: 3 }, { n: "Burrata center", p: 5 }, { n: "White anchovies", p: 2 }];

const NOTIFS = [
  { icon: "✓", color: "#4ade80", title: "Order Q-2151 ready",       sub: "Kitchen board · just now" },
  { icon: "🛎", color: "#fb923c", title: "New order at Table 7",    sub: "2 items · $34.00 · 1m ago"  },
  { icon: "📈", color: "#60a5fa", title: "Revenue up 18% tonight",  sub: "Analytics · 12m ago"         },
];

/* ═══════════════════════════════════════════════════════════════
   NOTIFICATION SHADE
   Slides down from top when user drags down from status bar.
═══════════════════════════════════════════════════════════════ */
function NotificationShade({
  progress, open, onClose,
}: { progress: number; open: boolean; onClose: () => void }) {
  // progress 0–1 during live drag; open=true snaps to fully visible
  const y = open ? 0 : `${(-1 + progress) * 100}%`;
  return (
    <>
      {/* scrim */}
      {(open || progress > 0) && (
        <div
          onClick={onClose}
          style={{
            position: "absolute", inset: 0, zIndex: 90,
            background: `rgba(0,0,0,${(open ? 0.45 : progress * 0.45)})`,
            transition: open ? "background .28s" : "none",
          }}
        />
      )}

      {/* panel */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 100,
        transform: `translateY(${y})`,
        transition: open || progress > 0 ? (open ? "transform .28s cubic-bezier(.4,0,.2,1)" : "none") : "transform .25s cubic-bezier(.4,0,.2,1)",
        background: "rgba(18,16,14,0.94)",
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
        paddingBottom: 20, overflow: "hidden",
      }}>
        {/* time block */}
        <div style={{ padding: "52px 24px 18px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 56, color: "#f0ece3", lineHeight: 1, letterSpacing: "-0.03em" }}>9:41</div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "rgba(240,236,227,0.45)", letterSpacing: "0.1em", marginTop: 4 }}>TUESDAY, JUNE 3</div>
        </div>

        {/* quick toggles */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, padding: "14px 20px" }}>
          {[
            { icon: "◎", label: "Wi-Fi",    on: true  },
            { icon: "◈", label: "BT",       on: true  },
            { icon: "◐", label: "DND",      on: false },
            { icon: "✦", label: "AI",       on: true  },
          ].map(t => (
            <div key={t.label} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: 5,
              padding: "10px 4px", borderRadius: 14,
              background: t.on ? "rgba(240,236,227,0.12)" : "rgba(240,236,227,0.05)",
              cursor: "pointer",
            }}>
              <span style={{ fontSize: 16, color: t.on ? "#f0ece3" : "rgba(240,236,227,0.35)" }}>{t.icon}</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: t.on ? "rgba(240,236,227,0.7)" : "rgba(240,236,227,0.25)", letterSpacing: "0.08em" }}>{t.label}</span>
            </div>
          ))}
        </div>

        {/* brightness bar */}
        <div style={{ padding: "2px 20px 12px" }}>
          <div style={{ height: 4, borderRadius: 99, background: "rgba(240,236,227,0.1)", overflow: "hidden" }}>
            <div style={{ width: "72%", height: "100%", background: "rgba(240,236,227,0.5)", borderRadius: 99 }} />
          </div>
        </div>

        {/* notifications */}
        <div style={{ padding: "4px 16px 4px", display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "rgba(240,236,227,0.3)", letterSpacing: "0.12em", padding: "0 4px 6px" }}>NOTIFICATIONS</div>
          {NOTIFS.map(n => (
            <div key={n.title} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "11px 14px",
              borderRadius: 14, background: "rgba(240,236,227,0.07)", cursor: "pointer",
            }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: n.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{n.icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, color: "#f0ece3", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{n.title}</div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, color: "rgba(240,236,227,0.4)", marginTop: 2 }}>{n.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* handle pill */}
        <div onClick={onClose} style={{ display: "flex", justifyContent: "center", paddingTop: 14, cursor: "pointer" }}>
          <div style={{ width: 36, height: 4, borderRadius: 99, background: "rgba(240,236,227,0.2)" }} />
        </div>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════
   STATUS BAR
═══════════════════════════════════════════════════════════════ */
function StatusBar() {
  return (
    <div className="status" style={{ flexShrink: 0 }}>
      <span>9:41</span>
      <span className="right">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M2 18v2M7 14v6M12 10v10M17 6v14M22 2v18"/>
        </svg>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M5 12.55a11 11 0 0 1 14 0M8.5 16a6 6 0 0 1 7 0M2 8.82a15 15 0 0 1 20 0"/>
          <circle cx="12" cy="20" r=".5" fill="currentColor"/>
        </svg>
        <svg width="19" height="13" viewBox="0 0 24 10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <rect x="1" y="1" width="18" height="8" rx="2"/>
          <path d="M23 4v2"/>
          <rect x="3" y="3" width="13" height="4" fill="currentColor" stroke="none"/>
        </svg>
      </span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   INTERACTIVE PHONE
═══════════════════════════════════════════════════════════════ */
export function InteractivePhone({
  defaultScreen = "menu",
  defaultItemId = 5,
}: {
  defaultScreen?: "menu" | "detail";
  defaultItemId?: number;
}) {
  /* app state */
  const [screen,       setScreen]       = useState<"menu"|"detail">(defaultScreen);
  const [activeCat,    setActiveCat]    = useState(0);
  const [item,         setItem]         = useState<Item>(ALL_ITEMS.find(i => i.id === defaultItemId) ?? ALL_ITEMS[5]);
  const [selectedSize, setSelectedSize] = useState(0);
  const [extras,       setExtras]       = useState<Set<number>>(new Set());
  const [qty,          setQty]          = useState(1);
  const [cart,         setCart]         = useState<{ name: string; unitPrice: number; qty: number }[]>([]);
  const [flashAdd,     setFlashAdd]     = useState(false);

  /* notification shade state */
  const [shadeOpen,    setShadeOpen]    = useState(false);
  const [shadeProg,    setShadeProg]    = useState(0);   // 0–1 live drag progress

  /* drag tracking (for shade only) */
  const dragRef = useRef({ active: false, startY: 0, startedInTop: false });
  const PHONE_HEIGHT = 800; // matches .phone css height

  const onPhonePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (shadeOpen) return;
    const rect  = e.currentTarget.getBoundingClientRect();
    const localY = e.clientY - rect.top;
    // only start shade drag when finger/mouse is in the top 60px (status bar area)
    if (localY > 60) return;
    dragRef.current = { active: true, startY: e.clientY, startedInTop: true };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [shadeOpen]);

  const onPhonePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || !d.startedInTop) return;
    const dy = e.clientY - d.startY;
    if (dy < 0) { setShadeProg(0); return; }
    // map drag distance to 0–1 progress (full open at ~50% of phone height)
    const prog = Math.min(1, dy / (PHONE_HEIGHT * 0.5));
    setShadeProg(prog);
  }, []);

  const onPhonePointerUp = useCallback(() => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    if (shadeProg > 0.35) {
      setShadeOpen(true);
    }
    setShadeProg(0);
  }, [shadeProg]);

  /* derived */
  const filtered = activeCat === 0 ? [...ALL_ITEMS] : ALL_ITEMS.filter(it => it.cat === CATS[activeCat]);

  const linePrice =
    item.price +
    SIZES[selectedSize].add +
    Array.from(extras).reduce((s, i) => s + EXTRAS[i].p, 0);

  const cartQty   = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);

  function openItem(it: Item) {
    setItem(it); setSelectedSize(0); setExtras(new Set()); setQty(1); setScreen("detail");
  }
  function toggleExtra(i: number) {
    setExtras(prev => { const n = new Set(prev); n.has(i) ? n.delete(i) : n.add(i); return n; });
  }
  function addToOrder() {
    setCart(prev => {
      const idx = prev.findIndex(c => c.name === item.name);
      if (idx >= 0) return prev.map((c, i) => i === idx ? { ...c, qty: c.qty + qty } : c);
      return [...prev, { name: item.name, unitPrice: linePrice, qty }];
    });
    setFlashAdd(true);
    setTimeout(() => setFlashAdd(false), 1200);
    setScreen("menu");
  }

  const screenBase: React.CSSProperties = {
    position: "absolute", inset: 0,
    display: "flex", flexDirection: "column",
    background: "var(--surface)",
    transition: "transform .32s cubic-bezier(.4,0,.2,1)",
  };

  return (
    <div
      className="phone"
      style={{ userSelect: "none", position: "relative" }}
      onPointerDown={onPhonePointerDown}
      onPointerMove={onPhonePointerMove}
      onPointerUp={onPhonePointerUp}
      onPointerLeave={onPhonePointerUp}
    >
      <div className="notch"/>
      <StatusBar/>

      {/* slide container — normal overflow scroll, no drag-scroll */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>

        {/* NOTIFICATION SHADE (overlays everything) */}
        <NotificationShade
          progress={shadeProg}
          open={shadeOpen}
          onClose={() => setShadeOpen(false)}
        />

        {/* ══ MENU SCREEN ══════════════════════════════════════════ */}
        <div style={{ ...screenBase, transform: screen === "menu" ? "translateX(0)" : "translateX(-105%)" }}>

          {/* header */}
          <div style={{ padding: "14px 22px 12px", borderBottom: "1px solid var(--hairline)", flexShrink: 0, background: "var(--surface)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", letterSpacing: "0.12em" }}>TABLE 14</div>
                <span style={{ fontFamily: "var(--font-serif)", fontSize: 19, letterSpacing: "-0.03em", lineHeight: 1 }}>
                  Quinta<span style={{ color: "var(--accent)" }}>.</span>
                </span>
              </div>
              <button style={{ background: "none", border: "none", cursor: "pointer", color: "var(--fg-3)", padding: 4 }}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>
                </svg>
              </button>
            </div>
          </div>

          {/* category tabs */}
          <div className="no-scrollbar" style={{ display: "flex", gap: 4, overflowX: "auto", padding: "10px 22px", borderBottom: "1px solid var(--hairline)", flexShrink: 0 }}>
            {CATS.map((c, i) => (
              <button
                key={c}
                onClick={() => setActiveCat(i)}
                style={{
                  padding: "6px 13px", borderRadius: 999, fontSize: 12.5,
                  border: "1px solid", whiteSpace: "nowrap", cursor: "pointer", flexShrink: 0,
                  background:  i === activeCat ? "var(--fg)" : "transparent",
                  color:       i === activeCat ? "var(--bg)" : "var(--fg-2)",
                  borderColor: i === activeCat ? "var(--fg)" : "var(--hairline)",
                  transition: "all .14s",
                }}
              >{c}</button>
            ))}
          </div>

          {/* item list — native scroll */}
          <div className="scroll no-scrollbar" style={{ flex: 1, padding: "14px 22px 96px" }}>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, marginBottom: 3 }}>
              {activeCat === 0 ? "Menu" : CATS[activeCat]}
            </div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", marginBottom: 14 }}>
              {filtered.length} ITEMS
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filtered.map(it => (
                <div
                  key={it.id}
                  onClick={() => openItem(it)}
                  style={{ display: "flex", gap: 13, alignItems: "flex-start", cursor: "pointer" }}
                >
                  <div style={{ flex: 1, paddingTop: 2 }}>
                    <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 500 }}>{it.name}</h3>
                    <p style={{ margin: "3px 0 7px", fontSize: 12.5, color: "var(--fg-3)", lineHeight: 1.45 }}>{it.desc}</p>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>${it.price}</div>
                  </div>
                  <div style={{ flexShrink: 0, width: 78, height: 78, borderRadius: "var(--r-md)", overflow: "hidden", position: "relative", background: "var(--bg-3)" }}>
                    <img src={it.thumb} alt={it.name} width={78} height={78} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} loading="lazy" />
                    {it.popular && (
                      <span style={{ position: "absolute", bottom: 4, right: 4, background: "rgba(255,255,255,0.92)", color: "var(--accent)", borderRadius: 999, padding: "1px 5px", fontSize: 8.5, fontWeight: 700 }}>★</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* cart pill */}
          {cartQty > 0 && (
            <div style={{ position: "absolute", left: 14, right: 14, bottom: 20, zIndex: 40 }}>
              <button style={{
                width: "100%", border: "none", borderRadius: "var(--r-lg)",
                padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center",
                cursor: "pointer", fontSize: 13.5, fontWeight: 500,
                background: flashAdd ? "var(--ok)" : "var(--fg)",
                color: "var(--bg)", transition: "background .3s",
              }}>
                <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <span style={{ background: "var(--accent)", color: "#fff", borderRadius: 6, fontSize: 11.5, padding: "2px 7px", fontWeight: 600 }}>{cartQty}</span>
                  Review order
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>${cartTotal.toFixed(2)}</span>
              </button>
            </div>
          )}
        </div>

        {/* ══ DETAIL SCREEN ════════════════════════════════════════ */}
        <div style={{ ...screenBase, transform: screen === "detail" ? "translateX(0)" : "translateX(105%)" }}>

          {/* image hero */}
          <div style={{ height: 210, flexShrink: 0, background: "var(--bg-3)", position: "relative", overflow: "hidden" }}>
            <img
              src={item.hero}
              alt={item.name}
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
            {/* back button — always white bg + dark icon so it reads on any image */}
            <button
              onClick={() => setScreen("menu")}
              style={{
                position: "absolute", top: 12, left: 14, padding: 7,
                borderRadius: 999, background: "rgba(255,255,255,0.92)",
                border: "none", cursor: "pointer", display: "flex", zIndex: 2,
                boxShadow: "0 1px 4px rgba(0,0,0,0.18)",
              }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#1a1816" strokeWidth="2" strokeLinecap="round">
                <path d="M19 12H5M11 5l-7 7 7 7"/>
              </svg>
            </button>
            {item.popular && (
              <span style={{ position: "absolute", bottom: 14, left: 14, background: "rgba(255,255,255,0.95)", color: "var(--accent)", borderRadius: 999, padding: "4px 9px", fontSize: 10.5, fontWeight: 500 }}>Popular</span>
            )}
          </div>

          {/* scroll body — native scroll */}
          <div className="scroll no-scrollbar" style={{ flex: 1, padding: "18px 22px 118px" }}>
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 26, lineHeight: 1, margin: "0 0 5px" }}>{item.name}</h1>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>
              ${item.price} · {item.kcal} KCAL · {item.time} MIN
            </div>
            <p style={{ fontSize: 13.5, color: "var(--fg-2)", lineHeight: 1.55, marginTop: 12 }}>{item.desc}.</p>

            <section style={{ marginTop: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 9 }}>
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>Size</span>
                <span style={{ fontSize: 11.5, color: "var(--fg-3)" }}>Required</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                {SIZES.map((s, i) => (
                  <button
                    key={s.label}
                    onClick={() => setSelectedSize(i)}
                    style={{
                      padding: 11, borderRadius: "var(--r-md)", cursor: "pointer",
                      textAlign: "left", display: "flex", flexDirection: "column", gap: 2,
                      border: `1px solid ${i === selectedSize ? "var(--fg)" : "var(--hairline-2)"}`,
                      background: i === selectedSize ? "var(--bg-2)" : "var(--surface)",
                      transition: "all .14s",
                    }}
                  >
                    <span style={{ fontSize: 14.5, fontWeight: 500 }}>{s.label}</span>
                    <span style={{ fontSize: 10.5, color: "var(--fg-3)" }}>{s.sub}</span>
                  </button>
                ))}
              </div>
            </section>

            <section style={{ marginTop: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 9 }}>
                <span style={{ fontSize: 13.5, fontWeight: 500 }}>Extras</span>
                <span style={{ fontSize: 11.5, color: "var(--fg-3)" }}>Optional</span>
              </div>
              <div style={{ border: "1px solid var(--hairline)", borderRadius: "var(--r-md)", overflow: "hidden" }}>
                {EXTRAS.map((ex, i) => (
                  <div
                    key={ex.n}
                    onClick={() => toggleExtra(i)}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "11px 13px", cursor: "pointer",
                      borderTop: i > 0 ? "1px solid var(--hairline)" : "none",
                      background: extras.has(i) ? "var(--bg-2)" : "transparent",
                      transition: "background .14s",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 11 }}>
                      <span style={{
                        width: 17, height: 17, borderRadius: 3, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        border: `1.5px solid ${extras.has(i) ? "var(--fg)" : "var(--hairline-2)"}`,
                        background: extras.has(i) ? "var(--fg)" : "transparent",
                        color: "var(--bg)", transition: "all .14s",
                      }}>
                        {extras.has(i) && (
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                            <path d="M20 6L9 17l-5-5"/>
                          </svg>
                        )}
                      </span>
                      <span style={{ fontSize: 13.5 }}>{ex.n}</span>
                    </span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--fg-2)" }}>+${ex.p}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* sticky add bar */}
          <div style={{ position: "absolute", left: 14, right: 14, bottom: 20, zIndex: 40, display: "flex", gap: 9 }}>
            <div style={{ display: "flex", alignItems: "center", background: "var(--surface)", border: "1px solid var(--hairline-2)", borderRadius: "var(--r-lg)" }}>
              <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ background: "transparent", border: "none", padding: "11px 13px", cursor: "pointer", fontSize: 17, lineHeight: 1, color: "var(--fg)" }}>−</button>
              <span style={{ fontFamily: "var(--font-mono)", minWidth: 22, textAlign: "center", fontSize: 13.5 }}>{qty}</span>
              <button onClick={() => setQty(q => q + 1)} style={{ background: "transparent", border: "none", padding: "11px 13px", cursor: "pointer", fontSize: 17, lineHeight: 1, color: "var(--fg)" }}>+</button>
            </div>
            <button
              onClick={addToOrder}
              style={{
                flex: 1, padding: "13px 16px", background: "var(--accent)", color: "#fff",
                border: "none", borderRadius: "var(--r-lg)", fontSize: 13.5, fontWeight: 500,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between",
              }}
            >
              Add to order
              <span style={{ fontFamily: "var(--font-mono)", fontSize: 12.5 }}>${(linePrice * qty).toFixed(2)}</span>
            </button>
          </div>
        </div>

      </div>
      <div className="home-indicator"/>
    </div>
  );
}
