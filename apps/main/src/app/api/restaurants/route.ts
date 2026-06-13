import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { ownerRestaurants, restaurants } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireSession();
    const userId = session.user!.id;

    const rows = await db
      .select({ restaurant: restaurants })
      .from(ownerRestaurants)
      .innerJoin(restaurants, eq(ownerRestaurants.restaurantId, restaurants.id))
      .where(eq(ownerRestaurants.ownerId, userId))
      .orderBy(restaurants.createdAt);

    return NextResponse.json({ restaurants: rows.map((r) => r.restaurant) });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
