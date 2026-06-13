import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { menuCategories } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();
    const { name, sortOrder } = body as { name?: string; sortOrder?: number };

    const updates: Record<string, unknown> = {};
    if (name !== undefined) updates.name = name.trim();
    if (sortOrder !== undefined) updates.sortOrder = sortOrder;

    const [updated] = await db
      .update(menuCategories)
      .set(updates)
      .where(
        and(
          eq(menuCategories.id, id),
          eq(menuCategories.restaurantId, session.user!.restaurantId)
        )
      )
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ category: updated });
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
      .delete(menuCategories)
      .where(
        and(
          eq(menuCategories.id, id),
          eq(menuCategories.restaurantId, session.user!.restaurantId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
