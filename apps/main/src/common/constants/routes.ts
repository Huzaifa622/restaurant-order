export const ROUTES = {
  HOME: "/",
  AUTH: {
    LOGIN: "/auth/login",
    ONBOARDING: "/onboarding",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
  },
  ADMIN: {
    HOME: "/admin",
    ORDERS: "/admin/orders",
    ORDERS_HISTORY: "/admin/orders/history",
    MENU: "/admin/menu",
    TABLES: "/admin/tables",
    ANALYTICS: "/admin/analytics",
    STAFF: "/admin/staff",
    MENU_IMPORT: "/admin/menu/import",
    PROMO_CODES: "/admin/promo-codes",
    WHATSAPP: "/admin/whatsapp",
    POS: "/admin/pos",
    BILLING: "/admin/billing",
    SETTINGS: "/admin/settings",
  },
  STAFF: {
    HOME: "/staff",
    ORDERS: "/staff/orders",
  },
  CUSTOMER: {
    QR_ENTRY: (token: string) => `/q/${token}`,
    MENU: (slug: string) => `/menu/${slug}`,
  },
} as const;
