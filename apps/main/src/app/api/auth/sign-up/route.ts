import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { getSession } from "@/lib/session";
import { sendWelcomeEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, fullName } = body as {
      email: string;
      password: string;
      fullName: string;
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

    // Create profile with owner role
    await db.insert(profiles).values({
      id: data.user.id,
      email,
      fullName,
      role: "owner",
      restaurantId: null,
    });

    // Sign in and set session
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInData.user) {
      return NextResponse.json({ error: "Account created, please sign in" }, { status: 200 });
    }

    const session = await getSession();
    session.user = {
      id: signInData.user.id,
      email: signInData.user.email!,
      role: "owner",
      restaurantId: "",
    };
    await session.save();

    // Fire-and-forget — don't block the response if email fails
    sendWelcomeEmail({ to: email, fullName }).catch((err) =>
      console.error("[sign-up] welcome email failed:", err),
    );

    return NextResponse.json({ success: true, userId: data.user.id });
  } catch (err) {
    console.error("Sign-up error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
