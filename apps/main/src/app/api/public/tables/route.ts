import { NextResponse } from "next/server";
import { db } from "@/db";
import { restaurantTables } from "@/db/schema";
import { eq, and, asc } from "drizzle-orm";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const restaurantId = searchParams.get("restaurantId");

  if (!restaurantId) {
    return NextResponse.json({ error: "restaurantId required" }, { status: 400 });
  }

  const tables = await db
    .select({
      id: restaurantTables.id,
      number: restaurantTables.number,
      displayName: restaurantTables.displayName,
      area: restaurantTables.area,
      isOccupied: restaurantTables.isOccupied,
    })
    .from(restaurantTables)
    .where(
      and(
        eq(restaurantTables.restaurantId, restaurantId),
        eq(restaurantTables.isActive, true),
      )
    )
    .orderBy(asc(restaurantTables.number));

  return NextResponse.json({ tables });
}
