import { NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { db } from "@/db";
import { orders, orderItems } from "@/db/schema";
import { eq, and, gte, lt, sql } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const session = await requireSession();
    const restaurantId = session.user!.restaurantId;

    const { searchParams } = new URL(request.url);
    const days = Math.min(Math.max(parseInt(searchParams.get("days") ?? "7", 10) || 7, 1), 90);

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - days * 2 * 24 * 60 * 60 * 1000);
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [currentOrders, prevOrders, todayOrders] = await Promise.all([
      db.select().from(orders).where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, sevenDaysAgo))),
      db.select().from(orders).where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, fourteenDaysAgo), lt(orders.placedAt, sevenDaysAgo))),
      db.select().from(orders).where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, todayStart))),
    ]);

    const revenue = currentOrders.reduce((s, o) => s + parseFloat(o.total), 0);
    const prevRevenue = prevOrders.reduce((s, o) => s + parseFloat(o.total), 0);
    const revenueChange = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

    const ordersCount = currentOrders.length;
    const prevOrdersCount = prevOrders.length;
    const ordersChange = prevOrdersCount > 0 ? ((ordersCount - prevOrdersCount) / prevOrdersCount) * 100 : 0;

    const avgTicket = ordersCount > 0 ? revenue / ordersCount : 0;
    const prevAvgTicket = prevOrdersCount > 0 ? prevRevenue / prevOrdersCount : 0;
    const avgTicketChange = prevAvgTicket > 0 ? ((avgTicket - prevAvgTicket) / prevAvgTicket) * 100 : 0;

    const todayRevenue = todayOrders.reduce((s, o) => s + parseFloat(o.total), 0);

    const [currentItems, prevItems] = await Promise.all([
      db
        .select({
          name: orderItems.menuItemName,
          ordersCount: sql<number>`cast(count(*) as int)`,
          revenue: sql<number>`cast(sum(${orderItems.totalPrice}) as float)`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, sevenDaysAgo)))
        .groupBy(orderItems.menuItemName)
        .orderBy(sql`count(*) desc`),
      db
        .select({
          name: orderItems.menuItemName,
          ordersCount: sql<number>`cast(count(*) as int)`,
        })
        .from(orderItems)
        .innerJoin(orders, eq(orderItems.orderId, orders.id))
        .where(and(eq(orders.restaurantId, restaurantId), gte(orders.placedAt, fourteenDaysAgo), lt(orders.placedAt, sevenDaysAgo)))
        .groupBy(orderItems.menuItemName),
    ]);

    const topItems = currentItems.slice(0, 5).map((i) => ({
      name: i.name,
      orders: i.ordersCount,
      revenue: Math.round(i.revenue * 100) / 100,
    }));

    const prevItemMap = new Map(prevItems.map((i) => [i.name, i.ordersCount]));
    const watchList = currentItems
      .map((item) => {
        const prevCount = prevItemMap.get(item.name);
        if (!prevCount) return null;
        const change = ((item.ordersCount - prevCount) / prevCount) * 100;
        if (change >= -10) return null;
        return { name: item.name, orders: item.ordersCount, revenue: Math.round(item.revenue * 100) / 100, change: Math.round(change) };
      })
      .filter((i): i is NonNullable<typeof i> => i !== null)
      .sort((a, b) => a.change - b.change)
      .slice(0, 3);

    const hourlyVolume = Array(12).fill(0);
    todayOrders.forEach((o) => {
      const h = new Date(o.placedAt).getHours();
      if (h >= 11 && h <= 22) hourlyVolume[h - 11]++;
    });

    // Repeat scans: % of tables that placed 2+ orders in the period
    // Group current orders by tableId, count tables with >1 order
    const tableOrderCounts = new Map<string, number>();
    currentOrders.forEach((o) => {
      if (o.tableId) {
        tableOrderCounts.set(o.tableId, (tableOrderCounts.get(o.tableId) ?? 0) + 1);
      }
    });
    const tablesWithOrders = tableOrderCounts.size;
    const tablesWithRepeat = [...tableOrderCounts.values()].filter((c) => c > 1).length;
    const repeatRate = tablesWithOrders > 0 ? Math.round((tablesWithRepeat / tablesWithOrders) * 100) : 0;

    // Compare to previous period
    const prevTableOrderCounts = new Map<string, number>();
    prevOrders.forEach((o) => {
      if (o.tableId) {
        prevTableOrderCounts.set(o.tableId, (prevTableOrderCounts.get(o.tableId) ?? 0) + 1);
      }
    });
    const prevTablesWithOrders = prevTableOrderCounts.size;
    const prevTablesWithRepeat = [...prevTableOrderCounts.values()].filter((c) => c > 1).length;
    const prevRepeatRate = prevTablesWithOrders > 0 ? Math.round((prevTablesWithRepeat / prevTablesWithOrders) * 100) : 0;
    const repeatRateChange = Math.round(repeatRate - prevRepeatRate);

    return NextResponse.json({
      stats: {
        revenue: Math.round(revenue * 100) / 100,
        revenueChange: Math.round(revenueChange * 10) / 10,
        orders: ordersCount,
        ordersChange: Math.round(ordersChange * 10) / 10,
        avgTicket: Math.round(avgTicket * 100) / 100,
        avgTicketChange: Math.round(avgTicketChange * 10) / 10,
        topItems,
        watchList,
        hourlyVolume,
        todayRevenue: Math.round(todayRevenue * 100) / 100,
        todayOrders: todayOrders.length,
        repeatRate,
        repeatRateChange,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err as NextResponse;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
