/**
 * Baileys WhatsApp singleton
 * Manages one persistent WA connection per server process.
 * Uses global to survive Next.js hot-reloads in dev.
 * Supports inbound customer ordering via AI-parsed messages.
 */

import path from "path";
import fs from "fs";

export type WAStatus = "disconnected" | "connecting" | "connected";

interface CustomerSession {
  step: "idle" | "greeted" | "ordering";
  lastSeen: number;
}

interface WAState {
  status: WAStatus;
  qr: string | null;
  restaurantId: string | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sock: any | null;
  sessions: Map<string, CustomerSession>;
}

declare global {
  var __waState: WAState | undefined;
}

function getState(): WAState {
  if (!global.__waState) {
    global.__waState = { status: "disconnected", qr: null, sock: null, restaurantId: null, sessions: new Map() };
  }
  return global.__waState;
}

const AUTH_DIR = path.resolve(process.cwd(), "whatsapp-auth");
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
const OLLAMA_URL = process.env.OLLAMA_API_URL || "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "gpt-oss:120b";

export function getWAStatus(): { status: WAStatus; qr: string | null } {
  const s = getState();
  return { status: s.status, qr: s.qr };
}

function getOrCreateSession(jid: string): CustomerSession {
  const state = getState();
  if (!state.sessions.has(jid)) {
    state.sessions.set(jid, { step: "idle", lastSeen: Date.now() });
  }
  const session = state.sessions.get(jid)!;
  session.lastSeen = Date.now();
  return session;
}

async function getRestaurantContext(restaurantId: string) {
  // Lazy import to avoid circular deps at module load time
  const { db } = await import("@/db");
  const { restaurants, menuItems, menuCategories } = await import("@/db/schema");
  const { eq, and } = await import("drizzle-orm");

  const [restaurant] = await db.select().from(restaurants).where(eq(restaurants.id, restaurantId)).limit(1);
  if (!restaurant) return null;

  const items = await db
    .select({ name: menuItems.name, price: menuItems.price, category: menuCategories.name })
    .from(menuItems)
    .leftJoin(menuCategories, eq(menuItems.categoryId, menuCategories.id))
    .where(and(eq(menuItems.restaurantId, restaurantId), eq(menuItems.status, "live")));

  return { restaurant, items };
}

async function parseOrderWithAI(message: string, menuText: string): Promise<{ summary: string; items: { name: string; qty: number; price: number }[]; total: number } | null> {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          {
            role: "system",
            content: `You are a restaurant order parser. Given a menu and a customer message, extract the order. Return ONLY valid JSON matching this schema: {"items": [{"name": string, "qty": number, "price": number}], "total": number, "summary": string} or null if no clear order. The "summary" should be a short human-readable order confirmation.`,
          },
          {
            role: "user",
            content: `Menu:\n${menuText}\n\nCustomer message: "${message}"\n\nExtract the order as JSON or return null if this is not an order.`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data.message?.content || "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

async function handleIncomingMessage(jid: string, text: string) {
  const state = getState();
  if (!state.restaurantId) return;

  const context = await getRestaurantContext(state.restaurantId);
  if (!context) return;

  const { restaurant, items } = context;
  const menuUrl = `${APP_URL}/menu/${restaurant.slug}`;
  const session = getOrCreateSession(jid);
  const phone = jid.replace("@s.whatsapp.net", "");

  const greetWords = /^(hi|hello|hey|menu|start|hola|salaam|salam|مرحبا|السلام)/i;

  if (session.step === "idle" || greetWords.test(text.trim())) {
    await sendWhatsAppMessage(phone,
      `👋 Welcome to *${restaurant.name}*!\n\nView our full menu and place your order here:\n${menuUrl}\n\nOr just tell me what you'd like — I'll take your order right here. 🍽️`
    );
    session.step = "greeted";
    return;
  }

  // Try to parse as an order
  const menuText = items.map((i) => `- ${i.name} ($${parseFloat(i.price).toFixed(2)})${i.category ? ` [${i.category}]` : ""}`).join("\n");
  const order = await parseOrderWithAI(text, menuText);

  if (order && order.items.length > 0) {
    // Create order in DB
    try {
      const { db } = await import("@/db");
      const { orders, orderItems } = await import("@/db/schema");
      const { nanoid } = await import("nanoid");

      const orderNumber = `WA-${nanoid(4).toUpperCase()}`;
      const subtotal = order.total;
      const tax = subtotal * 0.0875;
      const total = subtotal + tax;

      const [newOrder] = await db.insert(orders).values({
        restaurantId: state.restaurantId!,
        tableId: null,
        orderNumber,
        status: "pending",
        subtotal: String(subtotal.toFixed(2)),
        tax: String(tax.toFixed(2)),
        total: String(total.toFixed(2)),
        kitchenNotes: `WhatsApp order from ${phone}`,
      }).returning();

      await db.insert(orderItems).values(
        order.items.map((item) => ({
          orderId: newOrder.id,
          menuItemId: null,
          menuItemName: item.name,
          variantId: null,
          variantName: null,
          quantity: item.qty,
          unitPrice: String(item.price.toFixed(2)),
          totalPrice: String((item.price * item.qty).toFixed(2)),
          notes: null,
        }))
      );

      await sendWhatsAppMessage(phone,
        `✅ *Order confirmed!* (#${orderNumber})\n\n${order.summary}\n\n*Total: $${total.toFixed(2)}* (incl. tax)\n\nYour order has been sent to the kitchen. We'll have it ready shortly! 🙏`
      );
      session.step = "idle";
    } catch (err) {
      console.error("Failed to create WhatsApp order:", err);
      await sendWhatsAppMessage(phone, `Sorry, something went wrong placing your order. Please visit us at:\n${menuUrl}`);
    }
  } else {
    await sendWhatsAppMessage(phone,
      `I didn't quite catch that. You can:\n• View our menu: ${menuUrl}\n• Or describe what you'd like to order and I'll help you! 😊`
    );
  }
}

export async function startWA(restaurantId?: string): Promise<void> {
  const state = getState();

  if (restaurantId) state.restaurantId = restaurantId;

  if (state.status !== "disconnected" && state.sock) return;

  state.status = "connecting";
  state.qr = null;

  if (!fs.existsSync(AUTH_DIR)) fs.mkdirSync(AUTH_DIR, { recursive: true });

  const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore,
  } = await import("@whiskeysockets/baileys");

  const pino = (await import("pino")).default;
  const logger = pino({ level: "silent" });

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { state: authState, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger,
    auth: {
      creds: authState.creds,
      keys: makeCacheableSignalKeyStore(authState.keys, logger),
    },
    printQRInTerminal: true,
    browser: ["Quinta POS", "Chrome", "1.0.0"],
    syncFullHistory: false,
  });

  state.sock = sock;

  sock.ev.on("connection.update", (update: { connection?: string; lastDisconnect?: unknown; qr?: string }) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) { state.qr = qr; state.status = "connecting"; }

    if (connection === "open") {
      state.status = "connected";
      state.qr = null;
      console.log("✅ WhatsApp connected");
    }

    if (connection === "close") {
      const reason = (lastDisconnect as { error?: unknown })?.error;
      const statusCode = (reason as { output?: { statusCode?: number } })?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;

      console.log("WhatsApp disconnected. Reconnect:", shouldReconnect);
      state.sock = null;
      state.status = "disconnected";
      state.qr = null;

      if (shouldReconnect) {
        setTimeout(() => startWA(), 3000);
      } else {
        fs.rmSync(AUTH_DIR, { recursive: true, force: true });
      }
    }
  });

  sock.ev.on("creds.update", saveCreds);

  // Inbound message handler for customer ordering
  sock.ev.on("messages.upsert", async ({ messages, type }: { messages: unknown[]; type: string }) => {
    if (type !== "notify") return;
    for (const raw of messages) {
      const msg = raw as Record<string, unknown>;
      if ((msg.key as Record<string, unknown>)?.fromMe) continue;
      const jid = (msg.key as Record<string, unknown>)?.remoteJid as string | undefined;
      if (!jid || !jid.endsWith("@s.whatsapp.net")) continue; // skip groups/broadcast

      const msgContent = msg.message as Record<string, unknown> | undefined;
      const text: string =
        (msgContent?.conversation as string) ||
        ((msgContent?.extendedTextMessage as Record<string, unknown>)?.text as string) ||
        "";

      if (!text.trim()) continue;

      handleIncomingMessage(jid, text.trim()).catch((err) =>
        console.error("Error handling WA message:", err)
      );
    }
  });
}

export async function disconnectWA(): Promise<void> {
  const state = getState();
  if (state.sock) {
    await state.sock.logout();
    state.sock = null;
  }
  state.status = "disconnected";
  state.qr = null;
  state.restaurantId = null;
  state.sessions.clear();
  fs.rmSync(AUTH_DIR, { recursive: true, force: true });
}

export async function sendWhatsAppMessage(to: string, text: string): Promise<boolean> {
  const state = getState();
  if (state.status !== "connected" || !state.sock) return false;
  try {
    const normalized = to.replace(/\D/g, "");
    const jid = `${normalized}@s.whatsapp.net`;
    await state.sock.sendMessage(jid, { text });
    return true;
  } catch (err) {
    console.error("WhatsApp send error:", err);
    return false;
  }
}

export async function initWAIfSaved(): Promise<void> {
  const credsPath = path.join(AUTH_DIR, "creds.json");
  if (fs.existsSync(credsPath)) {
    await startWA();
  }
}
