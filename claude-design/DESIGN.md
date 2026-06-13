# Quinta — Restaurant QR Ordering Design

> Premium-minimal multi-tenant SaaS for restaurant QR ordering.
> **Mesa** is the platform (the product being sold). **Quinta** is the fictional showcase restaurant — a modern Mediterranean bistro used throughout the product mock and the marketing site.

---

## 0. Project Structure

```
restaurant-qr/
├── index.html              # Product — all 10 surfaces on a pan/zoom design canvas
├── Landing.html            # Marketing — the Mesa SaaS landing page
├── DESIGN.md               # This file — the design system spec
│
├── src/
│   ├── tokens.css          # Single source of truth: colors, type, radii,
│   │                       #   shadows, components, landing-page helpers
│   ├── shared.jsx          # Icon set, StatusBar, Quinta Wordmark, QRBlock
│   ├── customer.jsx        # 5 mobile screens + MENU demo data
│   ├── admin-1.jsx         # AdminSidebar/Topbar, Onboarding, Menu mgmt, Tables & QR
│   ├── admin-2.jsx         # Kitchen (kanban), Analytics, Sparkline
│   ├── app.jsx             # index.html app — canvas assembly + product Tweaks
│   ├── landing-1.jsx       # Landing: nav, hero, trust, stats, product, features
│   └── landing-2.jsx       # Landing: kitchen, how-it-works, AI, enterprise,
│                           #   pricing, testimonial, CTA, footer + landing Tweaks
│
└── lib/                    # Starter components (do not hand-edit)
    ├── design-canvas.jsx   # Pan/zoom artboard canvas (index.html)
    ├── browser-window.jsx  # Browser chrome (reference)
    └── tweaks-panel.jsx    # Tweaks host protocol + form controls
```

**How the two pages share code:** both load `tokens.css` + `shared.jsx`. `Landing.html` additionally pulls in `customer.jsx` so the marketing hero can embed the *real* `ScreenMenu` / `ScreenItem` components live (not screenshots). All visual language flows from `tokens.css` — change a token there and both the product and the landing page update together.

**Build model:** no bundler. Plain `<script type="text/babel">` tags transpile in-browser via Babel standalone (pinned + SRI-hashed in each HTML head). Each file exports its components to `window` via `Object.assign` at the bottom so later scripts can use them.

---

## 1. Design Principles

1. **Mostly mono, one accent.** The palette is warm cream and near-black ink. A single accent carries every CTA, status highlight, and brand moment. No gradients, no decorative color.
2. **Big serif moments, calm UI sans.** Display headlines lean on **Instrument Serif** (with italic for emotion). Everything functional is **Geist**. Timestamps, codes, and prices use **JetBrains Mono** — small, technical, distinct.
3. **Mobile-first web.** Customers scan and open in a browser — no app. The customer flow is designed at 390×800. Admin is responsive but optimized for desktop service.
4. **Earn every element.** No filler illustrations. Imagery is real food photography (striped placeholders in the mock); icons are 1.6 px stroke line icons, never decorative.
5. **Kitchen-friendly density.** The live orders view is the highest-stakes surface — large type, hot status colors, OVERDUE highlight, single-tap action per ticket.

---

## 2. Typography

| Role      | Family               | Notes                                                 |
| --------- | -------------------- | ----------------------------------------------------- |
| Display   | **Instrument Serif** | Regular + italic. Headlines, brand moments, big numbers. Tight tracking (-0.02 to -0.03em). |
| UI / body | **Geist**            | 300–700. Default body 14–15 px. Tight tracking (-0.005em). |
| Mono      | **JetBrains Mono**   | 400/500. Codes, table numbers, prices, timestamps, eyebrow labels (uppercase + 0.12em tracking). |

**Scale (Geist unless noted):**

- 64 / 1.0 — Hero (serif)
- 44 / 1.0 — Page hero (serif)
- 32 / 1.05 — Page title (serif)
- 22 / 1.1 — Section / card title (serif)
- 16 / 1.4 — Item name
- 14 / 1.5 — Body
- 13 / 1.45 — Secondary
- 12 / 1.4 — Labels, metadata
- 11 / 1.4 — Eyebrows (mono, uppercase, 0.12em tracking)
- 10–11 — Captions (mono)

---

## 3. Color System

### Base (constant across palettes)

| Token         | Value      | Use                          |
| ------------- | ---------- | ---------------------------- |
| `--bg`        | `#F6F3EC`  | Page background — warm cream |
| `--bg-2`      | `#EFEBE2`  | Subtle fills, hover states   |
| `--bg-3`      | `#E6E1D4`  | Stronger fills, image tints  |
| `--surface`   | `#FBF9F4`  | Cards, panels, inputs        |
| `--fg`        | `#1A1816`  | Primary ink                  |
| `--fg-2`      | `#44403A`  | Secondary text               |
| `--fg-3`      | `#7A766D`  | Tertiary / hint              |
| `--fg-4`      | `#A8A397`  | Disabled / dividers          |
| `--hairline`  | `rgba(26,24,22,0.09)` | Borders, separators |
| `--ok`        | `oklch(0.55 0.10 150)` | Success / "ready"      |
| `--warn`      | `oklch(0.70 0.13 75)`  | Reserved / pending     |
| `--danger`    | `oklch(0.55 0.18 25)`  | Errors                 |

Only **one** color above the neutrals — the **accent** — changes between palettes. Pick one.

---

## 4. Four Suggested Palettes

All four pair with the same warm-cream + near-black neutrals above. Switch accents in the Tweaks panel to preview live across every screen.

### Palette A — **Terracotta** _(default · food-forward, warm, Mediterranean)_

| Swatch | Token | Hex | Use |
|---|---|---|---|
| 🟧 | `--accent` | `#D95D39` | CTAs, brand dot, live status, urgent highlights |
| ⬛ | Ink | `#1A1816` | All text and primary buttons |
| 🟫 | Sand | `#E6E1D4` | Image tints, neutral fills |
| 🟪 | Cream | `#F6F3EC` | Background |

> Reads as appetizing without being sweet. The default — recommended for any food brand leaning warm/rustic/Italian/Mediterranean.

---

### Palette B — **Ink Blue** _(clean, professional, POS-trustworthy)_

| Swatch | Token | Hex | Use |
|---|---|---|---|
| 🟦 | `--accent` | `#2D6CA2` | CTAs, brand dot, live status |
| ⬛ | Ink | `#1A1816` | Text + primary buttons |
| 🟫 | Sand | `#E6E1D4` | Image tints |
| 🟪 | Cream | `#F6F3EC` | Background |

> Cooler, more utilitarian. Reads "software" more than "restaurant" — good for chains, hotel restaurants, or brands that want to feel like infrastructure.

---

### Palette C — **Olive** _(herbal, earthy, farm-to-table)_

| Swatch | Token | Hex | Use |
|---|---|---|---|
| 🟩 | `--accent` | `#5E7C4A` | CTAs, brand dot, live status |
| ⬛ | Ink | `#1A1816` | Text + primary buttons |
| 🟫 | Sand | `#E6E1D4` | Image tints |
| 🟪 | Cream | `#F6F3EC` | Background |

> Vegetal, calm, slow-food. Pairs well with cafés, vegetarian-leaning menus, and produce-driven concepts.

---

### Palette D — **Burgundy** _(currently active · serious, vinous, evening)_

| Swatch | Token | Hex | Use |
|---|---|---|---|
| 🟥 | `--accent` | `#8B3A3A` | CTAs, brand dot, live status |
| ⬛ | Ink | `#1A1816` | Text + primary buttons |
| 🟫 | Sand | `#E6E1D4` | Image tints |
| 🟪 | Cream | `#F6F3EC` | Background |

> Wine-bar formal. Reads "dinner only," restrained, mature. Best for steakhouses, wine bars, and higher price points.

---

### Picking a palette

| If the restaurant is…       | Use        |
| --------------------------- | ---------- |
| Casual, warm, Italian / Med | Terracotta |
| Chain / multi-location / POS-led | Ink Blue |
| Vegetarian, farm-to-table, café | Olive |
| Wine bar, steakhouse, evening-only | Burgundy |

All four hold contrast against `#F6F3EC` (AA on 14+ px body, AAA on display). The accent never carries body copy — it's only used for emphasis, CTA fills, and 1-px outlines.

---

## 5. Layout & Spacing

- **Radii:** 6 sm · 10 md · 14 lg · 22 xl · 999 pill
- **Spacing rhythm:** 4 · 6 · 8 · 10 · 12 · 14 · 16 · 20 · 24 · 28 · 32 · 56 · 64
- **Hairlines:** `rgba(26,24,22,0.09)` for separators; `0.16` for borders.
- **Shadows:** kept extremely soft — `0 1px 3px rgba(0,0,0,0.06)` baseline, `0 8px 24px` on lifted cards. Never colored.
- **Hit targets:** ≥44 px on mobile, ≥36 px on desktop dense tables.

---

## 6. Components

| Component        | Pattern |
| ---------------- | ------- |
| Primary button   | Ink fill (`--fg`) on cream — used once per screen |
| Accent button    | Accent fill — used for the **single** decisive action (Add to order, Send to kitchen, Continue) |
| Ghost button     | Transparent until hover (bg-2 fill) |
| Input            | 1 px hairline border, focus ring `0 0 0 3px rgba(ink,0.08)` + ink border |
| Badge            | Pill, 11 px, with optional dot. Variants: neutral, accent, ok, warn |
| Card             | Surface fill, hairline border, shadow-sm |
| QR card          | Bg fill (`--bg`) with surface-on-surface QR, mono URL caption |

---

## 7. Surfaces (8 total)

### Customer (mobile · 390×800)
1. **Scan landing** — table greeting, serif hero, single CTA, soft metadata row.
2. **Menu browse** — pill category bar, scrollable item rows with thumbnail tints, sticky cart CTA.
3. **Item detail** — image hero, variants (segmented), extras (checked-row group), notes, sticky qty + add bar.
4. **Cart** — line items with mods, qty steppers, kitchen notes, pay now / pay at table split, totals card.
5. **Order status** — serif "We've got it." moment, vertical timeline with active pulse, server-call button.

### Admin (desktop · 1280–1440 wide)
6. **Onboarding** — split layout: dark left rail with 4-step progress + serif quote, white right panel with form. Includes "AI menu import" shortcut as a dashed-border affordance.
7. **Menu management** — 3-column: categories · item table · live editor (image, name, price, variants, extras).
8. **Tables & QR** — floor grid (4-up) with per-table status, seats, active-order summary; right panel for selected table's QR code + print/export.
9. **Kitchen / Live orders** — 4-column kanban (Pending · Preparing · Ready · Delivered), OVERDUE accent outline, per-card action (Start → Mark ready → Delivered).
10. **Analytics** — KPI cards with sparklines, peak-hour bar comparison, top-sellers table with mini-trends, watch list, AI insights card on ink background.

> Onboarding, menu, tables, kitchen, analytics — plus the 5 customer screens — comes to **10 unique surfaces** spread across **8 sections** in the canvas.

---

## 7b. Marketing Site — `Landing.html`

The platform's own landing page, sold under the brand **Mesa** ("the table-side operating system for restaurants"). Same design system, scaled up for marketing impact: bigger serif, more air, one accent doing all the work. It reuses the real product components — the hero and product showcase embed live `ScreenMenu` / `ScreenItem` phones rather than static images.

**Brand:** `mesa` wordmark — lowercase Geist with a rounded accent-filled tile carrying a serif lowercase "m". Distinct from the Quinta restaurant wordmark.

**Section order (top → bottom):**

| # | Section | Treatment |
| --- | --- | --- |
| 1 | **Nav** | Sticky, translucent blur, hairline base. Logo · links · Sign in · "Book a demo" (ink). |
| 2 | **Hero** | Split. Left: pill badge, clamp(48–82px) serif headline with accent italic, 19px subhead, two CTAs, 3 inline metrics. Right: live phone (scaled `ScreenMenu`) + 3 floating cards (order placed / kitchen ticket / revenue) on a soft accent glow, gentle float animation. Dot-grid background, radially masked. |
| 3 | **Trust** | Infinite logo marquee on `--surface`, edge-masked. "Powering 1,200+ restaurants." |
| 4 | **Stats band** | Dark (`--fg`). Four big serif numbers with left hairline rules. |
| 5 | **Product showcase** | Eyebrow + section title, then one large split card embedding a live `ScreenItem` on a dot-grid panel. |
| 6 | **Feature grid** | 3×2 cards, icon tile + title + copy, hover-lift. |
| 7 | **Kitchen showcase** | Split: copy + a working mini 3-column kanban (Pending / Preparing / Ready) with an overdue ticket. On `--bg-2`. |
| 8 | **How it works** | 3 numbered steps with accent numerals + hairline rule. |
| 9 | **Mesa Intelligence** | Dark AI band — 3 cards (menu import, photo enhance, sales insights). |
| 10 | **Enterprise** | Multi-tenant split: feature checklist + a 4-venue console visual. |
| 11 | **Pricing** | 3 tiers (Starter $0 / Pro $89 / Enterprise Custom). Pro popped: ink fill, scaled up, "MOST POPULAR" accent badge. |
| 12 | **Testimonial** | Centered large serif pull-quote with accent italic + attributed avatar. |
| 13 | **Final CTA** | Full-width accent panel, dot-grid, white serif headline + two buttons. |
| 14 | **Footer** | Dark. Brand blurb + 4 link columns + legal row. |

**Motion:** all entrances use a single `.reveal` IntersectionObserver fade-up (staggered by `transition-delay`); the logo strip marquees; hero cards float. Everything is gated behind `@media (prefers-reduced-motion)` and degrades to static.

**Responsive:** collapses via media queries in the page `<style>` — nav links hide < 980px, multi-column grids fold to 2-up then 1-up. `clamp()` drives all hero/section headline sizes.

---

## 8. Tweaks (live)

Both pages ship a **Tweaks** panel (toolbar toggle), built on `lib/tweaks-panel.jsx`. Values persist via the host and apply instantly across every surface by rewriting CSS custom properties on `:root`.

**`index.html` (product):**
- **Accent** — Terracotta / Ink Blue / Olive / Burgundy (the four palettes above)
- **Density** — Comfortable / Compact (input + button padding)
- **Type pairing** — Editorial / Modernist / Classic / Technical / Romantic

**`Landing.html` (marketing):**
- **Accent** — same four palettes
- **Type pairing** — Editorial / Modernist / Classic / Romantic

### Type pairings

| Pair | Display serif | UI sans | Vibe |
| --- | --- | --- | --- |
| **Editorial** *(default)* | Instrument Serif | Geist | Soulful, understated, current |
| **Modernist** | DM Serif Display | Space Grotesk | Bold, techy, editorial-print |
| **Classic** | Playfair Display | Manrope | Dramatic, upscale, evening |
| **Technical** | IBM Plex Serif | IBM Plex Sans | Systems-feel, trustworthy POS |
| **Romantic** | Cormorant Garamond | Onest | Delicate, airy, fine dining |

---

## 9. Imagery & Iconography

- **Food photography:** real shots only. The mock uses subtly-striped placeholders with monospace captions to indicate intent.
- **Icons:** custom inline SVG, 1.6 px stroke, rounded caps. Never filled (except QR cells and selected checkboxes).
- **QR codes:** rendered as actual grid SVG with the three positional finder markers. Always shown on a surface card with the URL beneath in mono.

---

## 10. Voice

- Direct, calm, never cute. **"We've got it."** beats **"Order received! 🎉"**.
- Serif moments for warmth; sans for instructions.
- Numbers and timestamps in mono — they feel earned, exact.
- Avoid restaurant-tech clichés ("delicious deals," "yummy," exclamation points, emojis in product copy).

---

## 11. Out of scope (Phase 2)

Per brief: AI menu PDF import, AI photo enhance, AI insights, online payments, POS integrations, WhatsApp ordering, custom subdomains. Hooks are designed for: AI shortcuts surface in onboarding, the menu editor, the analytics page, and the kitchen view's note field. On the marketing site these are presented as live capabilities in the **Mesa Intelligence** band and **Enterprise** section.

---

*Last updated: 3 June 2026 · Mesa and Quinta are fictional demo brands.*
