export {};

// Auto-reconnect WhatsApp if a saved session exists (e.g. after server restart)
import("./lib/whatsapp")
  .then(({ initWAIfSaved }) => initWAIfSaved())
  .catch((err) => console.warn("WhatsApp auto-start failed:", err));

const required: Record<string, string> = {
  SESSION_SECRET: "32+ char random string for cookie encryption",
  SUPABASE_URL: "https://<ref>.supabase.co",
  SUPABASE_SECRET_KEY: "service_role key from Supabase Dashboard → API",
  DATABASE_URL: "postgres connection string (transaction pooler, port 6543)",
};

const missing = Object.entries(required).filter(([key]) => !process.env[key]);

if (missing.length > 0) {
  const lines = missing
    .map(([key, hint]) => `  ${key.padEnd(26)} ${hint}`)
    .join("\n");

  console.error(
    `\n\x1b[31m⛔  Missing required environment variables:\x1b[0m\n\n${lines}\n\n` +
      `  → Add them to .env.local (see .env.example)\n`,
  );

  if (process.env.NODE_ENV === "production") {
    process.exit(1);
  }
}
