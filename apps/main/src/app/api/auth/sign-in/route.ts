import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";
import { getSession } from "@/lib/session";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const [profile] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, data.user.id))
    .limit(1);

  if (!profile) {
    return NextResponse.json(
      { error: "Account not found. Please contact support." },
      { status: 403 },
    );
  }

  const session = await getSession();
  session.user = {
    id: data.user.id,
    email: data.user.email!,
    role: profile.role,
    restaurantId: profile.restaurantId || "",
  };
  await session.save();

  // Only owners without a restaurant need onboarding — staff/admin always go to their dashboard
  if (!profile.restaurantId && profile.role === "owner") {
    return NextResponse.json({ user: session.user, needsOnboarding: true, role: profile.role });
  }

  return NextResponse.json({ user: session.user, role: profile.role });
}
