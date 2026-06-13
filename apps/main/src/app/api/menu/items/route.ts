import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { menuItems, itemVariants, itemExtras } from "@/db/schema";
import { eq, asc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const items = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.restaurantId, restaurantId))
      .orderBy(asc(menuItems.sortOrder));

    const enriched = await Promise.all(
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

    return NextResponse.json({ items: enriched });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const body = await request.json();
    const { name, description, price, categoryId, imageUrl, status } = body as {
      name: string;
      description?: string;
      price: string;
      categoryId?: string;
      imageUrl?: string;
      status?: "live" | "draft" | "paused";
    };

    if (!name?.trim() || !price) {
      return NextResponse.json({ error: "Name and price are required" }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.restaurantId, restaurantId));

    const [item] = await db
      .insert(menuItems)
      .values({
        restaurantId,
        categoryId: categoryId || null,
        name: name.trim(),
        description: description || null,
        price,
        imageUrl: imageUrl || null,
        status: status || "draft",
        sortOrder: existing.length,
      })
      .returning();

    return NextResponse.json({
      item: { ...item, variants: [], extras: [] },
    });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
