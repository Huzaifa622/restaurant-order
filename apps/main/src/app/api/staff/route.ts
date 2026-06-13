import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase";
import { db } from "@/db";
import { profiles, restaurants } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import { sendStaffInviteEmail } from "@/lib/email";

export async function GET() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const staff = await db
      .select()
      .from(profiles)
      .where(
        and(
          eq(profiles.restaurantId, restaurantId),
          ne(profiles.id, session.user!.id)
        )
      );

    return NextResponse.json({ staff });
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
    const { email, password, fullName, role } = body as {
      email: string;
      password: string;
      fullName: string;
      role: "admin" | "staff";
    };

    if (!email || !password || !fullName) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (error || !data.user) {
      return NextResponse.json({ error: error?.message || "Failed to create account" }, { status: 400 });
    }

    const [member] = await db
      .insert(profiles)
      .values({
        id: data.user.id,
        email,
        fullName,
        role: role || "staff",
        restaurantId,
      })
      .returning();

    // Send invitation email — fire and forget
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    db.select({ name: restaurants.name })
      .from(restaurants)
      .where(eq(restaurants.id, restaurantId))
      .then(([restaurant]) => {
        if (!restaurant) return;
        return sendStaffInviteEmail({
          to: email,
          fullName,
          restaurantName: restaurant.name,
          role: role || "staff",
          tempPassword: password,
          loginUrl: `${appUrl}/auth/login`,
        });
      })
      .catch((err) => console.error("[staff] invite email failed:", err));

    return NextResponse.json({ member });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
