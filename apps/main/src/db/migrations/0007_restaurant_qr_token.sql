ALTER TABLE "restaurants" ADD COLUMN IF NOT EXISTS "qr_token" text;--> statement-breakpoint
UPDATE "restaurants" SET "qr_token" = substr(md5(random()::text || id::text), 1, 12) WHERE "qr_token" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "restaurants_qr_token_unique" ON "restaurants" ("qr_token");
