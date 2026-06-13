import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { menuItems } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();

    const updates: Record<string, unknown> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.price !== undefined) updates.price = body.price;
    if (body.status !== undefined) updates.status = body.status;
    if (body.categoryId !== undefined) updates.categoryId = body.categoryId;
    if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl;
    if (body.sortOrder !== undefined) updates.sortOrder = body.sortOrder;
    if (body.isSoldOut !== undefined) updates.isSoldOut = body.isSoldOut;
    if (body.dietaryTags !== undefined) updates.dietaryTags = body.dietaryTags;
    if (body.availableFrom !== undefined) updates.availableFrom = body.availableFrom ?? null;
    if (body.availableTo   !== undefined) updates.availableTo   = body.availableTo   ?? null;
    updates.updatedAt = new Date();

    const [updated] = await db
      .update(menuItems)
      .set(updates)
      .where(
        and(
          eq(menuItems.id, id),
          eq(menuItems.restaurantId, session.user!.restaurantId)
        )
      )
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item: updated });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;

    await db
      .delete(menuItems)
      .where(
        and(
          eq(menuItems.id, id),
          eq(menuItems.restaurantId, session.user!.restaurantId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
