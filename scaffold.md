# Project Scaffold

## Stack

- **Next.js 16** — App Router, Turbopack, React 19
- **Drizzle ORM** — schema, migrations, seed (separate `packages/db` workspace)
- **Supabase** — Postgres + auth (password-based)
- **iron-session** — encrypted httpOnly cookie sessions
- **TanStack React Query** — client data fetching + SSR hydration
- **Axios** — HTTP client (calls own `/api` routes)
- **Zod + React Hook Form** — form validation
- **Shadcn/UI + Tailwind CSS v4** — component library and styling
- **nodemailer** — transactional email (Gmail SMTP / App Password)
- **pnpm workspaces** — monorepo

---

## Monorepo layout

```
root/
├── apps/web/                  Next.js app
│   └── src/
│       ├── app/               Route segments + API handlers
│       │   ├── (role-a)/      Route group for role A
│       │   ├── (role-b)/      Route group for role B
│       │   ├── auth/          Public auth pages
│       │   └── api/           API route handlers
│       ├── common/
│       │   ├── components/    Shared UI (layout, inputs, tables, etc.)
│       │   ├── constants/     endpoints, routes, query-keys, feature-flags
│       │   ├── services/      Axios wrappers — queries/ and mutations/
│       │   └── types/         Shared TypeScript types
│       ├── components/ui/     Shadcn/UI primitives
│       ├── hooks/             Custom React hooks
│       ├── lib/               Server-side utilities (session, supabase, mailer, etc.)
│       └── providers/         RootProvider, QueryProvider, UserProvider, ToasterProvider
└── packages/db/               Drizzle schema, migrations, seed
    └── src/schema/            One file per domain table
```

---

## Route groups

Route protection is enforced per-API-route via `requireSession`. No `middleware.ts`.

| Group | Path prefix | Access |
|---|---|---|
| `(role-a)/` | `/role-a-home` | role A only |
| `(role-b)/` | `/role-b-home` | role B only |
| `auth/` | `/auth/*` | public |
| `api/` | `/api/*` | guarded per route |

---

## API route conventions

All handlers live under `apps/web/src/app/api/`. The Axios client uses `baseURL = /api`.

Each handler calls `requireSession(role?)` first, then queries the DB via Drizzle.

Typical resource pattern:

```
GET    /api/resource          list / paginated
POST   /api/resource          create
PATCH  /api/resource/:id      update
DELETE /api/resource/:id      delete (if needed)
GET    /api/resource/export   CSV download
GET    /api/resource/stats    aggregates
```

Auth routes:

```
POST  /api/auth/sign-in
POST  /api/auth/sign-out
GET   /api/auth/me
POST  /api/auth/otp/send
POST  /api/auth/otp/verify
POST  /api/auth/forgot-password/send
POST  /api/auth/forgot-password/verify
POST  /api/auth/reset-password
```

---

## Database conventions

- One Drizzle table file per domain, exported from `schema/index.ts`
- UUID primary keys (`.defaultRandom()`)
- `created_at` / `updated_at` timestamps on every table
- Enums defined with `pgEnum` in the same file as the table that owns them
- FK references use `.references(() => otherTable.id)`
- Infer types with `typeof table.$inferSelect` / `$inferInsert`

RLS must be enabled on every table. Add `ENABLE ROW LEVEL SECURITY` + `CREATE POLICY` blocks to `packages/db/src/seed.ts` whenever a new table is created (not in migration files — migrations get regenerated).

---

## Auth & session flow

```
Client → POST /api/auth/sign-in
  → Supabase signInWithPassword
  → iron-session cookie "app-session" (httpOnly, 7-day TTL)
     { accessToken, refreshToken, userId, role }
  → public indicator cookie "app-authed" (non-httpOnly, read by JS)

First-login users (if OTP verification required):
  → POST /api/auth/otp/send    (generate hash, email OTP)
  → POST /api/auth/otp/verify  (validate hash, set emailVerified)

Forgot-password flow:
  → POST /api/auth/forgot-password/send    (email OTP)
  → POST /api/auth/forgot-password/verify  (validate OTP, return pending token)
  → POST /api/auth/reset-password          (update Supabase password via pending token)
```

### `requireSession(role?)`

Called at the top of every protected API handler. Reads the iron-session cookie, verifies the access token against Supabase, checks role if provided. Returns `{ session, error }`.

### `requirePendingSession(token, opts?)`

Used in flows where the user has a temporary token but no full session yet (e.g. password reset verify step).

---

## Client data flow

```
React component
  → service fn  (src/common/services/queries/ or mutations/)
  → Axios instance  (baseURL = /api, withCredentials: true)
  → Next.js API route handler
  → Drizzle ORM query
  → Supabase / Postgres
```

Pages that need SSR data use React Query `HydrationBoundary` — the server prefetches and dehydrates query state into the page for zero-loading-state on first render.

The Axios interceptor redirects to `/auth/login` on any `401` response (after a short delay), except on auth-flow URLs.

---

## Provider tree

```
RootLayout
  RootProvider
    QueryProvider        TanStack Query client
      {children}
      ToasterProvider    sonner toast notifications

Role layouts additionally wrap in:
  UserProvider           fetches /auth/me, exposes useUser()
  Shell                  sidebar nav + header
```

---

## Feature flags

`src/common/constants/feature-flags.ts` — simple boolean constants.

```ts
export const FEATURES = {
  FEATURE_X: false,
  FEATURE_Y: false,
} as const;
```

Used to hide nav items, sections, or entire pages behind a flag without a deploy.

---

## File conventions (per page)

```
app/(group)/page-name/
  page.tsx              Server component — prefetches, renders view
  _schema.ts            Zod schema + inferred form types
  _types.ts             Additional TypeScript types
  _constants.ts[x]      Column defs, select options, static data
  _views/               Client view components ("use client")
  _components/          Sub-components scoped to this page
```

---

## Key constants files

| File | Purpose |
|---|---|
| `common/constants/endpoints.ts` | All API `{ METHOD, URL }` pairs |
| `common/constants/routes.ts` | All page URL constants |
| `common/constants/query-keys.ts` | React Query key factories |
| `common/constants/feature-flags.ts` | Runtime feature toggles |

---

## Environment variables

```
SUPABASE_URL
SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY
SESSION_SECRET              32+ char random string (throws at startup if short)
SMTP_USER
SMTP_PASS
SMTP_FROM_NAME
NEXT_PUBLIC_APP_URL
DATABASE_URL                Postgres connection string (Drizzle migrations)
```

---

## Commands

```bash
pnpm dev              # Dev server (Turbopack)
pnpm build            # Build db package then web app
pnpm lint             # ESLint across all packages
pnpm format           # Prettier across all packages

pnpm db:generate      # Generate migration from schema changes
pnpm db:migrate       # Apply pending migrations
pnpm db:push          # Push schema directly (dev only)
pnpm db:studio        # Drizzle Studio
pnpm db:seed          # Seed database
pnpm db:reset         # Reset database
```
