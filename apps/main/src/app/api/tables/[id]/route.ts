import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { restaurantTables } from "@/db/schema";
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
    if (body.displayName !== undefined) updates.displayName = body.displayName;
    if (body.seats !== undefined) updates.seats = body.seats;
    if (body.area !== undefined) updates.area = body.area;
    if (body.isActive !== undefined) updates.isActive = body.isActive;

    const [updated] = await db
      .update(restaurantTables)
      .set(updates)
      .where(
        and(
          eq(restaurantTables.id, id),
          eq(restaurantTables.restaurantId, session.user!.restaurantId)
        )
      )
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ table: updated });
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
      .delete(restaurantTables)
      .where(
        and(
          eq(restaurantTables.id, id),
          eq(restaurantTables.restaurantId, session.user!.restaurantId)
        )
      );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
