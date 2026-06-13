"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { ROUTES } from "@/common/constants/routes";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

interface OrderItemExtra {
  extraName: string;
  price: string;
}

interface OrderItem {
  id: string;
  menuItemName: string;
  variantName: string | null;
  quantity: number;
  totalPrice: string;
  extras: OrderItemExtra[];
}

interface HistoryOrder {
  id: string;
  orderNumber: string;
  tableId: string | null;
  tableNumber: number | null;
  tableArea: string | null;
  status: string;
  kitchenNotes: string | null;
  subtotal: string;
  tax: string;
  total: string;
  placedAt: string;
  items: OrderItem[];
}

// Date presets
type Preset = "today" | "yesterday" | "7d" | "30d";

function getPresetRange(preset: Preset): { from: string; to: string } {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  if (preset === "today") {
    const s = fmt(now);
    return { from: s, to: s };
  }
  if (preset === "yesterday") {
    const y = new Date(now);
    y.setDate(y.getDate() - 1);
    const s = fmt(y);
    return { from: s, to: s };
  }
  if (preset === "7d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    return { from: fmt(start), to: fmt(now) };
  }
  // 30d
  const start = new Date(now);
  start.setDate(start.getDate() - 29);
  return { from: fmt(start), to: fmt(now) };
}

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

const PRESETS: { key: Preset; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
];

export default function OrderHistoryPage() {
  const [preset, setPreset] = useState<Preset>("7d");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const range = getPresetRange(preset);

  const { data, isLoading } = useQuery<{
    orders: HistoryOrder[];
    totalRevenue: number;
    count: number;
  }>({
    queryKey: QUERY_KEYS.ORDERS.HISTORY(range.from, range.to, search),
    queryFn: async () => {
      const params = new URLSearchParams({ from: range.from, to: range.to });
      if (search.trim()) params.set("q", search.trim());
      const { data } = await api.get(`/orders/history?${params}`);
      return data;
    },
    staleTime: 30000,
  });

  const orders = data?.orders ?? [];
  const totalRevenue = data?.totalRevenue ?? 0;
  const count = data?.count ?? 0;

  // Client-side table filter (by tableNumber/tableArea when DB search doesn't cover it)
  const filtered = search.trim()
    ? orders.filter((o) => {
        const q = search.toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          (o.tableNumber !== null && String(o.tableNumber).includes(q)) ||
          (o.tableArea?.toLowerCase().includes(q) ?? false)
        );
      })
    : orders;

  function exportCSV() {
    const rows = [
      ["Order #", "Table", "Area", "Date & Time", "Items", "Subtotal", "Tax", "Total"],
      ...filtered.map((o) => [
        o.orderNumber,
        o.tableNumber !== null ? `Table ${o.tableNumber}` : "",
        o.tableArea ?? "",
        new Date(o.placedAt).toLocaleString("en-US"),
        o.items.map((i) => `${i.quantity}x ${i.menuItemName}${i.variantName ? ` (${i.variantName})` : ""}`).join(" | "),
        parseFloat(o.subtotal).toFixed(2),
        parseFloat(o.tax).toFixed(2),
        parseFloat(o.total).toFixed(2),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${range.from}-to-${range.to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          padding: "16px 28px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexShrink: 0,
          gap: 12,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link
            href={ROUTES.ADMIN.ORDERS}
            style={{
              display: "flex",
              alignItems: "center",
              padding: 6,
              borderRadius: "var(--r-sm)",
              border: "1px solid var(--hairline)",
              background: "var(--surface)",
              color: "var(--fg-2)",
              textDecoration: "none",
            }}
          >
            <Icon name="arrow-left" size={15} />
          </Link>
          <div>
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 28, margin: 0, lineHeight: 1 }}>
              Order history
            </h1>
            <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 3, fontFamily: "var(--font-mono)" }}>
              {isLoading ? "Loading…" : `${count} ORDER${count !== 1 ? "S" : ""} · $${totalRevenue.toFixed(2)}`}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {/* Search */}
          <div style={{ position: "relative", width: 200 }}>
            <Icon
              name="search"
              size={14}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--fg-3)",
              }}
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Order # or table…"
              style={{ paddingLeft: 32, fontSize: 13, width: "100%" }}
            />
          </div>
          {/* Export */}
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid var(--hairline)",
              background: "var(--surface)",
              fontSize: 13,
              cursor: filtered.length === 0 ? "default" : "pointer",
              color: filtered.length === 0 ? "var(--fg-4)" : "var(--fg-2)",
              fontWeight: 500,
              whiteSpace: "nowrap",
            }}
          >
            <Icon name="download" size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date preset chips */}
      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "12px 28px",
          borderBottom: "1px solid var(--hairline)",
          flexShrink: 0,
          flexWrap: "wrap",
        }}
      >
        {PRESETS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPreset(p.key)}
            style={{
              padding: "5px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: preset === p.key ? 500 : 400,
              border: "1px solid",
              cursor: "pointer",
              borderColor: preset === p.key ? "var(--fg)" : "var(--hairline)",
              background: preset === p.key ? "var(--fg)" : "var(--surface)",
              color: preset === p.key ? "var(--bg)" : "var(--fg-2)",
              transition: "all 0.12s",
            }}
          >
            {p.label}
          </button>
        ))}
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "var(--fg-3)",
            fontFamily: "var(--font-mono)",
          }}
        >
          {range.from === range.to ? range.from : `${range.from} → ${range.to}`}
        </div>
      </div>

      {/* Table */}
      <div style={{ flex: 1, overflow: "auto" }}>
        {isLoading ? (
          <div style={{ padding: "0 28px" }}>
            {/* Header row skeleton */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 100px 160px 60px 90px 90px",
                gap: 12,
                padding: "10px 0",
                borderBottom: "1px solid var(--hairline)",
              }}
            >
              {[70, 60, 90, 40, 70, 55].map((w, i) => (
                <Skeleton key={i} width={w} height={11} radius="var(--r-sm)" />
              ))}
            </div>
            {/* Row skeletons */}
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 100px 160px 60px 90px 90px",
                  gap: 12,
                  alignItems: "center",
                  padding: "0",
                  height: 52,
                  borderBottom: "1px solid var(--hairline)",
                }}
              >
                <Skeleton width="55%" height={13} radius="var(--r-sm)" />
                <Skeleton width="70%" height={13} radius="var(--r-sm)" />
                <Skeleton width="80%" height={13} radius="var(--r-sm)" />
                <Skeleton width={30} height={13} radius="var(--r-sm)" style={{ margin: "0 auto" }} />
                <Skeleton width={50} height={13} radius="var(--r-sm)" style={{ marginLeft: "auto" }} />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              height: 200,
              color: "var(--fg-4)",
            }}
          >
            <Icon name="clock" size={28} />
            <span style={{ fontSize: 13 }}>No orders found for this period</span>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr
                style={{
                  color: "var(--fg-3)",
                  fontSize: 11,
                  letterSpacing: "0.08em",
                  fontFamily: "var(--font-mono)",
                  position: "sticky",
                  top: 0,
                  background: "var(--bg)",
                  zIndex: 1,
                }}
              >
                <th style={{ textAlign: "left", padding: "10px 28px", fontWeight: 400 }}>ORDER</th>
                <th style={{ textAlign: "left", padding: "10px 12px", fontWeight: 400 }}>TABLE</th>
                <th style={{ textAlign: "left", padding: "10px 12px", fontWeight: 400, minWidth: 140 }}>TIME</th>
                <th style={{ textAlign: "center", padding: "10px 12px", fontWeight: 400, width: 60 }}>ITEMS</th>
                <th style={{ textAlign: "center", padding: "10px 12px", fontWeight: 400, width: 90 }}>STATUS</th>
                <th style={{ textAlign: "right", padding: "10px 28px", fontWeight: 400, width: 90 }}>TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const expanded = expandedId === order.id;
                return (
                  <>
                    <tr
                      key={order.id}
                      onClick={() => setExpandedId(expanded ? null : order.id)}
                      style={{
                        borderTop: "1px solid var(--hairline)",
                        cursor: "pointer",
                        background: expanded ? "var(--surface)" : "transparent",
                        transition: "background 0.1s",
                      }}
                    >
                      <td style={{ padding: "13px 28px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <Icon
                            name={expanded ? "chevron-down" : "chevron-right"}
                            size={13}
                            style={{ color: "var(--fg-3)", flexShrink: 0 }}
                          />
                          <span style={{ fontFamily: "var(--font-mono)", fontWeight: 500 }}>
                            #{order.orderNumber}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: "13px 12px" }}>
                        {order.tableNumber !== null ? (
                          <span style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                            <span style={{ fontFamily: "var(--font-serif)", fontSize: 17, lineHeight: 1 }}>
                              T·{String(order.tableNumber).padStart(2, "0")}
                            </span>
                            {order.tableArea && (
                              <span style={{ fontSize: 10, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
                                {order.tableArea.toUpperCase()}
                              </span>
                            )}
                          </span>
                        ) : (
                          <span style={{ color: "var(--fg-4)" }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: "13px 12px", color: "var(--fg-2)" }}>
                        {formatDateTime(order.placedAt)}
                      </td>
                      <td style={{ padding: "13px 12px", textAlign: "center", fontFamily: "var(--font-mono)", color: "var(--fg-3)" }}>
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td style={{ padding: "13px 12px", textAlign: "center" }}>
                        {order.status === "refunded" ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 500, background: "oklch(0.55 0.18 25 / .1)", color: "var(--danger)", border: "1px solid oklch(0.55 0.18 25 / .2)" }}>
                            REFUNDED
                          </span>
                        ) : order.status === "cancelled" ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 500, background: "var(--bg-3)", color: "var(--fg-4)", border: "1px solid var(--hairline)" }}>
                            CANCELLED
                          </span>
                        ) : (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 8px", borderRadius: 999, fontSize: 10, fontFamily: "var(--font-mono)", fontWeight: 500, background: "oklch(0.55 0.10 150 / .1)", color: "var(--ok)", border: "1px solid oklch(0.55 0.10 150 / .2)" }}>
                            DELIVERED
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "13px 28px", textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 500, color: order.status === "refunded" ? "var(--fg-4)" : "inherit", textDecoration: order.status === "refunded" ? "line-through" : "none" }}>
                        ${parseFloat(order.total).toFixed(2)}
                      </td>
                    </tr>

                    {expanded && (
                      <tr key={`${order.id}-expanded`} style={{ background: "var(--surface)" }}>
                        <td colSpan={6} style={{ padding: "0 28px 16px 28px", borderBottom: "1px solid var(--hairline)" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 20, alignItems: "start" }}>
                            {/* Items list */}
                            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                              {order.items.map((item) => (
                                <li
                                  key={item.id}
                                  style={{ display: "flex", gap: 10, fontSize: 13, alignItems: "flex-start" }}
                                >
                                  <span
                                    style={{
                                      fontFamily: "var(--font-mono)",
                                      fontSize: 11,
                                      color: "var(--fg-3)",
                                      minWidth: 20,
                                      paddingTop: 1,
                                    }}
                                  >
                                    {item.quantity}×
                                  </span>
                                  <div style={{ flex: 1 }}>
                                    <span>
                                      {item.menuItemName}
                                      {item.variantName ? ` (${item.variantName})` : ""}
                                    </span>
                                    {item.extras.length > 0 && (
                                      <span
                                        style={{
                                          display: "block",
                                          fontSize: 11,
                                          color: "var(--fg-3)",
                                          marginTop: 2,
                                        }}
                                      >
                                        + {item.extras.map((e) => e.extraName).join(", ")}
                                      </span>
                                    )}
                                  </div>
                                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)", flexShrink: 0 }}>
                                    ${parseFloat(item.totalPrice).toFixed(2)}
                                  </span>
                                </li>
                              ))}
                            </ul>

                            {/* Totals summary */}
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: 4,
                                fontSize: 12,
                                fontFamily: "var(--font-mono)",
                                minWidth: 140,
                                padding: "4px 0",
                              }}
                            >
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, color: "var(--fg-3)" }}>
                                <span>Subtotal</span>
                                <span>${parseFloat(order.subtotal).toFixed(2)}</span>
                              </div>
                              {parseFloat(order.tax) > 0 && (
                                <div style={{ display: "flex", justifyContent: "space-between", gap: 16, color: "var(--fg-3)" }}>
                                  <span>Tax</span>
                                  <span>${parseFloat(order.tax).toFixed(2)}</span>
                                </div>
                              )}
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  gap: 16,
                                  fontWeight: 600,
                                  borderTop: "1px solid var(--hairline)",
                                  paddingTop: 4,
                                  marginTop: 2,
                                }}
                              >
                                <span>Total</span>
                                <span>${parseFloat(order.total).toFixed(2)}</span>
                              </div>
                              {order.kitchenNotes && (
                                <div
                                  style={{
                                    marginTop: 8,
                                    padding: "6px 8px",
                                    background: "var(--accent-soft)",
                                    color: "var(--accent)",
                                    borderRadius: "var(--r-sm)",
                                    fontSize: 11,
                                    display: "flex",
                                    gap: 5,
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <Icon name="flame" size={11} style={{ flexShrink: 0, marginTop: 1 }} />
                                  <span>{order.kitchenNotes}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>

            {/* Summary footer */}
            <tfoot>
              <tr style={{ borderTop: "2px solid var(--hairline)" }}>
                <td
                  colSpan={4}
                  style={{
                    padding: "12px 28px",
                    fontSize: 12,
                    color: "var(--fg-3)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {filtered.length} ORDER{filtered.length !== 1 ? "S" : ""}
                </td>
                <td
                  style={{
                    padding: "12px 28px",
                    textAlign: "right",
                    fontFamily: "var(--font-mono)",
                    fontWeight: 600,
                    fontSize: 14,
                  }}
                >
                  ${filtered.reduce((s, o) => s + parseFloat(o.total), 0).toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>
    </div>
  );
}
