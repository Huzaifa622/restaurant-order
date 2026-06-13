import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { itemVariants, menuItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";

async function verifyItemOwnership(menuItemId: string, restaurantId: string) {
  const [item] = await db
    .select()
    .from(menuItems)
    .where(and(eq(menuItems.id, menuItemId), eq(menuItems.restaurantId, restaurantId)));
  return !!item;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const session = await requireSession();
    const { id: menuItemId, variantId } = await params;
    const owns = await verifyItemOwnership(menuItemId, session.user!.restaurantId);
    if (!owns) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await request.json();
    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.priceModifier !== undefined) updates.priceAdjustment = body.priceModifier;

    const [updated] = await db
      .update(itemVariants)
      .set(updates)
      .where(and(eq(itemVariants.id, variantId), eq(itemVariants.itemId, menuItemId)))
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ variant: { ...updated, menuItemId: updated.itemId, priceModifier: updated.priceAdjustment } });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; variantId: string }> }
) {
  try {
    const session = await requireSession();
    const { id: menuItemId, variantId } = await params;
    const owns = await verifyItemOwnership(menuItemId, session.user!.restaurantId);
    if (!owns) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await db
      .delete(itemVariants)
      .where(and(eq(itemVariants.id, variantId), eq(itemVariants.itemId, menuItemId)));

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
