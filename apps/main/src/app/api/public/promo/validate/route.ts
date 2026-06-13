import { NextResponse } from "next/server";
import { db } from "@/db";
import { promoCodes } from "@/db/schema";
import { and, eq, ilike } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { code, restaurantId, subtotal } = await request.json() as {
      code: string;
      restaurantId: string;
      subtotal: number;
    };

    if (!code || !restaurantId) {
      return NextResponse.json({ error: "code and restaurantId required" }, { status: 400 });
    }

    const [promo] = await db
      .select()
      .from(promoCodes)
      .where(
        and(
          eq(promoCodes.restaurantId, restaurantId),
          ilike(promoCodes.code, code.trim()),
          eq(promoCodes.isActive, true)
        )
      )
      .limit(1);

    if (!promo) {
      return NextResponse.json({ error: "Invalid or inactive promo code" }, { status: 404 });
    }

    // Check expiry
    if (promo.expiresAt && new Date(promo.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This promo code has expired" }, { status: 400 });
    }

    // Check usage limit
    if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) {
      return NextResponse.json({ error: "This promo code has reached its usage limit" }, { status: 400 });
    }

    // Check minimum order
    const minOrder = parseFloat(promo.minOrder ?? "0");
    if (subtotal < minOrder) {
      return NextResponse.json(
        { error: `Minimum order of $${minOrder.toFixed(2)} required for this code` },
        { status: 400 }
      );
    }

    // Calculate discount
    const amount = parseFloat(promo.amount);
    let discountAmount = 0;
    if (promo.discountType === "percent") {
      discountAmount = (subtotal * amount) / 100;
    } else {
      discountAmount = Math.min(amount, subtotal); // can't discount more than total
    }

    return NextResponse.json({
      valid: true,
      promoId: promo.id,
      code: promo.code,
      discountType: promo.discountType,
      amount: promo.amount,
      discountAmount: parseFloat(discountAmount.toFixed(2)),
    });
  } catch (err) {
    console.error("Promo validate error:", err);
    return NextResponse.json({ error: "Failed to validate promo code" }, { status: 500 });
  }
}
