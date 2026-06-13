import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM = `"${process.env.SMTP_FROM_NAME ?? "Quinta"}" <${process.env.SMTP_USER}>`;

// ─── New order — notify admin/owner ──────────────────────────────────────────

interface NewOrderEmailProps {
  to: string;
  restaurantName: string;
  orderNumber: string;
  tableLabel: string | null;
  items: { name: string; variant: string | null; qty: number; extras: string[] }[];
  subtotal: number;
  tax: number;
  total: number;
  note: string | null;
}

export async function sendNewOrderEmail(props: NewOrderEmailProps) {
  const { to, restaurantName, orderNumber, tableLabel, items, subtotal, tax, total, note } = props;

  const itemRows = items
    .map(
      (i) =>
        `<tr>
          <td style="padding:6px 0;border-bottom:1px solid #f0ede8;font-size:13px;">${i.qty}× ${i.name}${i.variant ? ` <span style="color:#888">(${i.variant})</span>` : ""}${i.extras.length ? `<br><span style="font-size:11px;color:#888">+ ${i.extras.join(", ")}</span>` : ""}</td>
        </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e8e4de;">
    <div style="background:#1a1816;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-family:Georgia,serif;font-size:22px;color:#fff;letter-spacing:-0.02em;">Quinta</span>
      <span style="font-family:monospace;font-size:11px;color:rgba(255,255,255,0.5);letter-spacing:0.1em;">NEW ORDER</span>
    </div>
    <div style="padding:24px 28px;">
      <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:4px;">
        <span style="font-family:Georgia,serif;font-size:28px;color:#1a1816;">#${orderNumber}</span>
        ${tableLabel ? `<span style="font-family:monospace;font-size:12px;color:#888;background:#f7f5f2;padding:3px 8px;border-radius:999px;">${tableLabel}</span>` : ""}
      </div>
      <div style="font-size:12px;color:#888;margin-bottom:20px;">${restaurantName}</div>

      <table style="width:100%;border-collapse:collapse;">
        ${itemRows}
      </table>

      ${note ? `<div style="margin-top:14px;padding:10px 14px;background:#fff8f5;border-radius:8px;border:1px solid #f5e0d7;font-size:12px;color:#c05a30;">🔥 ${note}</div>` : ""}

      <div style="margin-top:18px;padding-top:14px;border-top:2px solid #f0ede8;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-bottom:4px;">
          <span>Subtotal</span><span style="font-family:monospace;">$${subtotal.toFixed(2)}</span>
        </div>
        ${tax > 0 ? `<div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-bottom:4px;"><span>Tax</span><span style="font-family:monospace;">$${tax.toFixed(2)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:600;color:#1a1816;margin-top:6px;">
          <span>Total</span><span style="font-family:monospace;">$${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
    <div style="padding:14px 28px;background:#f7f5f2;font-size:11px;color:#aaa;font-family:monospace;text-align:center;letter-spacing:0.05em;">
      QUINTA · AUTOMATED NOTIFICATION
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: `🍽️ New order #${orderNumber}${tableLabel ? ` · ${tableLabel}` : ""} — ${restaurantName}`,
    html,
  });
}

// ─── Customer receipt ─────────────────────────────────────────────────────────

interface CustomerReceiptProps {
  to: string;
  restaurantName: string;
  orderNumber: string;
  tableLabel: string | null;
  items: { name: string; variant: string | null; qty: number; extras: string[]; total: number }[];
  subtotal: number;
  tax: number;
  total: number;
}

// ─── Welcome / onboarding ────────────────────────────────────────────────────

export async function sendWelcomeEmail({ to, fullName }: { to: string; fullName: string }) {
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e8e4de;">
    <div style="background:#1a1816;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-family:Georgia,serif;font-size:22px;color:#fff;letter-spacing:-0.02em;">Quinta</span>
      <span style="font-family:monospace;font-size:11px;color:rgba(255,255,255,0.5);letter-spacing:0.1em;">WELCOME</span>
    </div>
    <div style="padding:28px 28px 24px;">
      <p style="font-family:Georgia,serif;font-size:22px;color:#1a1816;margin:0 0 8px;line-height:1.2;">
        Welcome, ${fullName.split(" ")[0]} 👋
      </p>
      <p style="font-size:14px;color:#7a766d;margin:0 0 24px;line-height:1.6;">
        Your Quinta account is ready. Here's what to do next to get your restaurant live:
      </p>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ede8;font-size:13px;color:#1a1816;">
            <span style="font-family:monospace;font-size:11px;color:#a8a397;margin-right:10px;">01</span>
            Set up your restaurant profile &amp; logo
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ede8;font-size:13px;color:#1a1816;">
            <span style="font-family:monospace;font-size:11px;color:#a8a397;margin-right:10px;">02</span>
            Add your menu — categories, items, variants &amp; extras
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #f0ede8;font-size:13px;color:#1a1816;">
            <span style="font-family:monospace;font-size:11px;color:#a8a397;margin-right:10px;">03</span>
            Create your tables and print the QR codes
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#1a1816;">
            <span style="font-family:monospace;font-size:11px;color:#a8a397;margin-right:10px;">04</span>
            Start taking orders — live, from any table
          </td>
        </tr>
      </table>
    </div>
    <div style="padding:14px 28px;background:#f7f5f2;font-size:11px;color:#aaa;font-family:monospace;text-align:center;letter-spacing:0.05em;">
      QUINTA · RESTAURANT QR ORDERING
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: `Welcome to Quinta, ${fullName.split(" ")[0]}!`,
    html,
  });
}

// ─── Staff invitation ────────────────────────────────────────────────────────

export async function sendStaffInviteEmail({
  to,
  fullName,
  restaurantName,
  role,
  tempPassword,
  loginUrl,
}: {
  to: string;
  fullName: string;
  restaurantName: string;
  role: string;
  tempPassword: string;
  loginUrl: string;
}) {
  const roleLabel = role === "admin" ? "Admin" : "Kitchen Staff";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e8e4de;">
    <div style="background:#1a1816;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-family:Georgia,serif;font-size:22px;color:#fff;letter-spacing:-0.02em;">Quinta</span>
      <span style="font-family:monospace;font-size:11px;color:rgba(255,255,255,0.5);letter-spacing:0.1em;">TEAM INVITE</span>
    </div>
    <div style="padding:28px 28px 24px;">
      <p style="font-family:Georgia,serif;font-size:22px;color:#1a1816;margin:0 0 8px;line-height:1.2;">
        You've been added to ${restaurantName}
      </p>
      <p style="font-size:14px;color:#7a766d;margin:0 0 24px;line-height:1.6;">
        Hi ${fullName.split(" ")[0]}, you now have access to the Quinta dashboard as <strong style="color:#1a1816;">${roleLabel}</strong>.
        Use the credentials below to sign in.
      </p>

      <div style="background:#f7f5f2;border-radius:8px;padding:16px 18px;margin-bottom:24px;border:1px solid #e8e4de;">
        <div style="margin-bottom:12px;">
          <div style="font-family:monospace;font-size:10px;color:#a8a397;letter-spacing:0.08em;margin-bottom:3px;">EMAIL</div>
          <div style="font-size:14px;color:#1a1816;">${to}</div>
        </div>
        <div>
          <div style="font-family:monospace;font-size:10px;color:#a8a397;letter-spacing:0.08em;margin-bottom:3px;">TEMPORARY PASSWORD</div>
          <div style="font-size:14px;color:#1a1816;font-family:monospace;letter-spacing:0.05em;">${tempPassword}</div>
        </div>
      </div>

      <a href="${loginUrl}" style="display:inline-block;padding:12px 24px;background:oklch(0.58 0.16 32);color:#fff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:500;">
        Sign in to Quinta →
      </a>

      <p style="font-size:12px;color:#a8a397;margin:16px 0 0;line-height:1.5;">
        Or copy this link into your browser:
      </p>
      <p style="font-size:12px;color:#44403a;margin:4px 0 16px;word-break:break-all;">
        <a href="${loginUrl}" style="color:oklch(0.58 0.16 32);text-decoration:underline;">${loginUrl}</a>
      </p>

      <p style="font-size:12px;color:#a8a397;margin:0;line-height:1.5;">
        Please change your password after your first sign-in from the Settings page.
      </p>
    </div>
    <div style="padding:14px 28px;background:#f7f5f2;font-size:11px;color:#aaa;font-family:monospace;text-align:center;letter-spacing:0.05em;line-height:1.8;">
      QUINTA · ${restaurantName.toUpperCase()}<br>
      <a href="${loginUrl}" style="color:#7a766d;text-decoration:none;">${loginUrl}</a>
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: `You've been invited to ${restaurantName} on Quinta`,
    html,
  });
}

// ─── Password reset ───────────────────────────────────────────────────────────

export async function sendPasswordResetEmail({ to, resetLink }: { to: string; resetLink: string }) {
  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e8e4de;">
    <div style="background:#1a1816;padding:20px 28px;display:flex;align-items:center;justify-content:space-between;">
      <span style="font-family:Georgia,serif;font-size:22px;color:#fff;letter-spacing:-0.02em;">Quinta</span>
      <span style="font-family:monospace;font-size:11px;color:rgba(255,255,255,0.5);letter-spacing:0.1em;">PASSWORD RESET</span>
    </div>
    <div style="padding:28px 28px 24px;">
      <p style="font-family:Georgia,serif;font-size:22px;color:#1a1816;margin:0 0 8px;line-height:1.2;">Reset your password</p>
      <p style="font-size:14px;color:#7a766d;margin:0 0 24px;line-height:1.5;">
        We received a request to reset the password for your Quinta account. Click the button below to choose a new password.
      </p>
      <a href="${resetLink}" style="display:inline-block;padding:12px 24px;background:oklch(0.58 0.16 32);color:#fff;border-radius:8px;text-decoration:none;font-size:14px;font-weight:500;">
        Reset password →
      </a>
      <p style="font-size:12px;color:#a8a397;margin:20px 0 0;line-height:1.5;">
        This link expires in 1 hour. If you didn't request a password reset, you can safely ignore this email.
      </p>
    </div>
    <div style="padding:14px 28px;background:#f7f5f2;font-size:11px;color:#aaa;font-family:monospace;text-align:center;letter-spacing:0.05em;">
      QUINTA · RESTAURANT QR ORDERING
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: "Reset your Quinta password",
    html,
  });
}

// ─── Customer receipt ─────────────────────────────────────────────────────────

export async function sendCustomerReceiptEmail(props: CustomerReceiptProps) {
  const { to, restaurantName, orderNumber, tableLabel, items, subtotal, tax, total } = props;

  const itemRows = items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #f0ede8;font-size:13px;vertical-align:top;">
            <span style="font-family:monospace;color:#888;font-size:11px;">${i.qty}×</span>
            ${i.name}${i.variant ? ` <span style="color:#888">(${i.variant})</span>` : ""}
            ${i.extras.length ? `<br><span style="font-size:11px;color:#888">+ ${i.extras.join(", ")}</span>` : ""}
          </td>
          <td style="padding:8px 0;border-bottom:1px solid #f0ede8;font-size:13px;text-align:right;font-family:monospace;vertical-align:top;white-space:nowrap;">$${i.total.toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:480px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e8e4de;">
    <div style="background:#1a1816;padding:20px 28px;">
      <div style="font-family:Georgia,serif;font-size:22px;color:#fff;letter-spacing:-0.02em;margin-bottom:4px;">Quinta</div>
      <div style="font-size:12px;color:rgba(255,255,255,0.5);">Your order is confirmed 🎉</div>
    </div>
    <div style="padding:24px 28px;">
      <div style="margin-bottom:20px;">
        <div style="font-family:Georgia,serif;font-size:26px;color:#1a1816;margin-bottom:2px;">#${orderNumber}</div>
        <div style="font-size:13px;color:#888;">${restaurantName}${tableLabel ? ` · ${tableLabel}` : ""}</div>
      </div>

      <table style="width:100%;border-collapse:collapse;">
        ${itemRows}
      </table>

      <div style="margin-top:18px;padding-top:14px;border-top:2px solid #f0ede8;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-bottom:4px;">
          <span>Subtotal</span><span style="font-family:monospace;">$${subtotal.toFixed(2)}</span>
        </div>
        ${tax > 0 ? `<div style="display:flex;justify-content:space-between;font-size:12px;color:#888;margin-bottom:4px;"><span>Tax (8.75%)</span><span style="font-family:monospace;">$${tax.toFixed(2)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:600;color:#1a1816;margin-top:6px;">
          <span>Total</span><span style="font-family:monospace;">$${total.toFixed(2)}</span>
        </div>
      </div>

      <div style="margin-top:20px;padding:14px;background:#f7f5f2;border-radius:8px;font-size:12px;color:#888;text-align:center;line-height:1.5;">
        Your food is being prepared. We'll bring it to your table — sit back and enjoy!
      </div>
    </div>
    <div style="padding:14px 28px;background:#f7f5f2;font-size:11px;color:#aaa;font-family:monospace;text-align:center;letter-spacing:0.05em;">
      QUINTA · ${restaurantName.toUpperCase()}
    </div>
  </div>
</body>
</html>`;

  await transporter.sendMail({
    from: FROM,
    to,
    subject: `Your order #${orderNumber} is confirmed — ${restaurantName}`,
    html,
  });
}
