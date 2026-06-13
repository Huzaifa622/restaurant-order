import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const { id } = await params;
    const body = await request.json();

    const updates: Record<string, unknown> = {};
    if (body.role !== undefined) updates.role = body.role;
    if (body.fullName !== undefined) updates.fullName = body.fullName;

    const [updated] = await db
      .update(profiles)
      .set(updates)
      .where(and(eq(profiles.id, id), eq(profiles.restaurantId, restaurantId)))
      .returning();

    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ member: updated });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    const { id } = await params;

    // Verify they belong to this restaurant before deleting
    const [member] = await db
      .select()
      .from(profiles)
      .where(and(eq(profiles.id, id), eq(profiles.restaurantId, restaurantId)));

    if (!member) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const supabase = createSupabaseServerClient();
    await supabase.auth.admin.deleteUser(id);
    await db.delete(profiles).where(eq(profiles.id, id));

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
