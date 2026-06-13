# CLAUDE.md — Quinta Project Guide

> Everything you need to understand, run, and deploy this project from scratch.

---

## 🧭 What Is This Project?

**Quinta** is a **multi-tenant SaaS platform for restaurant digital ordering**.

- Restaurants sign up, create a digital menu, and get per-table QR codes.
- Customers scan a QR code → browse the menu → place orders. **No app required.**
- Restaurant staff see live orders in a kitchen kanban board / kitchen display.
- Owners manage everything through an admin dashboard.

Think of it as a "digital waiter" system for restaurants.

---

## 🗂️ Monorepo Structure

This is a **pnpm monorepo** with 3 apps inside `apps/`:

```
quinta/                         ← root (pnpm workspace)
├── apps/
│   ├── main/                   ← 🔴 CORE APP — admin, customer menu, kitchen, API
│   ├── landing/                ← 🟢 Marketing landing page (port 3002)
│   └── blog/                   ← 🔵 Blog powered by Strapi CMS (port 3001)
├── package.json                ← root scripts (delegates to apps via pnpm --filter)
└── pnpm-workspace.yaml         ← tells pnpm all apps/* are workspace packages
```

> **The main app** is the one that matters most. Landing and blog are standalone marketing pages.

---

## ⚙️ Tech Stack (Main App)

| Layer            | Technology                                              |
| ---------------- | ------------------------------------------------------- |
| Framework        | **Next.js 15** (App Router + Turbopack)                 |
| Language         | **TypeScript**                                          |
| Database         | **PostgreSQL** hosted on **Supabase**                   |
| ORM              | **Drizzle ORM** + `drizzle-kit` for migrations          |
| Auth             | **Supabase Auth** + **iron-session v8** (cookie session)|
| File Storage     | **Supabase Storage** (`menu-images` bucket)             |
| Payments         | **Stripe** (subscriptions + webhooks)                   |
| Data Fetching    | **TanStack Query v5** + **Axios**                       |
| Email            | **Nodemailer** (Gmail App Password / SMTP)              |
| WhatsApp         | **@whiskeysockets/baileys** (WhatsApp Web API)          |
| AI Menu Import   | **Ollama / GPT** + **OCR.space** (PDF/image parsing)    |
| POS Integration  | **Square** (sandbox + live)                             |
| Hosting          | **Vercel** (recommended)                                |
| Styling          | **Tailwind CSS v4**                                     |

---

## 📦 What You Need to Install (Prerequisites)

Before running anything, make sure you have:

| Tool        | Version  | Install Link                                         |
| ----------- | -------- | ---------------------------------------------------- |
| Node.js     | 18+      | https://nodejs.org                                   |
| pnpm        | latest   | `npm install -g pnpm`                                |
| Git         | any      | https://git-scm.com                                  |

---

## 🚀 Running the Project Locally — Step by Step

### Step 1: Install all dependencies

Run this from the **root** of the project (`quinta/`):

```bash
pnpm install
```

This installs dependencies for **all 3 apps** at once.

---

### Step 2: Set up Environment Variables

Each app needs its own `.env.local`. They already exist in this repo but here's what each needs:

#### `apps/main/.env.local` — THE MOST IMPORTANT

```env
# ─── Supabase ───────────────────────────────────────────────────
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=your_anon_key
SUPABASE_SECRET_KEY=your_service_role_key

# These are the same as above — used for browser-side Realtime
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# ─── PostgreSQL (Supabase Connection String) ────────────────────
# Go to: Supabase Dashboard → Settings → Database → Connection string (Transaction pooler, port 6543)
DATABASE_URL=postgresql://postgres.XXXX:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres

# ─── Session (iron-session) ─────────────────────────────────────
# Must be 32+ random characters. Generate with: openssl rand -base64 32
SESSION_SECRET=a_random_32_plus_character_string_here

# ─── Email (Gmail SMTP) ─────────────────────────────────────────
# Create a Gmail App Password at: myaccount.google.com/apppasswords
SMTP_USER=you@gmail.com
SMTP_PASS=your_gmail_app_password
SMTP_FROM_NAME=Quinta

# ─── App URL ────────────────────────────────────────────────────
NEXT_PUBLIC_APP_URL=http://localhost:3000

# ─── Stripe (Payments) ──────────────────────────────────────────
# Get from: dashboard.stripe.com → Developers → API keys
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_WEBHOOK_SECRET=whsec_...

# ─── AI / OCR (Menu Import) ─────────────────────────────────────
OLLAMA_API_URL=https://ollama.com/v1
OLLAMA_API_KEY=your_key
OLLAMA_MODEL=gpt-oss:120b
OCR_SPACE_API_KEY=your_key   # Free at: ocr.space/ocrapi

# ─── Square POS ─────────────────────────────────────────────────
SQUARE_ENV=sandbox
SQUARE_APPLICATION_ID=sandbox-sq0idb-...
SQUARE_ACCESS_TOKEN=EAAA...
SQUARE_LOCATION_ID=...
```

#### `apps/blog/.env.local`

```env
STRAPI_URL=http://YOUR_STRAPI_SERVER:1341
STRAPI_TOKEN=your_strapi_api_token
NEXT_PUBLIC_SITE_URL=http://localhost:3001
```

> **Note:** The blog requires a running Strapi CMS server. If you don't have one, skip the blog app.

#### `apps/landing/.env.local`

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3002
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BLOG_URL=http://localhost:3001
```

---

### Step 3: Run Database Migrations

The database schema must be created before running the app. Run this from the **root**:

```bash
pnpm db:migrate
```

This applies all SQL migrations in `apps/main/src/db/migrations/` to your PostgreSQL database.

> ⚠️ You **must** have `DATABASE_URL` set in `apps/main/.env.local` before this step.

---

### Step 4: Start the Development Servers

From the **root** directory:

```bash
# Start only the main app (most common)
pnpm dev               # → http://localhost:3000

# Start the blog
pnpm dev:blog          # → http://localhost:3001

# Start the landing page
pnpm dev:landing       # → http://localhost:3002
```

---

## 🗺️ Key URLs (Main App — `localhost:3000`)

| URL                         | Who uses it          | Description                           |
| --------------------------- | -------------------- | ------------------------------------- |
| `/`                         | Everyone             | Redirects based on session            |
| `/onboarding`               | New restaurant owner | Sign-up wizard                        |
| `/auth/login`               | Admin / Staff        | Login page                            |
| `/auth/forgot-password`     | Admin / Staff        | Password reset request                |
| `/auth/reset-password`      | Admin / Staff        | Password reset (from email link)      |
| `/admin/orders`             | Admin                | Live orders kanban board              |
| `/admin/orders/history`     | Admin                | Order archive                         |
| `/admin/menu`               | Admin                | Menu editor (categories + items)      |
| `/admin/menu/import`        | Admin                | AI-powered menu import (PDF/image)    |
| `/admin/tables`             | Admin                | QR code management                    |
| `/admin/analytics`          | Admin                | 7-day KPIs, charts, top items         |
| `/admin/staff`              | Admin                | Invite / manage staff                 |
| `/admin/settings`           | Admin                | Restaurant profile, logo, hours       |
| `/admin/billing`            | Admin                | Stripe subscription & plan            |
| `/admin/pos`                | Admin                | Square POS sync                       |
| `/admin/whatsapp`           | Admin                | WhatsApp notifications setup          |
| `/admin/promo-codes`        | Admin                | Promo codes                           |
| `/staff/orders`             | Staff (kitchen)      | Kitchen display with vibration alerts |
| `/menu/[slug]`              | Customer             | Public digital menu                   |
| `/order/[orderId]`          | Customer             | Order tracking page                   |
| `/q/[token]`                | Customer             | QR code resolver → redirects to menu  |

---

## 🧱 Database Schema (14 Tables)

| Table                 | Purpose                                          |
| --------------------- | ------------------------------------------------ |
| `profiles`            | User accounts (admin/staff + restaurant link)    |
| `restaurants`         | Restaurant profiles (name, slug, logo, hours)    |
| `owner_restaurants`   | Links owners to multiple restaurants             |
| `restaurant_tables`   | Tables + QR token per table                      |
| `menu_categories`     | Menu sections (e.g. "Starters", "Mains")         |
| `menu_items`          | Individual dishes (price, image, variants, extras)|
| `item_variants`       | Size/type variants per item (e.g. "Small/Large") |
| `item_extras`         | Add-ons per item (e.g. "Extra Cheese")           |
| `orders`              | Customer orders (status, totals, promo applied)  |
| `order_items`         | Items inside each order                          |
| `order_item_extras`   | Extras selected per order item                   |
| `promo_codes`         | Discount codes (%, flat, expiry, usage limits)   |
| `pos_connections`     | Square POS credentials per restaurant            |

---

## 👥 User Roles

| Role       | Where they go          | What they can do                          |
| ---------- | ---------------------- | ----------------------------------------- |
| `admin`    | `/admin/*`             | Full control over everything              |
| `staff`    | `/staff/orders`        | Kitchen display only — no admin access    |
| Customer   | `/menu/[slug]`         | Browse menu, place orders — no account    |

---

## 🌐 External Services Required

To run this project fully you need accounts on:

| Service        | What it's used for                   | Required? | Free tier? |
| -------------- | ------------------------------------- | --------- | ---------- |
| **Supabase**   | Database + Auth + Storage             | ✅ YES     | ✅ Yes      |
| **Stripe**     | Subscription billing + webhooks       | ✅ YES     | ✅ Test mode|
| **Gmail**      | Sending emails (password reset, etc.) | ✅ YES     | ✅ Yes      |
| **OCR.space**  | PDF/image text extraction (AI import) | Optional  | ✅ Yes      |
| **Ollama/GPT** | AI menu parsing                       | Optional  | Paid        |
| **Square POS** | POS integration                       | Optional  | ✅ Sandbox  |
| **Strapi**     | Blog CMS (blog app only)              | Optional  | Self-hosted |

---

## 🗄️ Supabase Setup Checklist

1. Create a project at https://supabase.com
2. Get your **Project URL** and **Anon Key** from: `Settings → API`
3. Get your **Service Role Key** from: `Settings → API` (keep this secret!)
4. Get your **DATABASE_URL** from: `Settings → Database → Connection string → Transaction pooler (port 6543)`
5. Create a storage bucket named **`menu-images`** and set it to **public**
6. Enable **Email Auth** in: `Authentication → Providers → Email`

---

## 💳 Stripe Setup Checklist

1. Create account at https://stripe.com
2. Get test keys from: `Dashboard → Developers → API keys`
3. Create a subscription product + price → copy the `price_...` ID
4. Set up a webhook in: `Dashboard → Developers → Webhooks`
   - Endpoint URL: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`
5. Copy the webhook signing secret (`whsec_...`)

---

## 📧 Gmail SMTP Setup

1. Go to https://myaccount.google.com/security
2. Enable **2-Step Verification** if not already enabled
3. Go to https://myaccount.google.com/apppasswords
4. Create an App Password for "Mail"
5. Use that 16-character password as `SMTP_PASS`

---

## 🚢 Deployment Guide (Vercel — Recommended)

### Deploy the Main App

1. Push this repo to **GitHub**
2. Go to https://vercel.com → **New Project**
3. Import your GitHub repository
4. Set the **Root Directory** to: `apps/main`
5. Add all environment variables (copy from `apps/main/.env.local`)
6. Change `NEXT_PUBLIC_APP_URL` to your Vercel domain (e.g. `https://quinta.vercel.app`)
7. Click **Deploy**

### Run migrations on production database before first deploy:

```bash
DATABASE_URL=your_production_database_url pnpm db:migrate
```

### Deploy the Landing Page

1. Create another Vercel project
2. Set **Root Directory** to: `apps/landing`
3. Add env vars from `apps/landing/.env.local` (update URLs to production)
4. Deploy

### Deploy the Blog

1. Create another Vercel project
2. Set **Root Directory** to: `apps/blog`
3. Add env vars from `apps/blog/.env.local` (point to your Strapi server)
4. Deploy

---

## 🔧 All Available Commands (from root)

```bash
# ─── Development ─────────────────────────────────
pnpm dev              # Run main app (localhost:3000)
pnpm dev:blog         # Run blog (localhost:3001)
pnpm dev:landing      # Run landing (localhost:3002)

# ─── Build (Production) ──────────────────────────
pnpm build            # Build main app
pnpm build:blog       # Build blog
pnpm build:landing    # Build landing

# ─── Database ────────────────────────────────────
pnpm db:generate      # Generate new migration from schema changes
pnpm db:migrate       # Apply migrations to the database
```

### From inside `apps/main/` only:

```bash
pnpm db:push          # Push schema changes directly (no migration file)
pnpm db:studio        # Open Drizzle Studio (visual DB editor)
pnpm db:seed          # Seed the database with test data
```

---

## 🗺️ Source Code Map (`apps/main/src/`)

```
src/
├── app/
│   ├── (admin)/admin/         # All admin dashboard pages
│   │   ├── orders/            # Live kanban + order history
│   │   ├── menu/              # Menu editor + AI import
│   │   ├── tables/            # QR code management
│   │   ├── analytics/         # Charts and KPIs
│   │   ├── staff/             # Staff invite/manage
│   │   ├── settings/          # Profile, logo, hours
│   │   ├── billing/           # Stripe plan management
│   │   ├── pos/               # Square POS integration
│   │   ├── whatsapp/          # WhatsApp notifications
│   │   └── promo-codes/       # Promo code CRUD
│   ├── (customer)/            # Customer-facing pages
│   ├── api/                   # All Next.js API routes
│   │   ├── auth/              # Login, signup, logout
│   │   ├── menu/              # Menu CRUD
│   │   ├── orders/            # Order creation + status
│   │   ├── analytics/         # Analytics data endpoints
│   │   ├── billing/           # Stripe checkout + portal
│   │   ├── stripe/            # Stripe webhook handler
│   │   ├── tables/            # Table + QR management
│   │   ├── staff/             # Staff management
│   │   ├── restaurant/        # Restaurant profile
│   │   ├── restaurants/       # Multi-restaurant support
│   │   ├── pos/               # Square POS endpoints
│   │   ├── whatsapp/          # WhatsApp setup
│   │   ├── promo-codes/       # Promo code endpoints
│   │   ├── upload/            # File upload to Supabase
│   │   └── public/            # Public endpoints (no auth)
│   ├── auth/                  # Login/forgot/reset pages
│   ├── menu/[slug]/           # Customer menu page
│   ├── order/[orderId]/       # Order tracking page
│   ├── q/[token]/             # QR code redirect
│   ├── staff/orders/          # Kitchen display
│   ├── landing/               # Landing (within main app)
│   └── onboarding/            # Restaurant setup wizard
├── components/ui/             # Reusable UI components
├── common/
│   ├── components/            # Sidebar, shell, layout
│   ├── constants/             # Route names, query keys
│   └── types/                 # Shared TypeScript types
├── db/
│   ├── schema/                # Drizzle schema (one file per table)
│   ├── migrations/            # SQL migration files
│   ├── index.ts               # DB client (postgres + drizzle)
│   └── seed.ts                # Test data seeder
├── hooks/                     # React custom hooks
├── lib/
│   ├── axios.ts               # Axios instance
│   ├── email.ts               # Nodemailer email templates
│   ├── session.ts             # iron-session configuration
│   ├── square.ts              # Square POS client
│   ├── supabase.ts            # Supabase server client
│   ├── supabase-browser.ts    # Supabase browser client
│   ├── table-session.ts       # Table QR session management
│   ├── utils.ts               # Utility functions
│   └── whatsapp.ts            # WhatsApp (Baileys) client
├── providers/                 # React context providers
└── middleware.ts              # Subdomain routing middleware
```

---

## FAQ

**Q: I don't have Strapi — can I still run the project?**
Yes. Just run `pnpm dev` for the main app. The blog will fail without Strapi, but the main app runs independently.

**Q: What's the minimum setup to run locally?**
You only need: a Supabase project (free tier), a Gmail account with an app password, and a Stripe test account. Everything else (Square, WhatsApp, AI import) is optional.

**Q: How does the QR code system work?**
Admin creates a table → gets a unique token → QR code points to `/q/[token]` → customer scans → resolves to `/menu/[slug]?table=[tableId]` → customer orders → admin sees order in kanban with table info.

**Q: What is the subdomain routing for?**
The middleware rewrites `burger-house.quinta.app` → `/menu/burger-house`. Each restaurant gets their own subdomain. For local dev, use `/menu/[slug]` directly.

**Q: How do I add a new restaurant for testing?**
Go to `/onboarding` and create a new account + restaurant.

---

## ✅ Quick Start Checklist

- [ ] Node.js 18+ installed
- [ ] pnpm installed (`npm install -g pnpm`)
- [ ] Supabase project created + keys copied
- [ ] `apps/main/.env.local` filled with: Supabase keys, DATABASE_URL, SESSION_SECRET, SMTP credentials
- [ ] `pnpm install` run from root
- [ ] `pnpm db:migrate` run from root
- [ ] `pnpm dev` started → visit http://localhost:3000
- [ ] Go to `/onboarding` → create a test restaurant
- [ ] (Optional) Add Stripe keys for billing features
- [ ] (Optional) Add Square / WhatsApp / AI keys for those features

---

*Generated by Antigravity AI — Last updated: June 2026*
