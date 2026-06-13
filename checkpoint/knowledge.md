# Quinta — Claude Knowledge Checkpoint

> Read this file at the start of every new session before touching any code.  
> Last updated: Phase 1 MVP complete.

---

## What This Project Is

Multi-tenant Restaurant QR Ordering SaaS called **Quinta**. Restaurants sign up, build a menu, generate per-table QR codes, and receive orders in a live kitchen display. Customers scan a QR, browse the menu, and place orders — no app required.

Full documentation: [`README.md`](../README.md) and [`DOCUMENTATION.md`](../DOCUMENTATION.md).

---

## Current State: Phase 1 MVP — COMPLETE

Every feature below is built, wired to the database, and working end-to-end.

### Admin
| Feature | Status | Key File |
|---------|--------|----------|
| Onboarding (4-step wizard) | ✅ | `src/app/onboarding/page.tsx` |
| Logo upload (onboarding + settings) | ✅ | Uses `POST /api/upload` |
| Live orders kanban | ✅ | `src/app/(admin)/admin/orders/page.tsx` |
| Menu management (3-column) | ✅ | `src/app/(admin)/admin/menu/page.tsx` |
| Tables & QR (print + download) | ✅ | `src/app/(admin)/admin/tables/page.tsx` |
| Analytics (real data) | ✅ | `src/app/(admin)/admin/analytics/page.tsx` |
| Staff management | ✅ | `src/app/(admin)/admin/staff/page.tsx` |
| Settings (profile + password) | ✅ | `src/app/(admin)/admin/settings/page.tsx` |

### Customer
| Feature | Status | Key File |
|---------|--------|----------|
| QR resolver `/q/[token]` | ✅ | `src/app/q/[token]/page.tsx` |
| Welcome screen | ✅ | `src/app/menu/[slug]/page.tsx` |
| Menu browse + category filter | ✅ | Same file, `screen === "menu"` |
| Item detail (variants + extras) | ✅ | Same file, `screen === "item"` |
| Cart (qty, notes, totals) | ✅ | Same file, `screen === "cart"` |
| Order status (timeline + call server) | ✅ | Same file, `screen === "status"` |

### Staff
| Feature | Status | Key File |
|---------|--------|----------|
| Kitchen display | ✅ | `src/app/staff/orders/page.tsx` |

---

## Critical Patterns — Read Before Writing Any Code

### 1. `requireSession()` — throw pattern
```ts
// In every API route:
export async function GET() {
  try {
    const session = await requireSession();
    // session.user is guaranteed non-null here
    const restaurantId = session.user!.restaurantId;
    // ...
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
```
`requireSession()` **throws** a `NextResponse` on failure — it does NOT return `{ session, error }`. Never use the old destructuring pattern.

### 2. Session shape
```ts
session.user.id           // Supabase auth UUID
session.user.email
session.user.role         // "admin" | "staff"
session.user.restaurantId // UUID — scope ALL queries to this
```

### 3. Multi-tenancy — always scope queries
Every DB query must include `eq(table.restaurantId, restaurantId)`. No exceptions.

### 4. Item status — only `live` items show on customer menu
```ts
// In customer menu page:
const liveItems = items.filter((i) => i.status === "live");
```
New items default to `"draft"`. Must be manually set to `"live"` by the admin.

### 5. Image upload flow
- Endpoint: `POST /api/upload` — accepts `multipart/form-data` with `file` field
- Returns `{ url: string }` — public Supabase Storage URL
- Bucket: `menu-images` (auto-created on first upload)
- Max size: 5MB, image/* only
- Pattern: upload → store URL in state → include in the main PATCH/POST (never auto-save)

### 6. Analytics data shape
The frontend (`analytics/page.tsx`) expects this exact shape from `GET /api/orders/stats`:
```ts
{
  stats: {
    revenue: number;
    revenueChange: number;       // % vs previous 7 days
    orders: number;
    ordersChange: number;
    avgTicket: number;
    avgTicketChange: number;
    topItems: { name: string; orders: number; revenue: number }[];
    watchList: { name: string; orders: number; revenue: number; change: number }[];
    hourlyVolume: number[];      // 12 buckets, 11am–10pm
    todayRevenue: number;        // Used by sidebar
    todayOrders: number;         // Used by sidebar
  }
}
```
If the shape changes, the analytics page silently falls back to `MOCK_STATS`.

### 7. QR code flow
```
Table has qrToken (nanoid 12)
  → QR encodes: [origin]/q/[token]
  → /q/[token] page resolves token → restaurantSlug + tableId
  → Redirects to: /menu/[slug]?table=[tableId]
  → Customer menu reads tableId from searchParams
```

### 8. Slug generation (restaurant creation)
```ts
const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const uniqueSlug = `${baseSlug}-${nanoid(5)}`;  // e.g. "quinta-xk3p2"
```
Slug is **read-only** after creation — never let it be edited.

---

## File Map — Every Important File

### Pages
```
src/app/
  layout.tsx                          Root layout — fonts (IBM Plex + Instrument Serif), providers
  globals.css                         CSS custom properties (design tokens)
  icon.tsx                            32×32 favicon (ImageResponse)
  apple-icon.tsx                      180×180 Apple touch icon
  onboarding/page.tsx                 4-step onboarding wizard
  login/page.tsx                      Sign-in page
  (admin)/
    layout.tsx                        Admin layout — AdminSidebar + auth guard
    admin/orders/page.tsx             Live orders kanban (admin)
    admin/menu/page.tsx               Menu management (3-column)
    admin/tables/page.tsx             Tables & QR codes
    admin/analytics/page.tsx          Analytics dashboard
    admin/staff/page.tsx              Staff management
    admin/settings/page.tsx           Restaurant settings
  staff/orders/page.tsx               Kitchen display (staff role)
  menu/[slug]/page.tsx                Customer menu (5-screen SPA)
  q/[token]/page.tsx                  QR token resolver → redirect
```

### API Routes
```
src/app/api/
  auth/
    sign-up/route.ts
    sign-in/route.ts
    sign-out/route.ts
    me/route.ts
    change-password/route.ts
  restaurant/
    route.ts                          GET + POST + PATCH
    create/route.ts                   Re-exports POST from restaurant/route.ts
  menu/
    categories/route.ts               GET + POST
    items/route.ts                    GET + POST
    items/[id]/route.ts               PATCH + DELETE
    items/[id]/variants/route.ts      POST
    items/[id]/variants/[variantId]/route.ts   DELETE
    items/[id]/extras/route.ts        POST
    items/[id]/extras/[extraId]/route.ts       DELETE
  tables/route.ts                     GET + POST
  tables/[id]/route.ts                PATCH + DELETE
  orders/route.ts                     GET (admin)
  orders/[id]/status/route.ts         PATCH
  orders/stats/route.ts               GET (real 7-day analytics)
  staff/route.ts                      GET + POST
  staff/[id]/route.ts                 PATCH + DELETE
  upload/route.ts                     POST (image upload)
  public/
    menu/[slug]/route.ts              GET (no auth)
    table/[id]/route.ts               GET (no auth)
    orders/route.ts                   POST (place order, no auth)
    orders/[id]/route.ts              GET (order status polling, no auth)
```

### Core Libraries
```
src/lib/
  session.ts        requireSession(), getSession(), SessionData types
  axios.ts          Axios instance with baseURL=/api
  supabase.ts       createSupabaseServerClient() — service role client
  utils.ts          cn() utility

src/db/
  index.ts          Drizzle db client
  schema/index.ts   Exports all tables
  schema/
    restaurants.ts
    profiles.ts
    restaurant-tables.ts
    menu-categories.ts
    menu-items.ts
    item-variants.ts
    item-extras.ts
    orders.ts
    order-items.ts
    order-item-extras.ts
```

### Components
```
src/components/ui/
  wordmark.tsx      "Quinta." — uses --font-instrument-serif (Instrument Serif)
  icon.tsx          Inline SVG icons — check available names before using
  button.tsx        variants: primary | default | ghost | accent
  input.tsx         Props: mono (boolean) for monospace style
  badge.tsx         variants: default | ok | warn | accent, dot prop
  select.tsx
  spinner.tsx
  textarea.tsx

src/common/components/
  admin-sidebar.tsx  Sidebar with live restaurant name + today's revenue
```

### Providers & Constants
```
src/providers/
  root-provider.tsx    QueryClientProvider + Toaster
  user-provider.tsx    useUser() hook — current session user

src/common/constants/
  query-keys.ts    QUERY_KEYS.RESTAURANT.ME, QUERY_KEYS.MENU.ITEMS, etc.
  routes.ts        ROUTES.ADMIN.ORDERS, ROUTES.AUTH.LOGIN, etc.
```

---

## Design System

### Fonts
| Variable | Font | Used for |
|----------|------|----------|
| `--font-sans` | IBM Plex Sans | All UI, body, labels |
| `--font-serif` | IBM Plex Serif | Page titles, headings, big numbers |
| `--font-mono` | IBM Plex Mono | Prices, codes, timestamps, eyebrow labels |
| `--font-instrument-serif` | Instrument Serif | **Wordmark only** ("Quinta.") |

### Color tokens (CSS custom properties)
```
--bg        #f6f3ec   Page background (warm cream)
--bg-2      #efebe2   Hover states, subtle fills
--bg-3      #e6e1d4   Stronger fills
--surface   #fbf9f4   Cards, panels, inputs
--fg        #1a1816   Primary ink
--fg-2      #44403a   Secondary text
--fg-3      #7a766d   Tertiary / hint
--fg-4      #a8a397   Disabled
--hairline  rgba(26,24,22,0.09)   Borders
--accent    oklch(0.58 0.16 32)   Terracotta — CTAs, brand dot
--ok        oklch(0.55 0.10 150)  Green — success, live status
--warn      oklch(0.70 0.13 75)   Amber — paused, pending
--danger    oklch(0.55 0.18 25)   Red — errors, overdue
--r-sm 6px  --r-md 10px  --r-lg 14px  --r-xl 22px  --r-pill 999px
```

---

## Database Schema Summary

```
restaurants         id, name, slug, cuisine, priceRange, logoUrl, address, opensAt, closesAt, isActive
profiles            id (= auth uid), fullName, email, role, restaurantId
restaurant_tables   id, restaurantId, number, displayName, area, qrToken, isActive
menu_categories     id, restaurantId, name, sortOrder
menu_items          id, restaurantId, categoryId, name, description, price, imageUrl, status, sortOrder
item_variants       id, itemId, name, priceAdjustment, sortOrder
item_extras         id, itemId, name, price, sortOrder
orders              id, orderNumber, restaurantId, tableId, status, kitchenNotes, subtotal, tax, total, placedAt
order_items         id, orderId, menuItemId, menuItemName*, variantId, variantName*, quantity, unitPrice, totalPrice
order_item_extras   id, orderItemId, extraId, extraName*, price
```
`*` = snapshotted at order time (renaming items won't break history)

---

## Environment Variables Required

```env
DATABASE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SESSION_SECRET=
```

---

## Known Decisions & Why

| Decision | Reason |
|----------|--------|
| `requireSession()` throws instead of returning union | Eliminates TypeScript narrowing boilerplate across 16+ route files |
| Slug = name + nanoid(5) | Guarantees uniqueness without requiring uniqueness checks |
| Item names snapshotted in `order_items` | Order history stays accurate even after menu edits |
| Analytics falls back to `MOCK_STATS` on error | Prevents blank dashboard during API failures — mock is clearly labeled |
| Staff kitchen display at `/staff/orders` (no layout.tsx) | Root layout provides QueryProvider globally, no extra wrapper needed |
| Image upload staged (not auto-saved) | "Save changes" button accurately reflects unsaved state |
| `liveItems` filter on customer menu | Draft/paused items are invisible to customers without any special logic |
| `maxHourly > 0` guard on PEAK label | Prevents all bars showing PEAK when there are no orders (all zeros) |

---

## Phase 2 — Not Yet Built

These are **out of scope** for Phase 1. Placeholder hooks exist in the UI.

- Online payments (Stripe) — cart has correct total structure, needs payment step
- AI menu import — onboarding step 3 has a placeholder card for this
- AI sales insights — analytics page has a dark "AI INSIGHTS · COMING SOON" card
- Supabase Realtime — replace 10s/15s polling with live subscriptions
- Custom subdomains
- Multi-location (one admin, multiple restaurants)
- WhatsApp order notifications

---

## How to Continue in a New Session

1. Read this file
2. Read `README.md` for setup
3. Read `DOCUMENTATION.md` for full feature + API reference
4. Run `npx tsc --noEmit` to check for TypeScript errors before and after changes
5. Check `QUERY_KEYS` in `src/common/constants/query-keys.ts` before adding new queries
6. Check `src/components/ui/icon.tsx` line 5 for available icon names before using `<Icon name="..." />`
