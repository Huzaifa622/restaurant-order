"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { ROUTES } from "@/common/constants/routes";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/providers/user-provider";
import { useRealtimeOrders } from "@/hooks/use-realtime-orders";
import { useOrderAlerts } from "@/hooks/use-order-alerts";
import type { OrderStatus } from "@/common/types";

interface OrderItem {
  id: string;
  menuItemName: string;
  variantName: string | null;
  quantity: number;
  totalPrice: string;
  extras: { extraName: string; price: string }[];
}

interface Order {
  id: string;
  orderNumber: string;
  tableId: string | null;
  tableNumber: number | null;
  tableArea: string | null;
  status: OrderStatus;
  note: string | null;
  total: string;
  createdAt: string;
  stripePaymentIntentId: string | null;
  items: OrderItem[];
}

const COLUMNS: { key: OrderStatus; label: string; color: string; nextStatus: OrderStatus | null; actionLabel: string | null }[] = [
  { key: "pending", label: "Pending", color: "var(--accent)", nextStatus: "preparing", actionLabel: "Start →" },
  { key: "preparing", label: "Preparing", color: "oklch(0.55 0.13 75)", nextStatus: "ready", actionLabel: "Mark ready →" },
  { key: "ready", label: "Ready", color: "var(--ok)", nextStatus: "delivered", actionLabel: "Delivered →" },
  { key: "delivered", label: "Delivered", color: "var(--fg-4)", nextStatus: null, actionLabel: null },
];

function minutesAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}

function RefundModal({
  order,
  isPending,
  onConfirm,
  onClose,
}: {
  order: Order;
  isPending: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.45)", backdropFilter: "blur(2px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--surface)",
          border: "1px solid var(--hairline-2)",
          borderRadius: "var(--r-lg)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
          width: "100%",
          maxWidth: 400,
          padding: 24,
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-4)", letterSpacing: "0.1em", marginBottom: 4 }}>
              REFUND ORDER
            </div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, lineHeight: 1 }}>
              #{order.orderNumber}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{ padding: 6, background: "none", border: "1px solid var(--hairline)", borderRadius: "var(--r-sm)", cursor: "pointer", color: "var(--fg-3)", marginTop: 2 }}
          >
            <Icon name="x" size={14} />
          </button>
        </div>

        {/* Order summary */}
        <div style={{ background: "var(--bg-2)", borderRadius: "var(--r-md)", padding: "12px 14px", marginBottom: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
            {order.items.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--fg-2)" }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-4)", marginRight: 5 }}>{item.quantity}×</span>
                  {item.menuItemName}{item.variantName ? ` (${item.variantName})` : ""}
                </span>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>
                  ${parseFloat(item.totalPrice).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: 8, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 12, color: "var(--fg-3)" }}>Total to refund</span>
            <span style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1 }}>
              ${parseFloat(order.total).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Warning */}
        <div style={{ display: "flex", gap: 8, padding: "10px 12px", background: "oklch(0.55 0.18 25 / .07)", border: "1px solid oklch(0.55 0.18 25 / .2)", borderRadius: "var(--r-md)", marginBottom: 20 }}>
          <Icon name="flame" size={14} style={{ color: "var(--danger)", flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 12, color: "var(--danger)", margin: 0, lineHeight: 1.5 }}>
            This will immediately issue a full refund via Stripe. The amount will appear on the customer&apos;s card within 5–10 business days. This cannot be undone.
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onClose}
            disabled={isPending}
            style={{
              flex: 1, padding: "10px 0", borderRadius: "var(--r-md)",
              border: "1px solid var(--hairline-2)", background: "var(--bg-2)",
              color: "var(--fg-2)", fontSize: 13, fontWeight: 500, cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isPending}
            style={{
              flex: 1, padding: "10px 0", borderRadius: "var(--r-md)",
              border: "none", background: "var(--danger)",
              color: "#fff", fontSize: 13, fontWeight: 600,
              cursor: isPending ? "not-allowed" : "pointer",
              opacity: isPending ? 0.7 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
          >
            {isPending ? "Processing…" : `Refund $${parseFloat(order.total).toFixed(2)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

function isOverdue(createdAt: string, status: OrderStatus) {
  if (status === "delivered") return false;
  const mins = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000);
  return mins > 20;
}

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const { user } = useUser();

  // Realtime subscription — replaces the 15 s polling loop.
  // A 60 s refetchInterval stays as a safety net for reconnection gaps.
  useRealtimeOrders(user?.restaurantId);

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: QUERY_KEYS.ORDERS.LIST,
    queryFn: async () => {
      const { data } = await api.get<{ orders: Order[] }>("/orders");
      return data.orders;
    },
    refetchInterval: 60000, // fallback — Realtime handles instant updates
  });

  // Sound + browser notification when a new pending order arrives
  useOrderAlerts(orders);

  const { mutate: updateStatus } = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      await api.patch(`/orders/${id}/status`, { status });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.LIST }),
  });

  const { mutate: refundOrder, isPending: refunding } = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/orders/${id}/refund`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.LIST }),
  });

  const [search, setSearch] = useState("");
  const [refundTarget, setRefundTarget] = useState<Order | null>(null);

  const filteredOrders = search.trim()
    ? orders.filter((o) => {
        const q = search.toLowerCase().trim();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          (o.tableNumber !== null && String(o.tableNumber).includes(q)) ||
          (o.tableArea?.toLowerCase().includes(q) ?? false)
        );
      })
    : orders;

  const pending = orders.filter((o) => o.status === "pending");
  const preparing = orders.filter((o) => o.status === "preparing");
  const tonight = orders.reduce((s, o) => s + parseFloat(o.total || "0"), 0);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Refund confirmation modal */}
      {refundTarget && (
        <RefundModal
          order={refundTarget}
          isPending={refunding}
          onConfirm={() => {
            refundOrder(refundTarget.id, {
              onSuccess: () => setRefundTarget(null),
            });
          }}
          onClose={() => setRefundTarget(null)}
        />
      )}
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
        }}
      >
        <div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 28,
              margin: 0,
              lineHeight: 1,
            }}
          >
            Live orders
          </h1>
          <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 4, fontFamily: "var(--font-mono)" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: "var(--ok)",
                  boxShadow: "0 0 0 3px oklch(0.55 0.10 150 / .2)",
                }}
              />
              LIVE · {orders.filter((o) => o.status !== "delivered").length} ACTIVE{search.trim() ? ` · ${filteredOrders.length} MATCHING` : ""}
            </span>
          </div>
        </div>
        <div className="hide-mobile" style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ position: "relative" }}>
            <Icon name="search" size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--fg-3)" }} />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Table or order #…"
              style={{ paddingLeft: 32, fontSize: 12, width: 180 }}
            />
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          {[
            { l: "In queue", v: String(pending.length + preparing.length) },
            { l: "Tonight", v: `$${tonight.toFixed(0)}` },
          ].map((k) => (
            <div key={k.l} style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", letterSpacing: "0.1em" }}>
                {k.l.toUpperCase()}
              </div>
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 22,
                  lineHeight: 1,
                }}
              >
                {k.v}
              </div>
            </div>
          ))}
          <div style={{ width: 1, height: 32, background: "var(--hairline)" }} />
          <Link
            href={ROUTES.ADMIN.ORDERS_HISTORY}
            style={{
              padding: "7px 12px",
              borderRadius: "var(--r-sm)",
              border: "1px solid var(--hairline)",
              background: "var(--surface)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "var(--fg-2)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            <Icon name="clock" size={14} />
            History
          </Link>
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.LIST })}
            style={{
              padding: 8,
              borderRadius: "var(--r-sm)",
              border: "1px solid var(--hairline)",
              background: "var(--surface)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Icon name="refresh" size={15} />
          </button>
          </div>
        </div>
      </div>

      {/* Kanban */}
      {isLoading ? (
        <div
          className="kanban-board"
          style={{ flex: 1, gap: 1, minHeight: 0, overflow: "hidden" }}
        >
          {COLUMNS.map((col) => (
            <div
              key={col.key}
              style={{ background: "var(--bg)", display: "flex", flexDirection: "column", minHeight: 0 }}
            >
              {/* Column header skeleton */}
              <div
                style={{
                  padding: "14px 16px",
                  borderBottom: "1px solid var(--hairline)",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Skeleton width={7} height={7} radius="50%" />
                <Skeleton width="55%" height={14} radius="var(--r-sm)" />
              </div>
              {/* Card skeletons */}
              <div style={{ flex: 1, padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                {[120, 100, 140].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--hairline)",
                      borderRadius: "var(--r-md)",
                      padding: 12,
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <Skeleton width="40%" height={22} radius="var(--r-sm)" />
                      <Skeleton width={52} height={18} radius={999} />
                    </div>
                    <Skeleton width="60%" height={11} radius="var(--r-sm)" />
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 4 }}>
                      <Skeleton width="80%" height={12} radius="var(--r-sm)" />
                      <Skeleton width="65%" height={12} radius="var(--r-sm)" />
                    </div>
                    <div
                      style={{
                        paddingTop: 10,
                        borderTop: "1px dashed var(--hairline)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Skeleton width={40} height={12} radius="var(--r-sm)" />
                      <Skeleton width={72} height={26} radius="var(--r-sm)" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="kanban-board"
          style={{
            flex: 1,
            gap: 1,
            minHeight: 0,
            overflow: "hidden",
          }}
        >
          {COLUMNS.map((col) => {
            const colOrders = filteredOrders.filter((o) => o.status === col.key);
            return (
              <div
                key={col.key}
                style={{
                  background: "var(--bg)",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                }}
              >
                <div
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid var(--hairline)",
                    flexShrink: 0,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 7, height: 7, borderRadius: 999, background: col.color }} />
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{col.label}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>
                      {colOrders.length}
                    </span>
                  </div>
                </div>
                <div
                  className="scroll"
                  style={{
                    flex: 1,
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                    overflowY: "auto",
                  }}
                >
                  {colOrders.length === 0 && (
                    <div
                      style={{
                        textAlign: "center",
                        color: "var(--fg-4)",
                        fontSize: 12,
                        paddingTop: 24,
                        fontFamily: "var(--font-mono)",
                      }}
                    >
                      EMPTY
                    </div>
                  )}
                  {colOrders.map((order) => {
                    const urgent = isOverdue(order.createdAt, order.status);
                    return (
                      <div
                        key={order.id}
                        style={{
                          background: "var(--surface)",
                          border: "1px solid var(--hairline)",
                          borderRadius: "var(--r-md)",
                          padding: 12,
                          position: "relative",
                          boxShadow: urgent
                            ? "0 0 0 2px var(--accent), 0 4px 16px rgba(217,93,57,0.2)"
                            : "var(--shadow-sm)",
                        }}
                      >
                        {urgent && (
                          <div
                            style={{
                              position: "absolute",
                              top: -8,
                              left: 10,
                              background: "var(--accent)",
                              color: "#fff",
                              fontSize: 9,
                              padding: "2px 7px",
                              borderRadius: 999,
                              fontWeight: 600,
                              letterSpacing: "0.06em",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            OVERDUE
                          </div>
                        )}

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                          <div>
                            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                              <span style={{ fontFamily: "var(--font-serif)", fontSize: 22, lineHeight: 1 }}>
                                {order.tableNumber ? `T·${String(order.tableNumber).padStart(2, "0")}` : "—"}
                              </span>
                              {order.tableArea && (
                                <span style={{ fontSize: 10, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
                                  {order.tableArea.toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", marginTop: 1 }}>
                              #{order.orderNumber} · {minutesAgo(order.createdAt)}
                            </div>
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              padding: "2px 7px",
                              borderRadius: 999,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              background: urgent ? "var(--accent)" : "var(--bg-2)",
                              color: urgent ? "#fff" : "var(--fg-2)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            <Icon name="clock" size={10} stroke={2} />
                            {minutesAgo(order.createdAt)}
                          </div>
                        </div>

                        <ul
                          style={{
                            listStyle: "none",
                            padding: 0,
                            margin: "12px 0 0",
                            display: "flex",
                            flexDirection: "column",
                            gap: 4,
                          }}
                        >
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              style={{
                                fontSize: 13,
                                lineHeight: 1.35,
                                display: "flex",
                                gap: 8,
                              }}
                            >
                              <span
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  color: "var(--fg-3)",
                                  minWidth: 14,
                                  fontSize: 11,
                                  paddingTop: 1,
                                }}
                              >
                                {item.quantity}×
                              </span>
                              <span style={{ flex: 1 }}>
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
                                      marginTop: 1,
                                    }}
                                  >
                                    + {item.extras.map((e) => e.extraName).join(", ")}
                                  </span>
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>

                        {order.note && (
                          <div
                            style={{
                              marginTop: 10,
                              padding: "6px 10px",
                              background: "var(--accent-soft)",
                              color: "var(--accent)",
                              borderRadius: "var(--r-sm)",
                              fontSize: 11,
                              display: "flex",
                              gap: 6,
                              alignItems: "flex-start",
                            }}
                          >
                            <Icon name="flame" size={11} style={{ flexShrink: 0, marginTop: 1 }} />
                            <span>{order.note}</span>
                          </div>
                        )}

                        {order.stripePaymentIntentId && order.status !== "refunded" && (
                          <div style={{ marginTop: 8 }}>
                            <button
                              onClick={() => setRefundTarget(order)}
                              style={{
                                width: "100%", padding: "5px 10px", fontSize: 11,
                                borderRadius: "var(--r-sm)", border: "1px solid var(--danger)",
                                background: "transparent", color: "var(--danger)",
                                cursor: "pointer", fontWeight: 500,
                              }}
                            >
                              Refund
                            </button>
                          </div>
                        )}
                        <div
                          style={{
                            marginTop: 12,
                            paddingTop: 10,
                            borderTop: "1px dashed var(--hairline)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)" }}>
                            ${parseFloat(order.total).toFixed(2)}
                          </span>
                          {col.nextStatus && col.actionLabel && (
                            <button
                              onClick={() => updateStatus({ id: order.id, status: col.nextStatus! })}
                              style={{
                                padding: "5px 10px",
                                fontSize: 12,
                                borderRadius: "var(--r-sm)",
                                border: "1px solid",
                                cursor: "pointer",
                                fontWeight: 500,
                                ...(col.key === "pending"
                                  ? {
                                      background: "var(--fg)",
                                      color: "var(--bg)",
                                      borderColor: "var(--fg)",
                                    }
                                  : col.key === "preparing"
                                  ? {
                                      background: "var(--accent)",
                                      color: "#fff",
                                      borderColor: "var(--accent)",
                                    }
                                  : {
                                      background: "var(--fg)",
                                      color: "var(--bg)",
                                      borderColor: "var(--fg)",
                                    }),
                              }}
                            >
                              {col.actionLabel}
                            </button>
                          )}
                          {!col.nextStatus && order.status !== "refunded" && (
                            <span style={{ fontSize: 11, color: "var(--fg-3)", display: "flex", alignItems: "center", gap: 4 }}>
                              <Icon name="check" size={11} /> Closed
                            </span>
                          )}
                          {order.status === "refunded" && (
                            <span style={{ fontSize: 11, color: "var(--danger)", display: "flex", alignItems: "center", gap: 4 }}>
                              <Icon name="x" size={11} /> Refunded
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
