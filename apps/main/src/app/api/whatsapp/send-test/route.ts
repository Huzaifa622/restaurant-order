import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { sendWhatsAppMessage, getWAStatus } from "@/lib/whatsapp";

export async function POST(request: Request) {
  try {
    await requireSession();

    const { phone } = await request.json() as { phone?: string };
    if (!phone) {
      return NextResponse.json({ error: "phone is required" }, { status: 400 });
    }

    const { status } = getWAStatus();
    if (status !== "connected") {
      return NextResponse.json({ error: "WhatsApp is not connected" }, { status: 409 });
    }

    const ok = await sendWhatsAppMessage(
      phone,
      "✅ WhatsApp notifications are working! Your Quinta restaurant is now connected."
    );

    if (!ok) {
      return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("WA send-test error:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
