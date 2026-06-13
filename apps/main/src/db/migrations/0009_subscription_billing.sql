-- SaaS subscription billing fields on restaurants
-- Stores Stripe customer / subscription state per restaurant.

ALTER TABLE "restaurants"
  ADD COLUMN IF NOT EXISTS "stripe_customer_id"       text,
  ADD COLUMN IF NOT EXISTS "stripe_subscription_id"   text,
  ADD COLUMN IF NOT EXISTS "stripe_plan"              text DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS "stripe_status"            text,
  ADD COLUMN IF NOT EXISTS "stripe_current_period_end" timestamptz,
  ADD COLUMN IF NOT EXISTS "stripe_price_id"          text,
  ADD COLUMN IF NOT EXISTS "trial_ends_at"            timestamptz;
