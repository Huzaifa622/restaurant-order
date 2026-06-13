import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import type { OrderStatus } from "@/common/types";
import { maybeClearTable } from "@/lib/table-session";

const VALID_STATUSES: OrderStatus[] = ["pending", "preparing", "ready", "delivered", "cancelled"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await params;
    const body = await request.json();
    const { status } = body as { status: OrderStatus };

    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const [updated] = await db
      .update(orders)
      .set({ status })
      .where(
        and(
          eq(orders.id, id),
          eq(orders.restaurantId, session.user!.restaurantId)
        )
      )
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Auto-clear table when order reaches a terminal status
    if (updated.tableId && ["delivered", "cancelled"].includes(status)) {
      maybeClearTable(updated.tableId).catch(() => {});
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
