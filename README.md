# Quinta

> Digital ordering for restaurants — scan a QR, browse the menu, place an order. No app required.

A multi-tenant SaaS platform where restaurants create digital menus, generate per-table QR codes, and receive orders in real time through a live kitchen display.

---

## What's Built

### Phase 1 (Complete)

- **QR ordering** — customers scan a table QR, browse the menu and order from their phone
- **Menu management** — categories, items, images, variants, extras, live/draft/paused status
- **Live orders kanban** — Pending → Preparing → Ready → Delivered with OVERDUE alerts
- **Kitchen display** — standalone staff view with mobile vibration on new orders
- **Table & QR management** — per-table + restaurant-level QR codes, print-ready cards, PNG download
- **Analytics** — real 7-day KPIs, peak hours chart, top-selling items, watch list
- **Staff management** — invite staff, assign admin/staff roles, remove members
- **Settings** — restaurant profile, logo, hours, password change
- **Multi-tenant** — every restaurant's data is fully isolated by `restaurantId`

### Phase 2 (In Progress)

- **Stripe billing** — free / pro subscription plans, Stripe checkout + webhook
- **AI menu import** — upload a PDF or image; Claude extracts items, prices, and categories
- **WhatsApp notifications** — connect a WhatsApp Business number; orders are sent as messages
- **Square POS integration** — sync menu from Square, auto-push orders to Square
- **Promo codes** — percent or flat-off discount codes with expiry + usage limits
- **Order refunds** — refund individual orders (Stripe refund flow)
- **Order history** — paginated full order archive with filters
- **Multi-restaurant** — one owner account can create and switch between multiple restaurants
- **Forgot / reset password** — email-based password reset flow
- **Table sessions** — clear / reset a table from the dashboard
- **Menu scheduling** — set availability windows per item (availableFrom / availableTo)
- **Dietary tags & sold-out flag** — per-item dietary labels and a sold-out toggle
- **Drag-to-reorder** — categories and items can be reordered in the admin

---

## Monorepo Structure

```
quinta/
├── apps/
│   ├── main/          # Core SaaS app — admin, customer, kitchen, API
│   ├── landing/       # Marketing landing page (Mesa brand)
│   └── blog/          # Blog (Next.js + Strapi)
├── package.json       # Root workspace (pnpm)
└── pnpm-workspace.yaml
```

---

## Tech Stack

| Layer         | Technology                                                    |
| ------------- | ------------------------------------------------------------- |
| Framework     | Next.js 15 (App Router)                                       |
| Language      | TypeScript                                                    |
| Database      | PostgreSQL (Supabase)                                         |
| ORM           | Drizzle ORM                                                   |
| Auth          | Supabase Auth + iron-session v8                               |
| Storage       | Supabase Storage (`menu-images` bucket)                       |
| Payments      | Stripe (subscriptions + one-time payments)                    |
| Data fetching | TanStack Query v5                                             |
| HTTP client   | Axios                                                         |
| Fonts         | IBM Plex Sans / Serif / Mono + Instrument Serif               |
| Hosting       | Vercel                                                        |

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- A [Supabase](https://supabase.com) project

### 1. Clone and install

```bash
git clone <repo-url>
cd quinta
pnpm install
```

### 2. Environment variables

Create `.env.local` in `apps/main/`:

```env
DATABASE_URL=postgresql://postgres:[password]@[host]:5432/postgres

NEXT_PUBLIC_SUPABASE_URL=https://[project-ref].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

SESSION_SECRET=a-random-string-of-at-least-32-characters

# Stripe (Phase 2)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_PRO_PRICE_ID=price_...

# WhatsApp (Phase 2 — optional)
WHATSAPP_API_TOKEN=your-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-id
```

> Get `DATABASE_URL` from Supabase → Settings → Database → Connection string (URI).  
> Get Supabase keys from Settings → API.  
> Generate `SESSION_SECRET` with `openssl rand -base64 32`.

### 3. Run migrations

```bash
pnpm db:migrate
```

### 4. Start the dev server

```bash
pnpm dev            # Main app  (http://localhost:3000)
pnpm dev:landing    # Landing   (http://localhost:3001)
pnpm dev:blog       # Blog      (http://localhost:3002)
```

---

## Database Commands

```bash
pnpm db:generate   # Generate a new migration from schema changes
pnpm db:migrate    # Apply pending migrations to DATABASE_URL
```

---

## Project Structure — `apps/main`

```
src/
├── app/
│   ├── (admin)/admin/          # Admin dashboard
│   │   ├── orders/             # Live orders kanban + history
│   │   ├── menu/               # Menu management + AI import
│   │   ├── tables/             # Tables & QR codes
│   │   ├── analytics/          # Analytics dashboard
│   │   ├── staff/              # Staff management
│   │   ├── settings/           # Restaurant profile & password
│   │   ├── billing/            # Stripe subscription management
│   │   ├── pos/                # Square POS integration
│   │   ├── whatsapp/           # WhatsApp notifications setup
│   │   └── promo-codes/        # Promo code management
│   ├── api/                    # API routes (see API Reference)
│   ├── auth/                   # Login, forgot-password, reset-password
│   ├── menu/[slug]/            # Customer-facing menu (public)
│   ├── order/[orderId]/        # Standalone order status page
│   ├── q/[token]/              # QR code resolver
│   ├── staff/orders/           # Kitchen display for staff
│   ├── landing/                # Landing page (within main app)
│   └── onboarding/             # New restaurant setup wizard
├── components/ui/              # Design system components
├── common/
│   ├── components/             # Shared layout (sidebar, shell)
│   ├── constants/              # Routes, query keys
│   └── types/                  # Shared TypeScript types
├── db/
│   ├── schema/                 # Drizzle schema (one file per table)
│   ├── migrations/             # SQL migrations (0000–0010)
│   └── index.ts                # Database client
└── lib/                        # axios, session, supabase, utils
```

---

## User Roles

| Role     | Access                                                         |
| -------- | -------------------------------------------------------------- |
| `admin`  | Full dashboard at `/admin/*`                                   |
| `staff`  | Kitchen display at `/staff/orders` only                        |
| Customer | Public menu at `/menu/[slug]` — no account needed              |

---

## Key URLs

| URL                        | Description                             |
| -------------------------- | --------------------------------------- |
| `/onboarding`              | New restaurant sign-up wizard           |
| `/auth/login`              | Admin / staff sign-in                   |
| `/auth/forgot-password`    | Password reset request                  |
| `/auth/reset-password`     | Password reset (from email link)        |
| `/admin/orders`            | Live orders kanban                      |
| `/admin/orders/history`    | Order history archive                   |
| `/admin/menu`              | Menu editor                             |
| `/admin/menu/import`       | AI menu import                          |
| `/admin/tables`            | QR code management                      |
| `/admin/analytics`         | Analytics                               |
| `/admin/staff`             | Staff management                        |
| `/admin/settings`          | Restaurant profile & password           |
| `/admin/billing`           | Subscription & plan management          |
| `/admin/pos`               | Square POS integration                  |
| `/admin/whatsapp`          | WhatsApp notifications setup            |
| `/admin/promo-codes`       | Promo code management                   |
| `/staff/orders`            | Kitchen display                         |
| `/menu/[slug]`             | Customer menu                           |
| `/order/[orderId]`         | Standalone order status (shareable)     |
| `/q/[token]`               | QR code redirect                        |

---

## Deployment

### Vercel (recommended)

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com)
3. Set **Root Directory** to `apps/main`
4. Add all environment variables from `.env.local`
5. Deploy

### Database

Run migrations against your production database before first deploy:

```bash
DATABASE_URL=your-production-url pnpm db:migrate
```

---

## Documentation

Full feature documentation, user flow diagrams, API reference, and database schema are in [DOCUMENTATION.md](./DOCUMENTATION.md).

---

## Roadmap

| Feature                           | Status         |
| --------------------------------- | -------------- |
| Core SaaS (Phase 1)               | ✅ Complete     |
| Stripe subscriptions              | ✅ Built        |
| AI menu import                    | ✅ Built        |
| WhatsApp order notifications      | ✅ Built        |
| Square POS integration            | ✅ Built        |
| Promo codes                       | ✅ Built        |
| Order refunds & history           | ✅ Built        |
| Multi-restaurant per owner        | ✅ Built        |
| Supabase Realtime (replace polls) | Planned        |
| Custom subdomains                 | Planned        |
| Multi-location (branches)         | Planned        |
| Toast / Lightspeed POS            | Planned        |
