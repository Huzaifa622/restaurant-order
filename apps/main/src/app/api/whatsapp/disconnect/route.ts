import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { disconnectWA } from "@/lib/whatsapp";

export async function POST() {
  try {
    await requireSession();
    await disconnectWA();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
