CREATE TABLE IF NOT EXISTS "owner_restaurants" (
	"owner_id" uuid NOT NULL,
	"restaurant_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "owner_restaurants_owner_id_restaurant_id_pk" PRIMARY KEY("owner_id","restaurant_id")
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_restaurants" ADD CONSTRAINT "owner_restaurants_owner_id_profiles_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_restaurants" ADD CONSTRAINT "owner_restaurants_restaurant_id_restaurants_id_fk" FOREIGN KEY ("restaurant_id") REFERENCES "public"."restaurants"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;