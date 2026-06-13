import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Only available in development
export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  const missing = ["SMTP_USER", "SMTP_PASS"].filter((k) => !process.env[k]);
  if (missing.length) {
    return NextResponse.json({ error: `Missing env vars: ${missing.join(", ")}` }, { status: 500 });
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.verify();
  } catch (err) {
    return NextResponse.json({ error: "SMTP connection failed", detail: String(err) }, { status: 500 });
  }

  try {
    const info = await transporter.sendMail({
      from: `"Quinta SMTP Test" <${process.env.SMTP_USER}>`,
      to: "habibullah@zenkoders.com",
      subject: "Quinta · SMTP test",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:32px auto;padding:24px;border:1px solid #e8e4de;border-radius:12px;">
          <div style="background:#1a1816;padding:16px 24px;border-radius:8px;margin-bottom:20px;">
            <span style="font-family:Georgia,serif;font-size:20px;color:#fff;">Quinta</span>
          </div>
          <p style="color:#1a1816;font-size:15px;">SMTP is working correctly.</p>
          <p style="color:#7a766d;font-size:12px;font-family:monospace;">Sent at: ${new Date().toISOString()}</p>
        </div>`,
    });

    return NextResponse.json({ success: true, messageId: info.messageId, to: "habibullah@zenkoders.com" });
  } catch (err) {
    return NextResponse.json({ error: "Failed to send email", detail: String(err) }, { status: 500 });
  }
}
