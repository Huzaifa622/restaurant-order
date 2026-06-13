/**
 * POST /api/pos/square/sync-menu
 * Pulls the Square catalog for this restaurant's connected location and
 * creates/updates Quinta categories + menu items from it.
 *
 * Strategy:
 *   - Square CATEGORYs  → Quinta categories  (matched by name, created if missing)
 *   - Square ITEMs       → Quinta menu items  (matched by name, created if missing)
 *   - Square ITEM_VARIATIONs (multiple) → Quinta item variants
 *   - Square ITEM_VARIATIONs (single "Regular") → base price on the menu item itself
 */
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { posConnections, menuCategories, menuItems, itemVariants } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import {
  getSquareCatalog,
  type SquareCatalogItem,
  type SquareCatalogCategory,
  type SquareCatalogItemVariation,
} from "@/lib/square";

export async function POST() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    // Get Square connection
    const conn = await db
      .select()
      .from(posConnections)
      .where(
        and(
          eq(posConnections.restaurantId, restaurantId),
          eq(posConnections.provider, "square"),
          eq(posConnections.isActive, true)
        )
      )
      .then((r) => r[0] ?? null);

    if (!conn) {
      return NextResponse.json(
        { error: "No active Square connection found" },
        { status: 400 }
      );
    }

    // Fetch Square catalog
    const objects = await getSquareCatalog(conn.accessToken);

    const squareCategories = objects.filter(
      (o): o is SquareCatalogCategory => o.type === "CATEGORY"
    );
    const squareItems = objects.filter(
      (o): o is SquareCatalogItem => o.type === "ITEM"
    );

    // Build a lookup: Square category ID → Quinta category ID
    const categoryMap = new Map<string, string>();

    // Get existing Quinta categories
    const existingCategories = await db
      .select({ id: menuCategories.id, name: menuCategories.name })
      .from(menuCategories)
      .where(eq(menuCategories.restaurantId, restaurantId));

    const existingCatByName = new Map(
      existingCategories.map((c) => [c.name.toLowerCase(), c.id])
    );

    // Create missing categories
    let catSortOrder = existingCategories.length;
    for (const squareCat of squareCategories) {
      const name = squareCat.category_data.name.trim();
      const existing = existingCatByName.get(name.toLowerCase());
      if (existing) {
        categoryMap.set(squareCat.id, existing);
      } else {
        const [created] = await db
          .insert(menuCategories)
          .values({ restaurantId, name, sortOrder: catSortOrder++ })
          .returning({ id: menuCategories.id });
        categoryMap.set(squareCat.id, created.id);
        existingCatByName.set(name.toLowerCase(), created.id);
      }
    }

    // Get existing Quinta menu items (to avoid duplicates)
    const existingItems = await db
      .select({ id: menuItems.id, name: menuItems.name })
      .from(menuItems)
      .where(eq(menuItems.restaurantId, restaurantId));
    const existingItemByName = new Map(
      existingItems.map((i) => [i.name.toLowerCase(), i.id])
    );

    let created = 0;
    let updated = 0;

    for (const squareItem of squareItems) {
      const itemData = squareItem.item_data;
      const name = itemData.name.trim();
      const description = itemData.description?.trim() ?? null;
      const categoryId = itemData.category_id
        ? (categoryMap.get(itemData.category_id) ?? null)
        : null;

      const variations: SquareCatalogItemVariation[] = objects.filter(
        (o): o is SquareCatalogItemVariation =>
          o.type === "ITEM_VARIATION" &&
          (o as SquareCatalogItemVariation).item_variation_data.item_id === squareItem.id
      );

      // Determine base price: use first variation's price or 0
      const firstVarPrice = variations[0]?.item_variation_data?.price_money?.amount ?? 0;
      const basePrice = (firstVarPrice / 100).toFixed(2);

      const existingId = existingItemByName.get(name.toLowerCase());

      let menuItemId: string;

      if (existingId) {
        // Update existing item
        await db
          .update(menuItems)
          .set({
            description,
            categoryId,
            price: basePrice,
            status: "live",
            updatedAt: new Date(),
          })
          .where(eq(menuItems.id, existingId));
        menuItemId = existingId;
        updated++;
      } else {
        // Create new item
        const [newItem] = await db
          .insert(menuItems)
          .values({
            restaurantId,
            name,
            description,
            categoryId,
            price: basePrice,
            status: "live",
          })
          .returning({ id: menuItems.id });
        menuItemId = newItem.id;
        existingItemByName.set(name.toLowerCase(), menuItemId);
        created++;
      }

      // Sync variants if there are multiple with distinct names
      const meaningfulVariations = variations.filter(
        (v) =>
          v.item_variation_data.name.toLowerCase() !== "regular" &&
          v.item_variation_data.name.toLowerCase() !== "standard"
      );

      if (meaningfulVariations.length > 1) {
        // Delete existing variants for this item and recreate
        await db
          .delete(itemVariants)
          .where(eq(itemVariants.itemId, menuItemId));

        await db.insert(itemVariants).values(
          meaningfulVariations.map((v, i) => ({
            itemId: menuItemId,
            name: v.item_variation_data.name,
            priceAdjustment: (
              (v.item_variation_data.price_money?.amount ?? firstVarPrice) / 100 -
              parseFloat(basePrice)
            ).toFixed(2),
            sortOrder: i,
          }))
        );
      }
    }

    // Update last sync timestamp
    await db
      .update(posConnections)
      .set({ lastMenuSyncAt: new Date(), updatedAt: new Date() })
      .where(eq(posConnections.id, conn.id));

    return NextResponse.json({
      success: true,
      stats: {
        categoriesProcessed: squareCategories.length,
        itemsCreated: created,
        itemsUpdated: updated,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[pos/square/sync-menu]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
