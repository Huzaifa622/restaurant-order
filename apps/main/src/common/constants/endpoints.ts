export const ENDPOINTS = {
  AUTH: {
    SIGN_IN: { METHOD: "POST", URL: "/auth/sign-in" },
    SIGN_OUT: { METHOD: "POST", URL: "/auth/sign-out" },
    ME: { METHOD: "GET", URL: "/auth/me" },
  },

  RESTAURANT: {
    GET: { METHOD: "GET", URL: "/restaurant" },
    UPDATE: { METHOD: "PATCH", URL: "/restaurant" },
    UPLOAD_LOGO: { METHOD: "POST", URL: "/restaurant/logo" },
  },

  MENU: {
    CATEGORIES: {
      LIST: { METHOD: "GET", URL: "/menu/categories" },
      CREATE: { METHOD: "POST", URL: "/menu/categories" },
      UPDATE: (id: string) => ({ METHOD: "PATCH", URL: `/menu/categories/${id}` }),
      DELETE: (id: string) => ({ METHOD: "DELETE", URL: `/menu/categories/${id}` }),
    },
    ITEMS: {
      LIST: { METHOD: "GET", URL: "/menu/items" },
      CREATE: { METHOD: "POST", URL: "/menu/items" },
      UPDATE: (id: string) => ({ METHOD: "PATCH", URL: `/menu/items/${id}` }),
      DELETE: (id: string) => ({ METHOD: "DELETE", URL: `/menu/items/${id}` }),
      UPLOAD_IMAGE: (id: string) => ({ METHOD: "POST", URL: `/menu/items/${id}/image` }),
    },
    VARIANTS: {
      CREATE: (itemId: string) => ({ METHOD: "POST", URL: `/menu/items/${itemId}/variants` }),
      UPDATE: (itemId: string, id: string) => ({ METHOD: "PATCH", URL: `/menu/items/${itemId}/variants/${id}` }),
      DELETE: (itemId: string, id: string) => ({ METHOD: "DELETE", URL: `/menu/items/${itemId}/variants/${id}` }),
    },
    EXTRAS: {
      CREATE: (itemId: string) => ({ METHOD: "POST", URL: `/menu/items/${itemId}/extras` }),
      UPDATE: (itemId: string, id: string) => ({ METHOD: "PATCH", URL: `/menu/items/${itemId}/extras/${id}` }),
      DELETE: (itemId: string, id: string) => ({ METHOD: "DELETE", URL: `/menu/items/${itemId}/extras/${id}` }),
    },
  },

  TABLES: {
    LIST: { METHOD: "GET", URL: "/tables" },
    CREATE: { METHOD: "POST", URL: "/tables" },
    UPDATE: (id: string) => ({ METHOD: "PATCH", URL: `/tables/${id}` }),
    DELETE: (id: string) => ({ METHOD: "DELETE", URL: `/tables/${id}` }),
  },

  ORDERS: {
    LIST: { METHOD: "GET", URL: "/orders" },
    UPDATE_STATUS: (id: string) => ({ METHOD: "PATCH", URL: `/orders/${id}/status` }),
    STATS: { METHOD: "GET", URL: "/orders/stats" },
  },

  STAFF: {
    LIST: { METHOD: "GET", URL: "/staff" },
    INVITE: { METHOD: "POST", URL: "/staff" },
    REMOVE: (id: string) => ({ METHOD: "DELETE", URL: `/staff/${id}` }),
  },

  // Public routes — no auth required
  PUBLIC: {
    TABLE: (token: string) => ({ METHOD: "GET", URL: `/public/table/${token}` }),
    MENU: (restaurantId: string) => ({ METHOD: "GET", URL: `/public/menu/${restaurantId}` }),
    ORDER_CREATE: { METHOD: "POST", URL: "/public/orders" },
    ORDER_STATUS: (id: string) => ({ METHOD: "GET", URL: `/public/orders/${id}` }),
  },
} as const;
