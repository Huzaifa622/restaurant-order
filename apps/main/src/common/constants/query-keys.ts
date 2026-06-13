export const QUERY_KEYS = {
  AUTH: {
    ME: ["auth", "me"] as const,
  },

  RESTAURANT: {
    ME: ["restaurant", "me"] as const,
  },

  MENU: {
    CATEGORIES: ["menu", "categories"] as const,
    ITEMS: ["menu", "items"] as const,
    ITEM: (id: string) => ["menu", "item", id] as const,
  },

  TABLES: {
    LIST: ["tables"] as const,
  },

  ORDERS: {
    LIST: ["orders", "list"] as const,
    STATS: ["orders", "stats"] as const,
    HISTORY: (from: string, to: string, q: string) => ["orders", "history", from, to, q] as const,
  },

  STAFF: {
    LIST: ["staff"] as const,
  },

  BILLING: {
    STATUS: ["billing", "status"] as const,
  },

  PUBLIC: {
    TABLE: (token: string) => ["public", "table", token] as const,
    MENU: (restaurantId: string) => ["public", "menu", restaurantId] as const,
    ORDER: (id: string) => ["public", "order", id] as const,
  },
} as const;
