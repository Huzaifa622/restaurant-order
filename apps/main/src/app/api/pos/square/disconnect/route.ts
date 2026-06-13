/**
 * DELETE /api/pos/square/disconnect
 * Removes the Square connection for this restaurant.
 */
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { posConnections } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function DELETE() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    await db
      .delete(posConnections)
      .where(
        and(
          eq(posConnections.restaurantId, restaurantId),
          eq(posConnections.provider, "square")
        )
      );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
