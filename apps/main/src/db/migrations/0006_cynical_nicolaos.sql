ALTER TYPE "public"."order_status" ADD VALUE 'refunded';--> statement-breakpoint
ALTER TYPE "public"."order_status" ADD VALUE 'cancelled';--> statement-breakpoint
ALTER TABLE "restaurant_tables" ADD COLUMN "is_occupied" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "restaurant_tables" ADD COLUMN "occupied_since" timestamp;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "stripe_payment_intent_id" text;