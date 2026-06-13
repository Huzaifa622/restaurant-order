-- Add availability scheduling to menu items
-- available_from / available_to are "HH:MM" 24-hr strings, NULL = always available

ALTER TABLE "menu_items"
  ADD COLUMN IF NOT EXISTS "available_from" text,
  ADD COLUMN IF NOT EXISTS "available_to"   text;
