import { NextResponse } from "next/server";
import { db } from "@/db";
import { restaurants, menuCategories, menuItems, itemVariants, itemExtras } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  const [restaurant] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, slug))
    .limit(1);

  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
  }

  if (!restaurant.isActive) {
    return NextResponse.json({
      closed: true,
      restaurant: {
        name: restaurant.name,
        logoUrl: restaurant.logoUrl,
        opensAt: restaurant.opensAt,
        closesAt: restaurant.closesAt,
      },
    });
  }

  const categories = await db
    .select()
    .from(menuCategories)
    .where(eq(menuCategories.restaurantId, restaurant.id))
    .orderBy(asc(menuCategories.sortOrder));

  const items = await db
    .select()
    .from(menuItems)
    .where(
      and(
        eq(menuItems.restaurantId, restaurant.id),
        eq(menuItems.status, "live")
      )
    )
    .orderBy(asc(menuItems.createdAt));

  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      const variants = await db
        .select()
        .from(itemVariants)
        .where(eq(itemVariants.itemId, item.id))
        .orderBy(asc(itemVariants.sortOrder));
      const extras = await db
        .select()
        .from(itemExtras)
        .where(eq(itemExtras.itemId, item.id))
        .orderBy(asc(itemExtras.sortOrder));
      return {
        ...item,
        variants: variants.map((v) => ({ ...v, menuItemId: v.itemId, priceModifier: v.priceAdjustment })),
        extras: extras.map((e) => ({ ...e, menuItemId: e.itemId })),
      };
    })
  );

  return NextResponse.json({ restaurant, categories, items: enrichedItems });
}
