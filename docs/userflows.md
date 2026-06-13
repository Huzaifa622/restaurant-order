# Quinta — User Flow Diagrams

All flows rendered as Mermaid diagrams. Open in any Mermaid-compatible viewer (GitHub, VS Code Mermaid Preview, etc.).

---

## Table of Contents

1. [Customer Ordering Flow](#1-customer-ordering-flow)
2. [Authentication & Login](#2-authentication--login)
3. [Restaurant Onboarding](#3-restaurant-onboarding)
4. [Live Orders Dashboard (Admin)](#4-live-orders-dashboard-admin)
5. [Menu Management](#5-menu-management)
6. [Tables & QR Code Management](#6-tables--qr-code-management)
7. [WhatsApp Setup](#7-whatsapp-setup)
8. [Promo Code Management](#8-promo-code-management)
9. [Settings](#9-settings)
10. [Analytics & AI Insights](#10-analytics--ai-insights)
11. [Staff Management](#11-staff-management)
12. [Kitchen Display (Staff)](#12-kitchen-display-staff)

---

## 1. Customer Ordering Flow

Entry point: customer scans a QR code → `/menu/[slug]?table=[id]`

```mermaid
flowchart TD
    A([Customer scans QR code]) --> B[GET /public/menu/slug]
    B --> C{Restaurant found?}
    C -- No --> ERR1["Error: Menu not found"]
    C -- Yes --> D{Restaurant open?}
    D -- No --> CLOSED["Closed screen - shows hours"]
    D -- Yes --> E["Welcome screen - table greeting, avg time, veg options"]

    E --> F["Menu browse - category pill bar, item grid"]
    F --> G{Item tapped}
    G --> H["Item detail - image, description, calories, time"]

    H --> I{Has variants?}
    I -- Yes --> J["Select variant - required, segmented control"]
    I -- No --> K
    J --> K{Add extras?}
    K -- Yes --> L["Check extras - optional priced add-ons"]
    K -- No --> M
    L --> M["Adjust quantity - stepper"]
    M --> N["Add to cart - sticky add bar with running total"]

    N --> F
    F --> O{View cart}
    O --> P["Cart screen - line items, notes, email"]

    P --> Q{Apply promo code?}
    Q -- Yes --> R["POST /public/promo/validate"]
    R --> S{Valid?}
    S -- No --> T["Show error - invalid, expired, or min order not met"]
    T --> P
    S -- Yes --> U["Green promo chip - discount applied to total"]
    U --> P
    Q -- No --> V

    P --> V{Payment method}
    V -- Pay at table --> W[POST /public/orders]
    V -- Pay now via Stripe --> X[POST /stripe/checkout]
    X --> Y[Stripe Checkout page]
    Y --> Z{Payment result}
    Z -- Success --> AA["GET /stripe/success - order created, notifications fired"]
    Z -- Cancel or Fail --> P

    W --> AB["Order placed - polls GET /public/orders/id every 10s"]
    AA --> AB

    AB --> AC["Order status screen - 4-step timeline"]
    AC --> AD{Status updates}
    AD -- pending --> AC
    AD -- preparing --> AC
    AD -- ready --> AC
    AD -- delivered --> AE([Order complete])
```

---

## 2. Authentication & Login

Entry point: `/auth/login`

```mermaid
flowchart TD
    A([User visits /auth/login]) --> B["Login form - email and password"]
    B --> C[POST /auth/sign-in]
    C --> D{Response}

    D -- Invalid credentials --> E["Show error message"]
    E --> B

    D -- needsOnboarding: true --> F["Redirect to /onboarding"]
    D -- role: staff --> G["Redirect to /staff/orders"]
    D -- role: owner or admin --> H["Redirect to /admin/orders"]

    H --> I([Admin dashboard])
    G --> J([Kitchen display])
    F --> K([Onboarding wizard])
```

---

## 3. Restaurant Onboarding

Entry point: `/onboarding` — reached after first sign-up or if `needsOnboarding: true`

```mermaid
flowchart TD
    A([Start onboarding]) --> S1

    subgraph S1 [Step 1 - Account]
        B["Full name, Email, Password inputs"]
        B --> C{Fields valid?}
        C -- No --> B
        C -- Yes --> D[POST /auth/sign-up]
        D --> E{Success?}
        E -- Error --> F["Show error - stay on step 1"]
        F --> B
        E -- Yes --> NEXT1[Continue]
    end

    NEXT1 --> S2

    subgraph S2 [Step 2 - Restaurant]
        G["Logo upload, Name, Cuisine, Price range, Address, Hours"]
        G --> H{Logo uploaded?}
        H -- Yes --> I["POST /api/upload - enhanced WebP URL"]
        I --> G
        H -- Skip --> J
        G --> J{Name filled?}
        J -- No --> G
        J -- Yes --> K[POST /restaurant - create restaurant record]
        K --> L{Success?}
        L -- Error --> M["Show error - stay on step 2"]
        M --> G
        L -- Yes --> NEXT2[Continue]
    end

    NEXT2 --> S3

    subgraph S3 [Step 3 - Menu hint]
        N["Informational screen - add menu items now or later"]
        N --> NEXT3[Continue]
    end

    NEXT3 --> S4

    subgraph S4 [Step 4 - Go live]
        O["Congratulations screen - links to menu, tables, orders"]
        O --> P[Go to dashboard]
    end

    P --> Q([Redirect to /admin/orders])
```

---

## 4. Live Orders Dashboard (Admin)

Entry point: `/admin/orders` — polls every 60 s, Supabase Realtime for instant updates

```mermaid
flowchart TD
    A([Admin opens orders page]) --> B["GET /orders - all orders for restaurant"]
    B --> C["Kanban board - Pending, Preparing, Ready, Delivered"]

    C --> D{New order arrives via Realtime or poll}
    D --> E[Card appears in Pending column]
    E --> F{"Order age > 20 min?"}
    F -- Yes --> G["OVERDUE badge - red glow on card"]
    F -- No --> H[Normal card styling]

    G --> I{Admin searches?}
    H --> I
    I -- Yes --> J["Filter by order, table, area"]
    I -- No --> K[ ]

    J --> L{Admin clicks action button}
    K --> L

    L -- Pending to Preparing --> M["PATCH /orders/id/status - status: preparing"]
    L -- Preparing to Ready --> N["PATCH /orders/id/status - status: ready"]
    L -- Ready to Delivered --> O["PATCH /orders/id/status - status: delivered"]

    M --> P["Invalidate orders cache - card moves to next column"]
    N --> P
    O --> P
    P --> C

    C --> Q{Admin clicks History link}
    Q --> R(["/admin/orders/history - paginated archive"])
```

---

## 5. Menu Management

Entry point: `/admin/menu`

```mermaid
flowchart TD
    A([Admin opens menu page]) --> B["GET /menu/categories and GET /menu/items"]
    B --> C["3-column layout - Categories, Items, Editor"]

    subgraph CAT [Column 1 - Categories]
        C --> D{Add category?}
        D -- Yes --> E["Type name - POST /menu/categories"]
        E --> F[Category appears in list]
        D -- No --> G{Reorder?}
        G -- Yes --> H["Move up/down - PUT /menu/categories/reorder"]
        G -- No --> II{Delete?}
        II -- Yes --> J[DELETE /menu/categories/id]
    end

    subgraph ITEMS [Column 2 - Items table]
        C --> K{Filter by category or search}
        K --> L[Filtered items list]
        L --> MM{New item?}
        MM -- Yes --> N["POST /menu/items - draft created, auto-selected in editor"]
        MM -- No --> OO{Toggle sold out?}
        OO -- Yes --> PP["PATCH /menu/items/id - isSoldOut: true or false"]
        OO -- No --> QQ{Delete item?}
        QQ -- Yes --> RR[DELETE /menu/items/id]
    end

    subgraph EDITOR [Column 3 - Item editor]
        C --> S{Item selected?}
        S -- No --> T["Empty state"]
        S -- Yes --> U["Editor panel - Image, Name, Price, Status, Category, Description, Tags"]

        U --> V{Upload image?}
        V -- Yes --> W[POST /api/upload - Sharp enhances to WebP]
        W --> X{Enhanced?}
        X -- Yes --> Y["Show AI ENHANCED badge"]
        X -- No --> U
        Y --> U

        U --> Z{Edit field?}
        Z --> AA["setEditDirty true - Save button enabled"]

        AA --> AB{Save changes?}
        AB -- Yes --> AC[PATCH /menu/items/id - all fields]
        AC --> U

        U --> AD{Add variant?}
        AD -- Yes --> AE["Name and price - POST /menu/items/id/variants"]
        AE --> U

        U --> AF{Add extra?}
        AF -- Yes --> AG["Name and price - POST /menu/items/id/extras"]
        AG --> U
    end

    C --> AH{AI Import?}
    AH -- Yes --> AI(["/admin/menu/import - PDF or text, AI parse, review, bulk save"])
```

---

## 6. Tables & QR Code Management

Entry point: `/admin/tables`

```mermaid
flowchart TD
    A([Admin opens tables page]) --> B["GET /tables and GET /restaurant - brandColor, logoUrl, name"]
    B --> C["Floor grid - table cards with mini QR, status, seats"]

    C --> D{Area filter selected?}
    D -- Yes --> E[Filter cards by area]
    D -- No --> C

    C --> F{New table?}
    F -- Yes --> G["Inline form - Number, Area, Seats"]
    G --> H["POST /tables - auto-generates QR token"]
    H --> I["New table auto-selected - QR panel opens"]

    C --> J{Table card clicked?}
    J --> K["QR detail panel - large QR, copy token, edit fields"]

    K --> L{Edit name, seats, or area?}
    L -- Yes --> M[setEditDirty true]
    M --> N["PATCH /tables/id - displayName, seats, area"]
    N --> K

    K --> O{Download QR?}
    O -- Yes --> P["SVG to Canvas to PNG blob - download file"]

    K --> Q{Print QR?}
    Q -- Yes --> R["Build branded HTML - brandColor header, logo, table label, QR"]
    R --> S["window.open - window.print with 800ms delay for font load"]

    K --> T{Delete table?}
    T -- Yes --> U[DELETE /tables/id]
    U --> V["Panel closes - grid refreshes"]
```

---

## 7. WhatsApp Setup

Entry point: `/admin/whatsapp`

```mermaid
flowchart TD
    A([Admin opens WhatsApp page]) --> B["GET /whatsapp/status - poll every 3s"]
    B --> C{Current status?}

    C -- disconnected --> D["Show Connect button - no QR visible"]
    D --> E{Admin clicks Connect?}
    E -- No --> D
    E -- Yes --> F["POST /whatsapp/connect - Baileys starts in background"]
    F --> G[Status changes to connecting]

    G --> H[Poll GET /whatsapp/status]
    H --> I{QR string received?}
    I -- No --> J["Spinner: Generating QR code"]
    J --> H
    I -- Yes --> K["QRCode.toDataURL - render QR image, refreshes every 30s"]

    K --> L["Instructions - Open WhatsApp, Linked Devices, Scan"]
    L --> M{User scans QR on phone?}
    M -- Not scanned or expired --> N[New QR generated by Baileys]
    N --> K
    M -- Yes --> O[Status changes to connected]

    O --> P["Green connected state - test message section visible"]

    P --> Q{Send test message?}
    Q -- Yes --> R["Enter phone number - digits only"]
    R --> S[POST /whatsapp/send-test]
    S --> TT{Sent?}
    TT -- Yes --> U["Test message sent!"]
    TT -- Error --> V["Show error - check phone format"]

    P --> W{Disconnect?}
    W -- Yes --> X["POST /whatsapp/disconnect - logout, clear auth files"]
    X --> D

    subgraph NOTIFY [On every new order]
        Y["Order placed via /public/orders or /stripe/success"]
        Y --> Z{"WA connected and whatsappPhone set?"}
        Z -- Yes --> AA["sendWhatsAppMessage - order, table, items, total"]
        Z -- No --> AB[Skip silently]
    end
```

---

## 8. Promo Code Management

Entry point: `/admin/promo-codes`

```mermaid
flowchart TD
    A([Admin opens promo codes page]) --> B[GET /promo-codes]
    B --> C{Any codes?}

    C -- No --> D["Empty state - no promo codes yet"]
    D --> E{Create first?}
    E -- Yes --> FORM

    C -- Yes --> F["Table view - Code, Discount, Min order, Uses, Expires, Status"]

    F --> G{Action?}

    G -- New code --> FORM
    G -- Edit code --> EDITFORM
    G -- Toggle active --> H["PATCH /promo-codes/id - isActive: boolean"]
    H --> F
    G -- Delete --> I["Confirm - DELETE /promo-codes/id"]
    I --> F

    subgraph FORM [Create or Edit form panel]
        J["Code, Discount type: percent or fixed, Amount, Min order, Max uses, Expiry"]
        J --> K{Code and amount filled?}
        K -- No --> L["Validation error"]
        L --> J
        K -- Yes --> MM{Creating or editing?}
        MM -- Create --> N[POST /promo-codes]
        MM -- Edit --> O[PATCH /promo-codes/id]
        N --> PP{Success?}
        O --> PP
        PP -- Error --> Q["Show error in form"]
        Q --> J
        PP -- Yes --> R["Form closes - list refetches"]
    end

    EDITFORM --> FORM

    subgraph VALIDATE [Customer applies promo at cart]
        S["POST /public/promo/validate - code, restaurantId, subtotal"]
        S --> T{Valid?}
        T -- isActive false --> U["Invalid"]
        T -- expired --> VV["Expired"]
        T -- subtotal below minOrder --> W["Min order not met"]
        T -- usedCount at or above maxUses --> X["Usage limit reached"]
        T -- All pass --> Y["Return discountAmount - cart applies discount"]
    end
```

---

## 9. Settings

Entry point: `/admin/settings`

```mermaid
flowchart TD
    A([Admin opens settings]) --> B["GET /restaurant - populate all fields"]

    B --> SEC1
    B --> SEC2
    B --> SEC3

    subgraph SEC1 [Restaurant Info]
        C["Name, Slug (readonly), Cuisine, Price range, Address, Hours, Brand color, WhatsApp phone"]
        C --> D{Upload logo?}
        D -- Yes --> E["POST /api/upload - enhanced WebP"]
        E --> F[Preview updates]
        F --> C
        C --> G{Save changes?}
        G -- Yes --> H["PATCH /restaurant - all fields including brandColor, whatsappPhone"]
        H --> I{Success?}
        I -- Yes --> J["Saved! shown for 2s"]
        I -- Error --> K["Show error"]
    end

    subgraph SEC2 [Availability]
        L["Open / Closed toggle switch"]
        L --> M{Toggled?}
        M -- Yes --> N["Optimistic update UI - PATCH /restaurant isActive: boolean"]
        N --> O{Success?}
        O -- No --> P[Revert toggle to previous state]
        O -- Yes --> L
    end

    subgraph SEC3 [Password]
        Q["Current password, New password, Confirm password"]
        Q --> R{Passwords match?}
        R -- No --> S["Passwords do not match"]
        S --> Q
        R -- Yes --> TT[POST /auth/change-password]
        TT --> U{Success?}
        U -- Error --> V["Show API error"]
        V --> Q
        U -- Yes --> W["Fields cleared - Password updated shown for 2.5s"]
    end
```

---

## 10. Analytics & AI Insights

Entry point: `/admin/analytics`

```mermaid
flowchart TD
    A([Admin opens analytics]) --> B["GET /orders/stats?days=7 and GET /analytics/insights"]

    B --> C{Stats loaded?}
    C -- Error --> D["Fallback to mock data - page still renders"]
    C -- Yes --> E["KPI row - Revenue, Orders, Avg ticket, Repeat rate with sparklines"]

    E --> F{Range changed?}
    F -- Today --> G["GET /orders/stats?days=1 - re-render KPI and peak hours"]
    F -- 7 days --> G
    F -- 30 days --> G
    G --> E

    B --> H{"Insights cached under 1 hour?"}
    H -- Yes --> I["Return cached insights - show CACHED label"]
    H -- No --> J["Fetch real order data - 14-day window"]
    J --> K{"Enough data - 3 or more orders?"}
    K -- No --> L["Return: not enough data yet"]
    K -- Yes --> M["Build prompt with top items, declining items, peak hour, revenue change"]
    M --> N["POST to Ollama AI - temperature 0.4, max 512 tokens"]
    N --> O{AI responds?}
    O -- Error --> P["Return 500 - UI shows retry message"]
    O -- Yes --> Q["Parse JSON array of 3 insights - type: opportunity, warning, or tip"]
    Q --> R["Cache result for 1 hour - return to client"]

    I --> S["AI Insights card - dark background, coloured dot per type"]
    R --> S
    L --> S

    S --> TT{Refresh clicked?}
    TT -- Yes --> U["GET /analytics/insights?refresh=1 - bypass cache, new AI call"]
    U --> S

    E --> V["Peak hours bar chart - order volume by hour"]
    E --> W["Top-selling items table with mini sparkline trends"]
    E --> X["Watch list - declining items with percent badge"]
```

---

## 11. Staff Management

Entry point: `/admin/staff`

```mermaid
flowchart TD
    A([Admin opens staff page]) --> B[GET /staff]
    B --> C{Any staff?}

    C -- No --> D["Empty state - no staff members yet"]
    D --> E{Add first member?}
    E -- Yes --> INVITE

    C -- Yes --> F["Staff table - Name, Email, Role badge, Joined date"]

    F --> G{Action?}
    G -- Add member --> INVITE
    G -- Click row --> EDIT

    subgraph INVITE [Invite panel]
        H["Full name, Email, Temp password, Role: Staff or Admin"]
        H --> I{All fields filled?}
        I -- No --> J["Validation error"]
        J --> H
        I -- Yes --> K["POST /staff - email, password, fullName, role"]
        K --> L{Success?}
        L -- Error --> M["Show error in form"]
        M --> H
        L -- Yes --> N["Form closes - list refetches"]
    end

    subgraph EDIT [Edit panel]
        O["Avatar, Name, Email, Role select dropdown, Login instructions"]
        O --> P{Role changed?}
        P -- Yes --> Q[Save role button enabled]
        Q --> R["PATCH /staff/id - role: newRole"]
        R --> O
        P -- No --> O
        O --> S{Delete member?}
        S -- Yes --> T[Confirm dialog]
        T --> U[DELETE /staff/id]
        U --> V["Panel closes - list refetches"]
    end
```

---

## 12. Kitchen Display (Staff)

Entry point: `/staff/orders` — polls every 10 s

```mermaid
flowchart TD
    A([Staff opens kitchen display]) --> B["GET /orders - refetchInterval 10s"]
    B --> C["3-column kanban - Pending, Preparing, Ready"]

    C --> D{New pending order arrives?}
    D -- Yes --> E["navigator.vibrate - mobile alert"]
    E --> F[Card appears in Pending]
    D -- No --> C

    F --> G{"Order age > 5 min in Pending?"}
    G -- Yes --> H["Red border - OVERDUE styling"]
    G -- No --> II[Normal card]

    H --> J["Card shows: Order, Table, Age, Items, Extras, Notes, Total"]
    II --> J

    J --> K{Staff action?}

    K -- Click card --> L["Full detail modal - items, prices, notes, total"]
    L --> M{Click status button in modal?}
    M -- Yes --> N[PATCH /orders/id/status]
    N --> O["Modal closes - order moves column"]

    K -- Click action button on card --> N

    C --> PP{Column buttons}
    PP -- Pending: Start preparing --> Q["PATCH status: preparing"]
    PP -- Preparing: Mark ready --> R["PATCH status: ready"]
    PP -- Ready: Mark delivered --> S["PATCH status: delivered"]

    Q --> T["Invalidate orders cache - column counts update"]
    R --> T
    S --> T
    T --> C

    C --> U{Sign out?}
    U -- Yes --> V[POST /auth/sign-out]
    V --> W([Redirect to /auth/login])
```

---

## Flow Relationships

```mermaid
flowchart LR
    subgraph CUSTOMER [Customer]
        CF([Scan QR])
        CF --> MENU[Menu browse]
        MENU --> CART[Cart and payment]
        CART --> STATUS[Order status]
    end

    subgraph ADMIN [Restaurant Admin]
        LOGIN([Login]) --> DASH[Live orders]
        LOGIN --> MENUADM[Menu mgmt]
        LOGIN --> TABLES[Tables and QR]
        LOGIN --> ANALYTICS[Analytics]
        LOGIN --> STAFF[Staff]
        LOGIN --> SETTINGS[Settings]
        LOGIN --> WA[WhatsApp]
        LOGIN --> PROMO[Promo codes]
        MENUADM --> IMPORT[AI menu import]
    end

    subgraph KITCHEN [Kitchen Staff]
        KLOGIN([Login]) --> KDS[Kitchen display]
    end

    CART -- order created --> DASH
    DASH -- status update --> STATUS
    WA -- order notification --> WA2([Chef phone])
    TABLES -- QR printed --> CF
    PROMO -- discount code --> CART
```

---

*Last updated: 2026-05-26 - Quinta Restaurant QR Ordering SaaS*
