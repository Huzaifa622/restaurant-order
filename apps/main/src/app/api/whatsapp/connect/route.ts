import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { startWA } from "@/lib/whatsapp";

export async function POST() {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;
    // Pass restaurantId so inbound messages can be matched to the correct restaurant
    startWA(restaurantId ?? undefined).catch((err) => console.error("WA start error:", err));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
