# Quinta — Complete Application Documentation

> Multi-tenant Restaurant QR Ordering SaaS  
> Stack: Next.js 15 · Supabase · Drizzle ORM · iron-session · TanStack Query · Stripe

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [User Roles](#2-user-roles)
3. [Complete User Flow Diagrams](#3-complete-user-flow-diagrams)
   - 3.1 [Customer Flow](#31-customer-flow)
   - 3.2 [Restaurant Admin Flow](#32-restaurant-admin-flow)
   - 3.3 [Staff (Kitchen) Flow](#33-staff-kitchen-flow)
   - 3.4 [End-to-End Order Lifecycle](#34-end-to-end-order-lifecycle)
   - 3.5 [Auth Flow (Forgot / Reset Password)](#35-auth-flow-forgot--reset-password)
   - 3.6 [Billing & Subscription Flow](#36-billing--subscription-flow)
   - 3.7 [POS Integration Flow](#37-pos-integration-flow)
   - 3.8 [Multi-Restaurant Flow](#38-multi-restaurant-flow)
   - 3.9 [Sign-in Decision Flow](#39-sign-in-decision-flow)
   - 3.10 [QR Code Resolution Flow](#310-qr-code-resolution-flow)
   - 3.11 [Promo Code Validation Flow](#311-promo-code-validation-flow)
   - 3.12 [Table Session / Occupancy Flow](#312-table-session--occupancy-flow)
   - 3.13 [Email Notification Flow](#313-email-notification-flow)
   - 3.14 [Menu Item Visibility Rules](#314-menu-item-visibility-rules)
4. [Feature Documentation](#4-feature-documentation)
   - 4.1 [Onboarding](#41-onboarding)
   - 4.2 [Menu Management](#42-menu-management)
   - 4.3 [Tables & QR Codes](#43-tables--qr-codes)
   - 4.4 [Live Orders (Admin)](#44-live-orders-admin)
   - 4.5 [Order History](#45-order-history)
   - 4.6 [Kitchen Display (Staff)](#46-kitchen-display-staff)
   - 4.7 [Analytics](#47-analytics)
   - 4.8 [Staff Management](#48-staff-management)
   - 4.9 [Settings](#49-settings)
   - 4.10 [Customer Menu](#410-customer-menu)
   - 4.11 [Billing & Subscriptions](#411-billing--subscriptions)
   - 4.12 [Promo Codes](#412-promo-codes)
   - 4.13 [Square POS Integration](#413-square-pos-integration)
   - 4.14 [WhatsApp Notifications](#414-whatsapp-notifications)
   - 4.15 [AI Menu Import](#415-ai-menu-import)
   - 4.16 [Multi-Restaurant Support](#416-multi-restaurant-support)
5. [URL Structure](#5-url-structure)
6. [API Reference](#6-api-reference)
7. [Database Schema](#7-database-schema)
8. [Tech Stack](#8-tech-stack)

---

## 1. Product Overview

Quinta is a multi-tenant SaaS platform for restaurants. Each restaurant gets:

- A unique digital menu accessible via QR codes on tables
- A full admin dashboard to manage menu, orders, tables, staff, and analytics
- A real-time kitchen display for staff
- Per-table QR codes (and a restaurant-level QR) that route customers to the right table context
- No app install required for customers — entirely browser-based
- Optional Stripe subscriptions, WhatsApp notifications, and Square POS integration

**Multi-tenancy model:** Every restaurant is isolated. A `restaurantId` is embedded in the session cookie after onboarding. Every API route scopes all database queries to that `restaurantId`. An admin can own multiple restaurants and switch between them.

---

## 2. User Roles

| Role     | Access                                     | Entry Point         |
| -------- | ------------------------------------------ | ------------------- |
| `admin`  | Full dashboard — all admin pages           | `/admin/*`          |
| `staff`  | Kitchen display only                       | `/staff/orders`     |
| Customer | Public menu — browse, order, track         | `/menu/[slug]`      |

Customers have **no account**. They arrive via QR scan and order anonymously. Table context is passed as a URL query parameter (`?table=[tableId]`).

---

## 3. Complete User Flow Diagrams

### 3.1 Customer Flow

> Corrections: removed non-existent "Pay now / Pay at table" buttons; added table-occupied guard; added optional email field for receipt; fixed promo code as client-side only; added `occupyTable` side-effect after order.

```mermaid
flowchart TD
    A([Customer scans QR code on table]) --> B["/q/[token] — QR resolver\nsee 3.10 for resolution logic"]
    B --> C["Welcome Screen\nRestaurant name · Table number · Open status"]
    C --> D[Tap 'View Menu']
    D --> E["Menu Browse\nCategory pills · Item list\nSold-out and time-restricted items hidden"]
    E --> F{Tap item}
    F --> G["Item Detail Screen\nImage · Description · Price · Availability"]
    G --> H{Has variants?}
    H -- Yes --> I["Select variant (Required)"]
    H -- No --> J
    I --> J{Has extras?}
    J -- Yes --> K["Toggle extras (Optional · Price shown)"]
    J -- No --> L
    K --> L[Adjust quantity ➕➖]
    L --> M[Tap 'Add to order']
    M --> E
    E --> N{Cart has items?}
    N -- Yes --> O["Sticky 'Review order' bar\nItem count · Running total"]
    O --> P["Cart Screen\nLine items · Qty steppers · Remove"]
    P --> Q["Optional: enter email address\nfor customer receipt"]
    Q --> R["Optional: enter promo code\n→ POST /public/promo/validate\nsee 3.11 for validation logic"]
    R --> S{Promo valid?}
    S -- Yes --> T["Discount line shown\nTotals updated client-side"]
    S -- No / skipped --> U
    T --> U["Kitchen notes textarea\nAllergies · special requests"]
    U --> V["Totals card\nSubtotal · Discount (if promo) · Tax (8.75%) · Total"]
    V --> W[Tap 'Send to kitchen']
    W --> X{"Table occupied?\n(isOccupied check)"}
    X -- Yes --> Y["409 error\n'Table is currently occupied'\nCustomer sees error message"]
    X -- No --> Z["POST /public/orders\n{ restaurantId, tableId, items, note, customerEmail }"]
    Z --> AA["Order inserted in DB\nstatus = pending"]
    AA --> AB["occupyTable — table.isOccupied = true\n(background)"]
    AA --> AC["Emails fired (background)\nAdmin notification + optional customer receipt"]
    AA --> AD["WhatsApp notification fired (background)\nif restaurant has WhatsApp connected"]
    AA --> AE["Order Status Screen\n'We've got it.'"]
    AE --> AF["4-step timeline\nReceived → Kitchen → Ready → Table"]
    AF --> AG{GET /public/orders/id\nevery 10 seconds}
    AG --> AF
    AF --> AH["Tap 'Call server'\nVisual confirmation for 4s"]
    AF --> AI["Tap 'Order more'\nReturns to Menu Browse"]
```

---

### 3.2 Restaurant Admin Flow

> Corrections: added `needsOnboarding` redirect path from login; added already-logged-in path in onboarding (skips step 1); removed incorrect "auto-push orders to Square" (that is a separate manual action).

```mermaid
flowchart TD
    A([New restaurant owner]) --> B[/onboarding]
    B --> C{Already logged in?}
    C -- Yes --> E
    C -- No --> D["Step 1 · Account\nFull name · Email · Password\nPOST /auth/sign-up"]
    D --> E["Step 2 · Restaurant\nName · Logo · Cuisine · Hours · Address\nPOST /restaurant"]
    E --> F["Step 3 · Menu\nSkip — go to dashboard to add items"]
    F --> G["Step 4 · Live\nGo to dashboard CTA"]
    G --> I([/admin/orders — Dashboard])

    I --> J{Choose section}

    J --> K["Live Orders\nKanban: Pending · Preparing · Ready · Delivered"]
    K --> L["Tap action button → advance status\nDelivered/Cancelled auto-clears table session"]
    L --> K

    J --> M[Menu Management]
    M --> N["Create / reorder categories"]
    M --> O["Create item or click row to open editor"]
    O --> P["Edit: Name · Price · Status · Image · Category\nDescription · Variants · Extras\nDietary tags · Sold-out · Availability window"]
    P --> Q["Save → visible to customers if status = Live\nand not sold-out, within time window"]

    J --> R["Tables & QR"]
    R --> S["Create table (number + area)"]
    S --> T["Select table → QR detail panel\nPrint card · Download PNG · Clear session"]

    J --> U[Analytics]
    U --> V["KPI cards · Peak hours chart\nTop-selling items · Watch list · AI Insights"]

    J --> W[Staff]
    W --> X["Invite staff: Name · Email · Password · Role\nPOST /staff → Supabase Auth + profiles row"]
    W --> Y["Edit role or remove member\n(removes Supabase Auth account)"]

    J --> Z[Settings]
    Z --> ZA["Restaurant profile: Logo · Name · Cuisine\nAddress · Hours · Brand color · WhatsApp phone"]
    Z --> ZB["Change password (verify current first)"]

    J --> ZC[Billing]
    ZC --> ZD["View current plan (free / pro)"]
    ZD --> ZE["Upgrade → Stripe Checkout\nsee 3.6 for full billing flow"]

    J --> ZF[POS]
    ZF --> ZG["Connect Square account\n(access token + location ID)"]
    ZG --> ZH["Sync menu from Square\nor push individual orders manually"]

    J --> ZI[WhatsApp]
    ZI --> ZJ["Connect WhatsApp Business number\nSend test notification"]

    J --> ZK[Promo Codes]
    ZK --> ZL["Create: code · type · amount · expiry · min order"]
    ZK --> ZM["Activate / deactivate codes"]

    J --> ZN["Order History"]
    ZN --> ZO["Paginated archive · filter by status\nRefund action on delivered orders"]
```

---

### 3.3 Staff (Kitchen) Flow

> Correction: only users with `role === "staff"` can access `/staff/orders` — admin/owner users are redirected to `/admin/orders` by the layout guard.

```mermaid
flowchart TD
    A([Staff member]) --> B[/auth/login]
    B --> C["POST /auth/sign-in\nReturns role = staff"]
    C --> D["Client redirects to /staff/orders"]
    D --> E["Layout guard: role !== 'staff'?\n→ redirect to /admin/orders"]
    E --> F["Kitchen Display\n3-column kanban: Pending · Preparing · Ready"]
    F --> G{New order arrives\nvia 10s polling}
    G --> H["navigator.vibrate(200) on mobile\nNew card appears in Pending column"]
    H --> I["Read card: Table · Area · Items · Extras · Notes · Total"]
    I --> J["Tap 'Start →'\n→ PATCH /orders/id/status {preparing}"]
    J --> K[Prepare the order]
    K --> L["Tap 'Mark ready →'\n→ PATCH /orders/id/status {ready}"]
    L --> M["Server carries order to table"]
    M --> N["Tap 'Delivered →'\n→ PATCH /orders/id/status {delivered}"]
    N --> O["Order closed\nTable session auto-cleared"]
    F --> P["OVERDUE chip + red outline\nif order pending > 20 min"]
```

---

### 3.4 End-to-End Order Lifecycle

> Corrections: removed `promoCode` from POST body (promo discount is applied client-side only, not stored in order); removed Square auto-push (it's a manual endpoint, not triggered automatically); added email fire, `occupyTable`, table auto-clear on terminal status, and refund `maybeClearTable`.

```mermaid
sequenceDiagram
    participant C  as Customer
    participant AP as Quinta API
    participant DB as Database
    participant EM as Email (SMTP)
    participant WA as WhatsApp API
    participant AD as Admin / Staff

    C->>AP: GET /public/menu/[slug]
    AP->>DB: Fetch restaurant + categories + live items\n(status=live, !isSoldOut, within availability window)
    DB-->>AP: Menu data
    AP-->>C: Render menu

    Note over C: Customer builds cart, optionally applies promo\n(client-side validation only, discount shown in UI)

    C->>AP: POST /public/orders
    Note over C,AP: { restaurantId, tableId, items, note, customerEmail? }
    AP->>DB: Check table.isOccupied
    alt Table occupied
        DB-->>AP: isOccupied = true
        AP-->>C: 409 — Table currently occupied
    end
    AP->>DB: INSERT order + order_items + order_item_extras
    DB-->>AP: Order created (status = pending, orderNumber = Q-XXXX)
    AP->>DB: occupyTable → restaurantTables.isOccupied = true
    AP-)EM: sendNewOrderEmail to admin (non-blocking)
    AP-)EM: sendCustomerReceiptEmail if customerEmail provided (non-blocking)
    AP-)WA: sendWhatsAppMessage if restaurant connected (non-blocking)
    AP-->>C: { orderId, orderNumber }

    loop Every 10 seconds
        C->>AP: GET /public/orders/[id]
        AP->>DB: SELECT order status
        DB-->>AP: Current status
        AP-->>C: Timeline update
    end

    AD->>AP: PATCH /orders/[id]/status { status: "preparing" }
    AP->>DB: UPDATE order status
    Note over C: Next poll shows "In the kitchen"

    AD->>AP: PATCH /orders/[id]/status { status: "ready" }
    Note over C: Next poll shows "Ready"

    AD->>AP: PATCH /orders/[id]/status { status: "delivered" }
    AP->>DB: UPDATE order status = delivered
    AP->>DB: maybeClearTable → isOccupied = false
    Note over C: Next poll shows "At your table"

    alt Refund needed (from order history)
        AD->>AP: POST /orders/[id]/refund
        AP->>DB: UPDATE status = refunded
        AP-)AP: Stripe refund if stripePaymentIntentId set
        AP->>DB: maybeClearTable → isOccupied = false
        AP-->>AD: Refund confirmed
    end

    alt Order cancelled
        AD->>AP: PATCH /orders/[id]/status { status: "cancelled" }
        AP->>DB: UPDATE status = cancelled
        AP->>DB: maybeClearTable → isOccupied = false
    end
```

---

### 3.5 Auth Flow (Forgot / Reset Password)

```mermaid
flowchart TD
    A([User at /auth/login]) --> B["Clicks 'FORGOT?' link"]
    B --> C["/auth/forgot-password"]
    C --> D["Enter email address"]
    D --> E["POST /auth/forgot-password\n→ Supabase password reset email"]
    E --> F["Email sent with reset link"]
    F --> G["User clicks link in email"]
    G --> H["/auth/reset-password\n(contains Supabase token in URL)"]
    H --> I["Enter new password + confirm\n(client-side match validation)"]
    I --> J["POST /auth/reset-password\n→ Supabase updates password"]
    J --> K["Redirect → /auth/login"]
```

---

### 3.6 Billing & Subscription Flow

> Corrections: all 5 Stripe webhook events are now shown with their actual DB effects.

```mermaid
flowchart TD
    A([Admin at /admin/billing]) --> B{Current plan?}
    B -- Free --> C["Tap 'Upgrade to Pro'"]
    C --> D["POST /billing/create-checkout\n{ restaurantId in metadata }"]
    D --> E["Stripe Checkout session returned"]
    E --> F["User completes payment on Stripe-hosted page"]
    F --> G["Stripe fires webhook events\nPOST /stripe/webhook\n(signature verified)"]

    G --> H{Event type}

    H -- checkout.session.completed --> I["UPDATE restaurants\nSET stripeCustomerId"]

    H -- customer.subscription.created --> J["UPDATE restaurants SET\nstripePlan = pro\nstripeStatus = active or trialing\nstripeSubscriptionId\nstripeCurrentPeriodEnd\nstripePriceId"]

    H -- customer.subscription.updated --> K["Same UPDATE as .created\n(handles renewals, plan changes)"]

    H -- customer.subscription.deleted --> L["UPDATE restaurants SET\nstripePlan = free\nstripeStatus = canceled\nstripeSubscriptionId = null\nstripeCurrentPeriodEnd = null"]

    H -- invoice.payment_failed --> M["UPDATE restaurants SET\nstripeStatus = past_due"]

    F --> N["GET /stripe/success\n→ Redirect to /admin/billing"]
    N --> O["Admin sees Pro plan"]

    B -- Pro --> P["Tap 'Manage subscription'"]
    P --> Q["POST /billing/portal\n→ Stripe Customer Portal session"]
    Q --> R["Stripe-hosted portal\nCancel · Change plan · View invoices"]
```

---

### 3.7 POS Integration Flow (Square)

> Note: Square push is NOT automatic on order creation — it must be triggered manually via POST `/pos/push-order`. The `syncOrders` flag in `pos_connections` is stored but auto-push is not wired in the order creation route.

```mermaid
flowchart TD
    A([Admin at /admin/pos]) --> B["Enter Square access token + Location ID"]
    B --> C["POST /pos/square/connect\n→ pos_connections row created (isActive = true)"]
    C --> D["Integration active"]

    D --> E{Action}

    E -- "Sync menu from Square" --> F["POST /pos/square/sync-menu\n→ fetch Square catalog\n→ import items + categories into Quinta"]

    E -- "Check status" --> G["GET /pos/square/status\n→ connected · locationName · lastMenuSyncAt"]

    E -- "Push order to Square" --> H["POST /pos/push-order { orderId }\n→ manual push to Square location"]

    E -- "Disconnect" --> I["POST /pos/square/disconnect\n→ pos_connections.isActive = false"]
```

---

### 3.8 Multi-Restaurant Flow

```mermaid
flowchart TD
    A([Admin already owns one restaurant]) --> B["Dashboard header shows\nrestaurant name + switcher"]

    B --> C["Click 'Add restaurant'"]
    C --> D["/onboarding (already logged in)\nskips Step 1 — goes straight to Step 2"]
    D --> E["POST /restaurant (or /restaurant/create)\nNew restaurant created"]
    E --> F["owner_restaurants row inserted\nownerId ↔ new restaurantId"]
    F --> G["Session restaurantId updated to new restaurant"]

    B --> H["Click different restaurant in switcher"]
    H --> I["POST /restaurant/switch { restaurantId }"]
    I --> J["Session.user.restaurantId updated"]
    J --> K["All admin views now scoped to selected restaurant"]

    B --> L["GET /restaurants\n→ list all restaurants owned by this user\n(via owner_restaurants join)"]
```

---

### 3.9 Sign-in Decision Flow

> The login page has three distinct redirect paths depending on the user's role and whether they have a restaurant set up.

```mermaid
flowchart TD
    A([User at /auth/login]) --> B["Enter email + password"]
    B --> C["POST /auth/sign-in\n→ Supabase signInWithPassword"]
    C --> D{Supabase auth OK?}
    D -- No --> E["401 — Invalid credentials\nError shown on form"]
    D -- Yes --> F["Lookup profiles row by Supabase UID"]
    F --> G{Profile found?}
    G -- No --> H["403 — Account not found\nContact support"]
    G -- Yes --> I["Set iron-session cookie\n{ id, email, role, restaurantId }"]
    I --> J{role + restaurantId?}
    J -- "role = owner AND restaurantId empty" --> K["needsOnboarding = true\n→ client redirects to /onboarding"]
    J -- "role = staff" --> L["→ client redirects to /staff/orders"]
    J -- "role = admin or owner with restaurantId" --> M["→ client redirects to /admin/orders"]
```

---

### 3.10 QR Code Resolution Flow

> The `/q/[token]` page is a server component that looks up the token in two tables in sequence.

```mermaid
flowchart TD
    A([Customer scans any QR code]) --> B["/q/[token] — server component"]
    B --> C["Query restaurant_tables\nWHERE qrToken = token"]
    C --> D{Table row found?}
    D -- Yes --> E{table.isActive?}
    E -- No --> F["redirect('/')"]
    E -- Yes --> G["redirect('/menu/[slug]?table=[tableId]')\nCustomer menu with table context"]
    D -- No --> H["Query restaurants\nWHERE qrToken = token"]
    H --> I{Restaurant row found\nand isActive?}
    I -- No --> F
    I -- Yes --> J["redirect('/menu/[slug]')\nCustomer menu without table context"]
```

---

### 3.11 Promo Code Validation Flow

> Promo discount is calculated and displayed **client-side only**. The `promoCodeId` is NOT stored in the order record — the discount is factored into the subtotal the customer sees before submitting.

```mermaid
flowchart TD
    A([Customer on Cart screen]) --> B["Types promo code\nTaps 'Apply'"]
    B --> C["POST /public/promo/validate\n{ code, restaurantId, subtotal }"]
    C --> D["Lookup promo_codes WHERE code (case-insensitive)\nand restaurantId and isActive = true"]
    D --> E{Promo found?}
    E -- No --> F["404 — 'Invalid or inactive promo code'\nError shown in cart"]
    E -- Yes --> G{expiresAt check}
    G -- Expired --> H["400 — 'Promo code has expired'"]
    G -- OK --> I{maxUses check}
    I -- "usedCount ≥ maxUses" --> J["400 — 'Usage limit reached'"]
    I -- OK --> K{minOrder check}
    K -- "subtotal < minOrder" --> L["400 — 'Minimum order $X required'"]
    K -- OK --> M["Calculate discount\npercent: subtotal × amount / 100\nflat: min(amount, subtotal)"]
    M --> N["Return { valid, discountAmount, code, discountType }"]
    N --> O["Cart shows discount line\nTotals recalculated client-side"]
    O --> P["Customer taps 'Send to kitchen'\nDiscount already reflected in displayed total\n(NOT passed to order POST — discount is UI-only)"]
```

---

### 3.12 Table Session / Occupancy Flow

> Tables have an `isOccupied` flag that prevents double-ordering and helps staff track which tables are active.

```mermaid
flowchart TD
    A["Table created\nisOccupied = false (free)"] --> B{Events}

    B --> C["Customer places order successfully\nPOST /public/orders"]
    C --> D["occupyTable(tableId)\nrestaurantTables.isOccupied = true"]
    D --> E["Table shows as occupied\nNew orders blocked (409)"]

    E --> F{Terminal event}

    F --> G["Admin advances status → 'delivered'\nPATCH /orders/id/status"]
    G --> H["maybeClearTable(tableId)\nisOccupied = false"]

    F --> I["Admin advances status → 'cancelled'\nPATCH /orders/id/status"]
    I --> H

    F --> J["Admin issues refund\nPOST /orders/id/refund"]
    J --> H

    F --> K["Admin manually clears table\nPOST /tables/id/clear"]
    K --> L["clearTable(tableId)\nisOccupied = false (unconditional)"]

    H --> A
    L --> A
```

---

### 3.13 Email Notification Flow

> Emails are fired **non-blocking** (`.catch()` suppresses errors) after a successful order creation so they never delay the API response.

```mermaid
flowchart TD
    A["Order created successfully\nPOST /public/orders"] --> B["sendEmails() — background, non-blocking"]

    B --> C["Lookup restaurant name + admin profile\n(role = owner) + table label in parallel"]
    C --> D{Admin email found?}
    D -- Yes --> E["sendNewOrderEmail\nTo: admin email\nSubject: new order notification\nBody: orderNumber · table · items · subtotal · tax · total · note"]
    D -- No --> F["Skip admin email"]

    B --> G{customerEmail provided?}
    G -- Yes --> H["sendCustomerReceiptEmail\nTo: customerEmail\nBody: orderNumber · items · totals"]
    G -- No --> I["Skip customer email"]

    A --> J["sendWhatsAppNotification() — background, non-blocking"]
    J --> K{WhatsApp status = connected?}
    K -- No --> L["Skip — log 'not connected'"]
    K -- Yes --> M{restaurant.whatsappPhone set?}
    M -- No --> N["Skip — log 'no phone'"]
    M -- Yes --> O["Format message:\n🔔 New Order · table · items · total · note"]
    O --> P["sendWhatsAppMessage(phone, message)\nvia WhatsApp Business API"]
```

---

### 3.14 Menu Item Visibility Rules

> An item is visible to customers only when **all three conditions** are true simultaneously.

```mermaid
flowchart TD
    A[Menu item in DB] --> B{status = 'live'?}
    B -- No (draft or paused) --> C["Hidden from customer menu\nVisible to admin only"]
    B -- Yes --> D{isSoldOut = true?}
    D -- Yes --> E["Shown with 'Sold out' overlay\nCannot be added to cart"]
    D -- No --> F{availableFrom / availableTo set?}
    F -- No --> G["✅ Fully visible and orderable"]
    F -- Yes --> H{"Current time within\navailableFrom–availableTo window?"}
    H -- No --> I["Hidden from customer menu\n(time-restricted — e.g. lunch only)"]
    H -- Yes --> G

    C --> J["Admin sees all items\nregardless of status, sold-out, or time"]
    E --> J
    I --> J
```

---

## 4. Feature Documentation

### 4.1 Onboarding

**URL:** `/onboarding`  
**Access:** Public (unauthenticated)

A 4-step wizard that sets up a new restaurant account.

| Step | Fields | API Call |
| ---- | ------ | -------- |
| 1 · Account | Full name, Email, Password | `POST /api/auth/sign-up` |
| 2 · Restaurant | Logo (optional), Name, Cuisine, Price range, Address, Opening hours | `POST /api/restaurant` |
| 3 · Menu | Skip prompt (go to dashboard to add items) | — |
| 4 · Live | Confirmation + Go to dashboard | Redirect to `/admin/orders` |

**Notes:**
- Slug is auto-generated: `[restaurant-name]-[5char-nanoid]` (e.g. `quinta-xk3p2`) — immutable after creation
- Logo is uploaded to Supabase Storage bucket `menu-images` before form submission
- Session cookie is set on sign-up and updated with `restaurantId` after restaurant creation
- An `owner_restaurants` join-table row links the owner profile to the new restaurant

---

### 4.2 Menu Management

**URL:** `/admin/menu`  
**Access:** Admin only

3-column layout:

```
[ Categories ]  [ Item list ]  [ Item editor ]
```

**Categories (left panel)**
- "All items" shows every item regardless of category
- Click a category to filter the item list
- "+ Add category" creates a new one (Enter to confirm)
- Categories and items can be drag-reordered (PATCH `/menu/categories/reorder` / `items/reorder`)
- Delete a category via DELETE `/menu/categories/[id]`

**Item list (center panel)**
- Search bar filters by name in real time
- Each row: thumbnail, name, price, status badge, 30-day order count
- Click any row to open in the editor

**Item editor (right panel)**

| Field | Details |
| ----- | ------- |
| Image | Click to upload (JPG/PNG/WebP ≤ 5MB). Staged — saves on "Save changes". |
| Name | Text input |
| Price | Numeric input |
| Status | `Draft` (hidden) · `Live` (visible) · `Paused` (hidden) |
| Category | Dropdown of existing categories |
| Description | Textarea |
| Dietary tags | Multi-select labels (e.g. Vegan, Gluten-free) stored as JSON |
| Sold out | Toggle — shows "Sold out" badge on customer menu, item is non-orderable |
| Available from / to | Time window — e.g. `09:00`–`17:00` (null = always available) |
| Variants | Add size variants with optional price modifier. Saved immediately on add. |
| Extras | Add optional add-ons with fixed price. Saved immediately on add. |

**Item status flow:**

```
Draft ──► Live ──► Paused
  ▲                  │
  └──────────────────┘
```

Only `Live` items (that are not sold-out and within availability window) appear on the customer menu.

**AI Import shortcut:** The menu topbar has "Import via AI" which opens `/admin/menu/import`.

---

### 4.3 Tables & QR Codes

**URL:** `/admin/tables`  
**Access:** Admin only

**Creating a table:**
1. Click "+ Add table"
2. Enter table number and optional area (e.g. "Patio", "Bar")
3. A unique 12-character QR token is generated and stored

**QR code details:**
- Each table has a URL: `[domain]/q/[token]`
- `/q/[token]` resolves the token → `tableId` and redirects to `/menu/[slug]?table=[tableId]`
- The restaurant also has its own `qrToken` for a restaurant-level QR (no table context): `[domain]/q/r/[token]`

**Actions on selected table:**

| Action | What it does |
| ------ | ------------ |
| Print QR | Opens a new browser window with a branded print card, triggers `window.print()` |
| Download PNG | Serializes the SVG → 512×512 canvas → downloads as `table-[number]-qr.png` |
| Clear session | PATCH `/tables/[id]/clear` — marks table free, useful after guests leave |

**Floor grid view:** Table cards show status (free / active / reserved), seat count, area, active order count, time elapsed, and running total.

---

### 4.4 Live Orders (Admin)

**URL:** `/admin/orders`  
**Access:** Admin only

4-column kanban board that refreshes every 15 seconds.

```
[ Pending ]    [ Preparing ]    [ Ready ]    [ Delivered ]
```

**Order card shows:**
- Table number (display font) + area label
- Order number + time elapsed
- Line items with quantities, variant names, extras
- Kitchen notes (accent-colored callout)
- Total price
- Action button to advance to next status

**OVERDUE:** An order shows a red outline and `OVERDUE` chip if it has been in any non-delivered status for more than **20 minutes**.

**Status advancement:**

| From | Button | To |
| ---- | ------ | -- |
| Pending | Start → | Preparing |
| Preparing | Mark ready → | Ready |
| Ready | Delivered → | Delivered |

**Order statuses (full enum):** `pending` · `preparing` · `ready` · `delivered` · `refunded` · `cancelled`

---

### 4.5 Order History

**URL:** `/admin/orders/history`  
**Access:** Admin only

Paginated full-archive view of all past orders.

- Filter by status (pending / preparing / ready / delivered / refunded / cancelled)
- Search by order number or table
- Sorted newest-first
- Each row links to the full order detail (items, extras, totals, notes)
- Refund action available for delivered orders (POST `/orders/[id]/refund`)

---

### 4.6 Kitchen Display (Staff)

**URL:** `/staff/orders`  
**Access:** Staff + Admin roles

Identical kanban to the admin orders page but with:
- No admin sidebar
- Header: Wordmark + "Kitchen Display" label + active order count badge
- Mobile vibration (`navigator.vibrate(200)`) when a new order arrives
- Auto-polls every 10 seconds (shows only Pending / Preparing / Ready columns)

Staff log in at `/auth/login`. The session middleware redirects `staff` role users to `/staff/orders` instead of `/admin/orders`.

---

### 4.7 Analytics

**URL:** `/admin/analytics`  
**Access:** Admin only

All data is **real** — pulled from actual orders, comparing last 7 days vs the previous 7 days.

| Widget | Data source |
| ------ | ----------- |
| Revenue KPI | Sum of `orders.total` (last 7 days) vs prior 7 |
| Orders KPI | Count of orders (last 7 days) vs prior 7 |
| Avg ticket KPI | Revenue ÷ orders, compared to prior period |
| Peak hours bar | Today's orders bucketed by hour (11am–10pm, 12 buckets) |
| Top-selling items | `order_items` grouped by `menuItemName`, ordered by count, with 7-day trend sparkline |
| Watch list | Items that declined >10% in orders vs prior period |
| AI Insights card | `GET /analytics/insights` — placeholder or AI-generated suggestions |

**Sidebar "Tonight" summary:** Shows real `todayRevenue` and order count, refreshing every 60 seconds.

---

### 4.8 Staff Management

**URL:** `/admin/staff`  
**Access:** Admin only

**Inviting staff:**
1. Click "+ Invite staff" to open the invite panel
2. Fill in: Full name, Email, Temporary password, Role (Staff / Admin)
3. Submit → creates a Supabase Auth account + a `profiles` row linked to the restaurant

**Staff roles:**

| Role | Dashboard access | Kitchen access |
| ---- | ---------------- | -------------- |
| `admin` | Full `/admin/*` | Yes |
| `staff` | None (redirected) | `/staff/orders` only |

**Editing staff:**
- Click any row to open the edit panel
- Change role between `staff` and `admin`
- Remove staff (with confirmation dialog) — deletes Supabase Auth account + profile row

---

### 4.9 Settings

**URL:** `/admin/settings`  
**Access:** Admin only

**Restaurant profile section:**

| Field | Notes |
| ----- | ----- |
| Logo | Upload image (JPG/PNG/WebP, max 5MB). Shows 64×64 preview |
| Restaurant name | Displayed on customer welcome screen |
| URL slug | Read-only. Format: `/menu/[slug]` |
| Description | Short tagline displayed on customer welcome screen |
| Cuisine | Dropdown of cuisine types |
| Price range | $ / $$ / $$$ / $$$$ |
| Address | Shown on customer welcome screen footer |
| Opens / Closes | Time fields (24h or 12h) |
| Brand color | Hex color used on QR card branding |
| WhatsApp phone | International format (e.g. `14155552671`) — used for order notifications |

Click **Save changes** to update all fields in one PATCH call.

**Password section:**
1. Enter current password (verified against Supabase Auth)
2. Enter new password (min 8 characters)
3. Confirm new password (client-side match validation)
4. Click **Update password**

---

### 4.10 Customer Menu

**URL:** `/menu/[slug]?table=[tableId]`  
**Access:** Public (no login)

5-screen progressive flow rendered as a single-page SPA with screen state. An alternate standalone order-status page exists at `/order/[orderId]` (shareable URL).

#### Screen 1 — Welcome
- Restaurant name, table number (from `?table=`), open/closed badge
- Large serif greeting with restaurant tagline
- Metadata row: estimated wait · dietary tags · cuisine
- Single CTA: **View menu**

#### Screen 2 — Menu Browse
- Sticky header: wordmark + table label
- Horizontal scrollable pill category filter (includes "All")
- Item rows: name, description, price, dietary badges, sold-out overlay, thumbnail
- Empty state when category has no live items
- **Sticky cart bar** appears when cart has items — shows count badge and total

#### Screen 3 — Item Detail
- 260px image hero (or warm tinted placeholder if no image)
- Back arrow returns to menu
- Availability window shown if item is time-restricted
- Variants as selectable grid cards (required if present)
- Extras as a checked-row group with prices (optional)
- Sticky bottom bar: qty stepper (➖ / ➕) + **Add to order** button with running total

#### Screen 4 — Cart
- Header: "Your order" + table + item count
- Each line item: name + selected variant, extras listed below, price
- Per-item qty stepper and remove button
- "+ Add more items" returns to menu browse
- **Promo code field** — validates against `GET /public/promo/validate`; shows discount line when applied
- Kitchen notes textarea (allergies, timing, etc.)
- Totals card: subtotal → discount (if promo) → tax → total
- **Send to kitchen** — places the order

#### Screen 5 — Order Status
- Order number + table in mono header
- Serif "We've got it." heading
- 4-step vertical timeline with pulsing active dot
- Order summary card with totals
- **Order more** — resets and returns to menu browse
- **Call server** — visual confirmation button ("Server is on the way" for 4s)

---

### 4.11 Billing & Subscriptions

**URL:** `/admin/billing`  
**Access:** Admin only

Manages the restaurant's Stripe subscription.

**Plans:**

| Plan | Price | Features |
| ---- | ----- | -------- |
| Free | $0 | Core features — menu, orders, tables, staff |
| Pro | $89/mo | All Phase 2 features — AI import, WhatsApp, POS, promo codes |

**Flow:**
1. Admin views current plan and subscription status
2. Clicks "Upgrade" → POST `/billing/create-checkout` → Stripe-hosted checkout
3. On payment success, Stripe fires webhook to `/stripe/webhook` → DB updated
4. "Manage subscription" → POST `/billing/portal` → Stripe Customer Portal (cancel, update billing)

**Subscription status values:** `active` · `trialing` · `past_due` · `canceled`

---

### 4.12 Promo Codes

**URL:** `/admin/promo-codes`  
**Access:** Admin only

Create and manage discount codes for customer orders.

| Field | Details |
| ----- | ------- |
| Code | Alphanumeric string (e.g. `SUMMER20`) |
| Discount type | `percent` (0–100%) or `flat` (fixed $ off) |
| Amount | Percent value or flat dollar amount |
| Min order | Minimum cart total required |
| Max uses | Maximum redemptions (null = unlimited) |
| Expires at | Optional expiry timestamp |
| Active | Toggle to enable/disable |

**Customer flow:** Customer enters code in cart → POST `/public/promo/validate` → discount applied to totals card.

---

### 4.13 Square POS Integration

**URL:** `/admin/pos`  
**Access:** Admin only (Pro plan)

Connect a Square merchant account to Quinta.

**Setup:**
1. Enter Square access token + Location ID
2. POST `/pos/square/connect` creates a `pos_connections` row

**Sync menu from Square:**
- POST `/pos/square/sync-menu` — fetches Square catalog and imports items + categories into Quinta's menu

**Auto-push orders:**
- When `syncOrders = true`, every new customer order is automatically pushed to Square via POST `/pos/push-order`

**Disconnect:**
- POST `/pos/square/disconnect` sets `isActive = false`

---

### 4.14 WhatsApp Notifications

**URL:** `/admin/whatsapp`  
**Access:** Admin only

Connect a WhatsApp Business number to receive order notifications.

**Setup:**
1. Enter WhatsApp phone number (international format, e.g. `14155552671`) in Settings
2. Configure WhatsApp API token + Phone Number ID in environment variables
3. POST `/whatsapp/connect` saves the connection
4. POST `/whatsapp/send-test` sends a test message

**On new order:** The API calls the WhatsApp Business API to send an order summary message (table number, items, total) to the configured restaurant phone.

**Disconnect:** POST `/whatsapp/disconnect` removes the configuration.

---

### 4.15 AI Menu Import

**URL:** `/admin/menu/import`  
**Access:** Admin only (Pro plan)

Upload an existing paper menu (PDF or photo) and have Claude extract items, prices, and categories automatically.

**Flow:**
1. Admin uploads a PDF or image file
2. POST `/menu/ai-import` — file is processed (via Claude API or similar)
3. Extracted items are returned as a preview list
4. Admin reviews and confirms — items are created in the database

---

### 4.16 Multi-Restaurant Support

**Access:** Admin only

One owner account can create and manage multiple restaurant brands.

**Creating a second restaurant:**
- POST `/restaurant/create` — creates a new restaurant and links it via `owner_restaurants`

**Switching:**
- POST `/restaurant/switch` — updates the session `restaurantId`; all subsequent admin views scope to the new restaurant

**Listing all owned restaurants:**
- GET `/restaurants` — returns all restaurants linked to the current user via `owner_restaurants`

---

## 5. URL Structure

```
/                              → Redirect based on auth state
/auth/login                    → Sign-in page
/auth/forgot-password          → Request password-reset email
/auth/reset-password           → Set new password (from email link)
/onboarding                    → New restaurant setup (4 steps)

/admin/orders                  → Live orders kanban (Admin)
/admin/orders/history          → Full order history archive (Admin)
/admin/menu                    → Menu management (Admin)
/admin/menu/import             → AI menu import (Admin)
/admin/tables                  → Tables & QR codes (Admin)
/admin/analytics               → Analytics dashboard (Admin)
/admin/staff                   → Staff management (Admin)
/admin/settings                → Restaurant profile & settings (Admin)
/admin/billing                 → Subscription management (Admin)
/admin/pos                     → Square POS integration (Admin)
/admin/whatsapp                → WhatsApp notifications setup (Admin)
/admin/promo-codes             → Promo code management (Admin)

/staff/orders                  → Kitchen display (Staff)

/menu/[slug]                   → Customer menu (Public)
/order/[orderId]               → Standalone order status (Public)
/q/[token]                     → Per-table QR redirect
/landing                       → Marketing landing page (within main app)
```

---

## 6. API Reference

### Auth

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/api/auth/sign-up` | Create account + profile |
| POST | `/api/auth/sign-in` | Sign in, set session cookie |
| POST | `/api/auth/sign-out` | Clear session cookie |
| GET | `/api/auth/me` | Return current session user |
| POST | `/api/auth/change-password` | Verify current + set new password |
| POST | `/api/auth/forgot-password` | Send password-reset email via Supabase |
| POST | `/api/auth/reset-password` | Set new password using reset token |

### Restaurant

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/restaurant` | Get current restaurant (from session) |
| POST | `/api/restaurant` | Create restaurant during onboarding |
| PATCH | `/api/restaurant` | Update profile, logo, hours, brand color |
| POST | `/api/restaurant/create` | Create an additional restaurant (multi-tenant) |
| POST | `/api/restaurant/switch` | Switch active restaurant in session |
| GET | `/api/restaurants` | List all restaurants owned by current user |

### Menu

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/menu/categories` | List categories |
| POST | `/api/menu/categories` | Create category |
| PATCH | `/api/menu/categories/[id]` | Rename category |
| DELETE | `/api/menu/categories/[id]` | Delete category |
| POST | `/api/menu/categories/reorder` | Save new category sort order |
| GET | `/api/menu/items` | List items with variants + extras |
| POST | `/api/menu/items` | Create item |
| PATCH | `/api/menu/items/[id]` | Update item (name, price, status, image, dietary tags, sold-out, availability) |
| DELETE | `/api/menu/items/[id]` | Delete item |
| POST | `/api/menu/items/reorder` | Save new item sort order |
| POST | `/api/menu/items/[id]/variants` | Add variant |
| DELETE | `/api/menu/items/[id]/variants/[variantId]` | Remove variant |
| POST | `/api/menu/items/[id]/extras` | Add extra |
| DELETE | `/api/menu/items/[id]/extras/[extraId]` | Remove extra |
| POST | `/api/menu/ai-import` | Upload PDF/image → extract menu items via AI |

### Tables

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/tables` | List tables |
| POST | `/api/tables` | Create table (auto-generates QR token) |
| PATCH | `/api/tables/[id]` | Update table name/area |
| DELETE | `/api/tables/[id]` | Delete table |
| POST | `/api/tables/[id]/clear` | Clear table session (reset to free) |

### Orders (Admin)

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/orders` | List live orders with items |
| GET | `/api/orders/history` | Paginated order archive |
| GET | `/api/orders/stats` | Analytics stats (7-day real data) |
| PATCH | `/api/orders/[id]/status` | Advance order status |
| POST | `/api/orders/[id]/refund` | Refund an order |

### Staff

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/staff` | List staff (excluding self) |
| POST | `/api/staff` | Invite staff (create auth + profile) |
| PATCH | `/api/staff/[id]` | Update role or name |
| DELETE | `/api/staff/[id]` | Remove staff member |

### Analytics

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/orders/stats` | 7-day KPIs, peak hours, top items, watch list |
| GET | `/api/analytics/insights` | AI-generated insights (or placeholder) |

### Billing

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/billing/status` | Current subscription plan and status |
| POST | `/api/billing/create-checkout` | Create Stripe Checkout session |
| POST | `/api/billing/portal` | Create Stripe Customer Portal session |
| POST | `/api/stripe/checkout` | Stripe checkout handler |
| GET | `/api/stripe/success` | Post-checkout redirect handler |
| POST | `/api/stripe/webhook` | Stripe webhook receiver (subscription events) |

### Promo Codes

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/promo-codes` | List promo codes |
| POST | `/api/promo-codes` | Create promo code |
| PATCH | `/api/promo-codes/[id]` | Update / activate / deactivate |
| DELETE | `/api/promo-codes/[id]` | Delete promo code |

### POS (Square)

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/pos/square/status` | Connection status + last sync |
| POST | `/api/pos/square/connect` | Connect Square account |
| POST | `/api/pos/square/disconnect` | Disconnect Square |
| POST | `/api/pos/square/sync-menu` | Import catalog from Square |
| POST | `/api/pos/push-order` | Push a single order to Square |

### WhatsApp

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/whatsapp/status` | Connection status |
| POST | `/api/whatsapp/connect` | Save WhatsApp number + credentials |
| POST | `/api/whatsapp/disconnect` | Remove WhatsApp integration |
| POST | `/api/whatsapp/send-test` | Send a test notification |

### Upload

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/api/upload` | Upload image → Supabase Storage, returns `{ url }` |

### Public (No auth required)

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/public/menu/[slug]` | Restaurant + categories + live items |
| GET | `/api/public/table/[id]` | Table display name and area |
| GET | `/api/public/tables` | All tables for a restaurant (by slug) |
| POST | `/api/public/orders` | Place a customer order |
| GET | `/api/public/orders/[id]` | Get order status for polling |
| POST | `/api/public/promo/validate` | Validate and calculate promo code discount |

---

## 7. Database Schema

```
restaurants
  id · name · slug · qrToken · description
  cuisine · priceRange · logoUrl · brandColor
  address · opensAt · closesAt · isActive
  whatsappPhone
  stripeCustomerId · stripeSubscriptionId · stripePlan
  stripeStatus · stripeCurrentPeriodEnd · stripePriceId · trialEndsAt
  createdAt · updatedAt

profiles
  id (= Supabase auth UID) · fullName · email · role · restaurantId
  createdAt · updatedAt

owner_restaurants                         ← join table: admin → restaurants
  ownerId (→ profiles.id) · restaurantId (→ restaurants.id) · createdAt

restaurant_tables
  id · restaurantId · number · displayName · area · qrToken · isActive
  createdAt · updatedAt

menu_categories
  id · restaurantId · name · sortOrder
  createdAt · updatedAt

menu_items
  id · restaurantId · categoryId · name · description · price
  imageUrl · status (live|draft|paused) · sortOrder
  isSoldOut · dietaryTags (json array) · availableFrom · availableTo
  createdAt · updatedAt

item_variants
  id · itemId · name · priceAdjustment · sortOrder

item_extras
  id · itemId · name · price · sortOrder

orders
  id · orderNumber · restaurantId · tableId
  status (pending|preparing|ready|delivered|refunded|cancelled)
  kitchenNotes · subtotal · tax · total
  stripePaymentIntentId · placedAt · createdAt · updatedAt

order_items
  id · orderId · menuItemId · menuItemName (snapshot)
  variantId · variantName (snapshot) · quantity · unitPrice · totalPrice

order_item_extras
  id · orderItemId · extraId · extraName (snapshot) · price

promo_codes
  id · restaurantId · code · discountType (percent|flat) · amount
  minOrder · maxUses · usedCount · isActive · expiresAt · createdAt

pos_connections
  id · restaurantId · provider (square|toast|lightspeed)
  accessToken · locationId · merchantId · locationName
  isActive · syncOrders · lastMenuSyncAt · createdAt · updatedAt
```

**Key design decisions:**
- `menuItemName` and `variantName` are snapshotted at order time so renaming items doesn't break order history
- `qrToken` is a 12-character nanoid — short enough for a QR code, unguessable
- `slug` is `[name]-[5char-nanoid]` to guarantee uniqueness across tenants — immutable after creation
- All queries are scoped to `restaurantId` — no cross-tenant data leakage
- `owner_restaurants` join table allows one profile to own multiple restaurants
- `orders.status` enum includes `refunded` and `cancelled` beyond the standard kanban states
- `menu_items.dietaryTags` stored as JSON array (e.g. `["vegan", "gluten-free"]`)

---

## 8. Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Inline styles + CSS custom properties (no Tailwind at runtime) |
| Database | PostgreSQL via Supabase |
| ORM | Drizzle ORM |
| Auth | Supabase Auth + iron-session v8 (session cookie) |
| File storage | Supabase Storage (`menu-images` bucket) |
| Data fetching | TanStack Query v5 (React Query) |
| HTTP client | Axios |
| Payments | Stripe (subscriptions + webhooks) |
| Messaging | WhatsApp Business API |
| POS | Square API |
| QR rendering | `qrcode.react` (SVG output) |
| Fonts | IBM Plex Sans (UI) · IBM Plex Serif (headings) · IBM Plex Mono (codes/prices) · Instrument Serif (wordmark) |
| Hosting | Vercel (recommended) |
| Migrations | `drizzle-kit generate` / `drizzle-kit migrate` |

### Monorepo

| App | Port | Description |
| --- | ---- | ----------- |
| `apps/main` | 3000 | Core SaaS — admin, customer, kitchen, all APIs |
| `apps/landing` | 3001 | Marketing landing page (Mesa brand) |
| `apps/blog` | 3002 | Blog (Next.js + Strapi CMS) |

### Environment Variables

```env
# apps/main/.env.local

# Database
DATABASE_URL=postgresql://...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Session
SESSION_SECRET=32-char-random-string

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_PRO_PRICE_ID=price_...

# WhatsApp Business API
WHATSAPP_API_TOKEN=...
WHATSAPP_PHONE_NUMBER_ID=...
```

### Key Commands

```bash
# Development
pnpm dev              # Main app  (localhost:3000)
pnpm dev:landing      # Landing   (localhost:3001)
pnpm dev:blog         # Blog      (localhost:3002)

# Production build
pnpm build            # Main app
pnpm build:landing    # Landing page
pnpm build:blog       # Blog

# Database
pnpm db:generate      # Generate Drizzle migration from schema changes
pnpm db:migrate       # Run pending migrations against DATABASE_URL
```

---

## Phase 2 Completion Status

| Feature | Status |
| ------- | ------ |
| Stripe subscriptions (free/pro) | ✅ Built |
| AI menu import (Claude) | ✅ Built |
| WhatsApp order notifications | ✅ Built |
| Square POS integration | ✅ Built |
| Promo codes | ✅ Built |
| Order refunds | ✅ Built |
| Order history archive | ✅ Built |
| Multi-restaurant per owner | ✅ Built |
| Password reset flow | ✅ Built |
| Table session clearing | ✅ Built |
| Menu item scheduling | ✅ Built |
| Dietary tags + sold-out flag | ✅ Built |
| Drag-to-reorder categories & items | ✅ Built |
| Supabase Realtime (replace polling) | Planned |
| Custom subdomains | Planned |
| Multi-location (branches) | Planned |
| Toast / Lightspeed POS | Planned |
| AI food photo enhancement | Planned |
