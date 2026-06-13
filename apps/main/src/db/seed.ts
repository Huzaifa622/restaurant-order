import { db } from "./index";
import { sql } from "drizzle-orm";

async function seed() {
  console.log("Enabling RLS on all tables...");

  const tables = [
    "restaurants",
    "profiles",
    "restaurant_tables",
    "menu_categories",
    "menu_items",
    "item_variants",
    "item_extras",
    "orders",
    "order_items",
    "order_item_extras",
  ];

  for (const table of tables) {
    await db.execute(
      sql.raw(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`),
    );
  }

  // Public read — customers need to browse menus and resolve QR tokens
  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'restaurants' AND policyname = 'Public read restaurants'
      ) THEN
        CREATE POLICY "Public read restaurants" ON restaurants FOR SELECT USING (true);
      END IF;
    END $$
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'restaurant_tables' AND policyname = 'Public read tables'
      ) THEN
        CREATE POLICY "Public read tables" ON restaurant_tables FOR SELECT USING (true);
      END IF;
    END $$
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'menu_categories' AND policyname = 'Public read categories'
      ) THEN
        CREATE POLICY "Public read categories" ON menu_categories FOR SELECT USING (true);
      END IF;
    END $$
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'menu_items' AND policyname = 'Public read items'
      ) THEN
        CREATE POLICY "Public read items" ON menu_items FOR SELECT USING (true);
      END IF;
    END $$
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'item_variants' AND policyname = 'Public read variants'
      ) THEN
        CREATE POLICY "Public read variants" ON item_variants FOR SELECT USING (true);
      END IF;
    END $$
  `);

  await db.execute(sql`
    DO $$ BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_policies WHERE tablename = 'item_extras' AND policyname = 'Public read extras'
      ) THEN
        CREATE POLICY "Public read extras" ON item_extras FOR SELECT USING (true);
      END IF;
    END $$
  `);

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
