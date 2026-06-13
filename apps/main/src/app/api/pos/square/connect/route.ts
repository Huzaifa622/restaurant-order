/**
 * POST /api/pos/square/connect
 * Validates Square credentials then saves (or updates) the pos_connection.
 * Body: { accessToken, locationId }
 */
import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { posConnections } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getSquareLocation } from "@/lib/square";

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const body = (await request.json()) as {
      accessToken?: string;
      locationId?: string;
    };

    const accessToken = (body.accessToken ?? "").trim();
    const locationId = (body.locationId ?? "").trim();

    if (!accessToken || !locationId) {
      return NextResponse.json(
        { error: "accessToken and locationId are required" },
        { status: 400 }
      );
    }

    // Verify credentials against Square API
    const location = await getSquareLocation(accessToken, locationId);
    if (!location) {
      return NextResponse.json(
        { error: "Invalid credentials or location ID. Please check your Square access token and location." },
        { status: 400 }
      );
    }

    // Upsert pos_connection
    const existing = await db
      .select({ id: posConnections.id })
      .from(posConnections)
      .where(
        and(
          eq(posConnections.restaurantId, restaurantId),
          eq(posConnections.provider, "square")
        )
      )
      .then((r) => r[0] ?? null);

    if (existing) {
      await db
        .update(posConnections)
        .set({
          accessToken,
          locationId,
          merchantId: location.merchant_id ?? null,
          locationName: location.name,
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(posConnections.id, existing.id));
    } else {
      await db.insert(posConnections).values({
        restaurantId,
        provider: "square",
        accessToken,
        locationId,
        merchantId: location.merchant_id ?? null,
        locationName: location.name,
      });
    }

    return NextResponse.json({
      success: true,
      location: { id: location.id, name: location.name },
    });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    console.error("[pos/square/connect]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
