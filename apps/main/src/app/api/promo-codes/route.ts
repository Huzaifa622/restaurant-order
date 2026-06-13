import { NextResponse } from "next/server";
import { db } from "@/db";
import { promoCodes } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await requireSession();
    const list = await db
      .select()
      .from(promoCodes)
      .where(eq(promoCodes.restaurantId, session.user.restaurantId))
      .orderBy(desc(promoCodes.createdAt));
    return NextResponse.json({ promoCodes: list });
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const body = await request.json();
    const { code, discountType, amount, minOrder, maxUses, expiresAt } = body;

    if (!code?.trim() || !discountType || !amount) {
      return NextResponse.json({ error: "code, discountType, and amount are required" }, { status: 400 });
    }

    const [promo] = await db
      .insert(promoCodes)
      .values({
        restaurantId: session.user.restaurantId,
        code: code.trim().toUpperCase(),
        discountType,
        amount: String(amount),
        minOrder: String(minOrder ?? 0),
        maxUses: maxUses || null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      })
      .returning();

    return NextResponse.json({ promoCode: promo }, { status: 201 });
  } catch (err: unknown) {
    if (err instanceof Response) return err;
    console.error("Create promo error:", err);
    return NextResponse.json({ error: "Failed to create promo code" }, { status: 500 });
  }
}
