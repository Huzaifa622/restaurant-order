import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { getWAStatus } from "@/lib/whatsapp";

export async function GET() {
  try {
    await requireSession();
    const { status, qr } = getWAStatus();
    return NextResponse.json({ status, qr });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
