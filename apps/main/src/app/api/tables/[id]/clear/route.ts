import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { restaurantTables } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { clearTable } from "@/lib/table-session";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;

    // Verify the table belongs to this restaurant
    const [table] = await db
      .select({ id: restaurantTables.id })
      .from(restaurantTables)
      .where(and(eq(restaurantTables.id, id), eq(restaurantTables.restaurantId, session.user!.restaurantId)));

    if (!table) {
      return NextResponse.json({ error: "Table not found" }, { status: 404 });
    }

    await clearTable(id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
