import { NextResponse } from "next/server";
import crypto from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase";

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function verifyToken(token: string): string {
  const parts = token.split(".");
  if (parts.length !== 2) throw new Error("malformed");

  const [encoded, sig] = parts;

  const expected = crypto
    .createHmac("sha256", process.env.SUPABASE_SECRET_KEY!)
    .update(encoded)
    .digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) {
    throw new Error("invalid signature");
  }

  const payload = Buffer.from(encoded, "base64url").toString();
  const dotIdx = payload.lastIndexOf(".");
  const userId = payload.slice(0, dotIdx);
  const ts = parseInt(payload.slice(dotIdx + 1), 10);

  if (Date.now() - ts > TOKEN_TTL_MS) throw new Error("expired");

  return userId;
}

export async function POST(req: Request) {
  try {
    const { accessToken, newPassword } = await req.json();

    if (!accessToken || !newPassword) {
      return NextResponse.json({ error: "Token and password are required" }, { status: 400 });
    }
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    let userId: string;
    try {
      userId = verifyToken(accessToken);
    } catch {
      return NextResponse.json(
        { error: "This reset link has expired. Please request a new one." },
        { status: 401 },
      );
    }

    const supabase = createSupabaseServerClient();
    const { error } = await supabase.auth.admin.updateUserById(userId, { password: newPassword });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
