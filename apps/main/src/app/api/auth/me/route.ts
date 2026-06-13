import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await requireSession();
    return NextResponse.json({ user: session.user });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
