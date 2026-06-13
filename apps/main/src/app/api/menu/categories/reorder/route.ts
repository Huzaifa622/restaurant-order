import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { menuCategories } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function PUT(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const { ids } = (await request.json()) as { ids: string[] };

    if (!Array.isArray(ids)) {
      return NextResponse.json({ error: "ids must be an array" }, { status: 400 });
    }

    await Promise.all(
      ids.map((id, index) =>
        db
          .update(menuCategories)
          .set({ sortOrder: index })
          .where(
            and(
              eq(menuCategories.id, id),
              eq(menuCategories.restaurantId, restaurantId)
            )
          )
      )
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
