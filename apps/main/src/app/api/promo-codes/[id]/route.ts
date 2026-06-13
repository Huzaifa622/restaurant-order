import { NextResponse } from "next/server";
import { db } from "@/db";
import { promoCodes } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireSession } from "@/lib/session";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();

    const updates: Partial<typeof promoCodes.$inferInsert> = {};
    if (body.code !== undefined) updates.code = String(body.code).trim().toUpperCase();
    if (body.discountType !== undefined) updates.discountType = body.discountType;
    if (body.amount !== undefined) updates.amount = String(body.amount);
    if (body.minOrder !== undefined) updates.minOrder = String(body.minOrder);
    if (body.maxUses !== undefined) updates.maxUses = body.maxUses ?? null;
    if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive);
    if (body.expiresAt !== undefined) updates.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    const [updated] = await db
      .update(promoCodes)
      .set(updates)
      .where(and(eq(promoCodes.id, id), eq(promoCodes.restaurantId, session.user.restaurantId)))
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ promoCode: updated });
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireSession();
    const { id } = await params;
    await db
      .delete(promoCodes)
      .where(and(eq(promoCodes.id, id), eq(promoCodes.restaurantId, session.user.restaurantId)));
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
