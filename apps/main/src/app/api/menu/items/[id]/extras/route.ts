import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { itemExtras, menuItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id: menuItemId } = await params;
    const body = await request.json();
    const { name, price } = body as { name: string; price: string };

    const [item] = await db
      .select()
      .from(menuItems)
      .where(
        and(
          eq(menuItems.id, menuItemId),
          eq(menuItems.restaurantId, session.user!.restaurantId)
        )
      );
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const existing = await db.select().from(itemExtras).where(eq(itemExtras.itemId, menuItemId));

    const [extra] = await db
      .insert(itemExtras)
      .values({
        itemId: menuItemId,
        name: name.trim(),
        price: price || "0",
        sortOrder: existing.length,
      })
      .returning();

    return NextResponse.json({ extra: { ...extra, menuItemId: extra.itemId } });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
