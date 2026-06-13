import { NextResponse } from "next/server";
import crypto from "crypto";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { sendPasswordResetEmail } from "@/lib/email";

function buildToken(userId: string): string {
  const payload = `${userId}.${Date.now()}`;
  const encoded = Buffer.from(payload).toString("base64url");
  const sig = crypto
    .createHmac("sha256", process.env.SUPABASE_SECRET_KEY!)
    .update(encoded)
    .digest("hex");
  return `${encoded}.${sig}`;
}

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    const [profile] = await db
      .select({ id: profiles.id })
      .from(profiles)
      .where(eq(profiles.email, email))
      .limit(1);

    if (!profile) {
      console.log("[forgot-password] no profile found for:", email);
      return NextResponse.json({ success: true });
    }

    const token = buildToken(profile.id);
    const resetLink = `${appUrl}/auth/reset-password?token=${token}`;
    console.log("[forgot-password] reset link:", resetLink);

    await sendPasswordResetEmail({ to: email, resetLink });
    console.log("[forgot-password] email sent to:", email);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[forgot-password] error:", err);
    return NextResponse.json({ success: true });
  }
}
