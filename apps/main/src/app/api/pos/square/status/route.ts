/**
 * GET  /api/pos/square/status   — get connection info
 * PATCH /api/pos/square/status  — toggle syncOrders
 */
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { posConnections } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const conn = await db
      .select({
        id: posConnections.id,
        locationId: posConnections.locationId,
        locationName: posConnections.locationName,
        merchantId: posConnections.merchantId,
        isActive: posConnections.isActive,
        syncOrders: posConnections.syncOrders,
        lastMenuSyncAt: posConnections.lastMenuSyncAt,
        createdAt: posConnections.createdAt,
      })
      .from(posConnections)
      .where(
        and(
          eq(posConnections.restaurantId, restaurantId),
          eq(posConnections.provider, "square")
        )
      )
      .then((r) => r[0] ?? null);

    return NextResponse.json({ connection: conn });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const body = (await request.json()) as { syncOrders?: boolean };

    await db
      .update(posConnections)
      .set({
        ...(body.syncOrders !== undefined ? { syncOrders: body.syncOrders } : {}),
        updatedAt: new Date(),
      })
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
