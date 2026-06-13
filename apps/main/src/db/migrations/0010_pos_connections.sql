-- POS integration connections per restaurant
-- Supports Square (and future Toast / Lightspeed) via the provider column.

CREATE TABLE IF NOT EXISTS "pos_connections" (
  "id"                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "restaurant_id"     uuid NOT NULL REFERENCES "restaurants"("id") ON DELETE CASCADE,
  "provider"          text NOT NULL DEFAULT 'square',
  "access_token"      text NOT NULL,
  "location_id"       text NOT NULL,
  "merchant_id"       text,
  "location_name"     text,
  "is_active"         boolean NOT NULL DEFAULT true,
  "sync_orders"       boolean NOT NULL DEFAULT true,
  "last_menu_sync_at" timestamptz,
  "created_at"        timestamptz NOT NULL DEFAULT now(),
  "updated_at"        timestamptz NOT NULL DEFAULT now(),
  UNIQUE ("restaurant_id", "provider")
);
