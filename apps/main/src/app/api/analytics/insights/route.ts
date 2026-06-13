/**
 * GET /api/analytics/insights
 * Fetches real order data → sends to AI → returns 3 actionable business insights.
 * Results are cached for 1 hour per restaurant using a simple in-process Map.
 */

import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";
import { eq, and, gte, lt, sql } from "drizzle-orm";

const OLLAMA_URL = process.env.OLLAMA_API_URL ?? "https://ollama.com/v1";
const OLLAMA_KEY = process.env.OLLAMA_API_KEY ?? "";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "gpt-oss:120b";

// Simple in-process cache: restaurantId → { insights, generatedAt }
const cache = new Map<string, { insights: Insight[]; generatedAt: number }>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export interface Insight {
  title: string;
  detail: string;
  type: "opportunity" | "warning" | "tip";
}

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const { searchParams } = new URL(request.url);
    const force = searchParams.get("refresh") === "1";

    // Return cached result if fresh
    const cached = cache.get(restaurantId);
    if (!force && cached && Date.now() - cached.generatedAt < CACHE_TTL_MS) {
      return NextResponse.json({ insights: cached.insights, cached: true });
    }

    // ── Gather real stats for the last 14 days ────────────────────────────
    const now = new Date();
    const d14ago = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const d7ago = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [currentOrders, prevOrders, currentItems, prevItems] = await Promise.all([
      db.select().from(orders).where(
        and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, d7ago))
      ),
      db.select().from(orders).where(
        and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, d14ago), lt(orders.placedAt, d7ago))
      ),
      db.select({
        name: orderItems.menuItemName,
        qty: sql<number>`cast(sum(${orderItems.quantity}) as int)`,
        revenue: sql<number>`cast(sum(${orderItems.totalPrice}) as float)`,
      })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, d7ago)))
        .groupBy(orderItems.menuItemName)
        .orderBy(sql`sum(${orderItems.quantity}) desc`),
      db.select({
        name: orderItems.menuItemName,
        qty: sql<number>`cast(sum(${orderItems.quantity}) as int)`,
      })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, d14ago), lt(orders.placedAt, d7ago)))
        .groupBy(orderItems.menuItemName),
    ]);

    // Hourly distribution for peak detection
    const hourBuckets = Array(24).fill(0);
    currentOrders.forEach((o) => {
      hourBuckets[new Date(o.placedAt).getHours()]++;
    });
    const peakHour = hourBuckets.indexOf(Math.max(...hourBuckets));
    const peakHourLabel = peakHour === 0 ? "12am" : peakHour < 12 ? `${peakHour}am` : peakHour === 12 ? "12pm" : `${peakHour - 12}pm`;

    const currentRevenue = currentOrders.reduce((s, o) => s + parseFloat(o.total), 0);
    const prevRevenue = prevOrders.reduce((s, o) => s + parseFloat(o.total), 0);
    const revenueChange = prevRevenue > 0 ? ((currentRevenue - prevRevenue) / prevRevenue) * 100 : 0;

    const prevItemMap = new Map(prevItems.map((i) => [i.name, i.qty]));
    const itemsWithChange = currentItems.map((item) => {
      const prev = prevItemMap.get(item.name) ?? 0;
      const change = prev > 0 ? ((item.qty - prev) / prev) * 100 : 0;
      return { ...item, change };
    });

    const declining = itemsWithChange.filter((i) => i.change <= -15).sort((a, b) => a.change - b.change);
    const rising = itemsWithChange.filter((i) => i.change >= 20).sort((a, b) => b.change - a.change);
    const top3 = currentItems.slice(0, 3).map((i) => `${i.name} (${i.qty} orders, $${Math.round(i.revenue)})`).join(", ");
    const declining3 = declining.slice(0, 3).map((i) => `${i.name} (${Math.round(i.change)}%)`).join(", ");

    // If not enough real data, return a "no data yet" response
    if (currentOrders.length < 3) {
      const fallback: Insight[] = [
        {
          title: "Not enough data yet",
          detail: "Place a few orders to start seeing AI-powered insights about your menu and sales patterns.",
          type: "tip",
        },
      ];
      cache.set(restaurantId, { insights: fallback, generatedAt: Date.now() });
      return NextResponse.json({ insights: fallback, cached: false });
    }

    // ── Build AI prompt ───────────────────────────────────────────────────
    const prompt = `You are a restaurant analytics advisor. Based on the following real sales data, provide exactly 3 concise, actionable insights for the restaurant owner.

SALES DATA (last 7 days vs previous 7 days):
- Total orders: ${currentOrders.length} (prev: ${prevOrders.length})
- Revenue: $${Math.round(currentRevenue)} (${revenueChange >= 0 ? "+" : ""}${Math.round(revenueChange)}% vs prev week)
- Avg ticket: $${currentOrders.length > 0 ? Math.round(currentRevenue / currentOrders.length) : 0}
- Peak hour: ${peakHourLabel}
- Top items: ${top3 || "insufficient data"}
${declining3 ? `- Declining items (>15% drop): ${declining3}` : ""}
${rising.length > 0 ? `- Rising items: ${rising.slice(0, 2).map((i) => `${i.name} (+${Math.round(i.change)}%)`).join(", ")}` : ""}

Return ONLY a valid JSON array with exactly 3 objects, no markdown, no explanation:
[
  {
    "title": "Short actionable title (max 8 words)",
    "detail": "1-2 sentences with specific numbers from the data above.",
    "type": "opportunity" | "warning" | "tip"
  }
]

Rules:
- Use "warning" for declining items or revenue drops
- Use "opportunity" for upsell chances or rising trends
- Use "tip" for operational improvements (timing, prep)
- Be specific — reference actual item names and percentages from the data
- Do not invent data not present above`;

    const res = await fetch(`${OLLAMA_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: OLLAMA_KEY,
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.4,
        max_tokens: 800,
      }),
    });

    if (!res.ok) {
      throw new Error(`AI API error: ${res.status}`);
    }

    const aiData = await res.json() as { choices: { message: { content: string } }[] };
    const raw = aiData.choices?.[0]?.message?.content ?? "";

    if (!raw.trim()) {
      throw new Error("AI returned empty response");
    }

    // Strip markdown fences if present, also handle responses that start mid-array
    const jsonStr = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();

    let parsed: Insight[];
    try {
      parsed = JSON.parse(jsonStr) as Insight[];
    } catch {
      // Model sometimes wraps in an object or adds prose — try to extract the array
      const arrayMatch = jsonStr.match(/\[[\s\S]*\]/);
      if (!arrayMatch) throw new Error(`AI response is not parseable JSON: ${jsonStr.slice(0, 100)}`);
      parsed = JSON.parse(arrayMatch[0]) as Insight[];
    }

    const insights: Insight[] = parsed
      .slice(0, 3)
      .map((ins) => ({
        title: String(ins.title || "").slice(0, 80),
        detail: String(ins.detail || "").slice(0, 200),
        type: (["opportunity", "warning", "tip"].includes(ins.type) ? ins.type : "tip") as Insight["type"],
      }));

    cache.set(restaurantId, { insights, generatedAt: Date.now() });
    return NextResponse.json({ insights, cached: false });
  } catch (err) {
    if (err instanceof Response) return err;
    console.error("AI insights error:", err);
    return NextResponse.json({ error: "Failed to generate insights" }, { status: 500 });
  }
}
