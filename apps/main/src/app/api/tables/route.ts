import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { restaurantTables } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { nanoid } from "nanoid";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const tables = await db
      .select()
      .from(restaurantTables)
      .where(eq(restaurantTables.restaurantId, restaurantId))
      .orderBy(asc(restaurantTables.number));

    return NextResponse.json({ tables });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const body = await request.json();
    const { number, displayName, area, seats } = body as {
      number: number;
      displayName?: string;
      area?: string;
      seats?: number;
    };

    if (!number) {
      return NextResponse.json({ error: "Table number is required" }, { status: 400 });
    }

    const [table] = await db
      .insert(restaurantTables)
      .values({
        restaurantId,
        number,
        displayName: displayName || `Table ${number}`,
        area: area || null,
        seats: seats || 4,
        qrToken: nanoid(12),
      })
      .returning();

    return NextResponse.json({ table });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
