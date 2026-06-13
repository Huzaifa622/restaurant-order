"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Wordmark } from "@/components/ui/wordmark";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/providers/user-provider";
import { useRealtimeOrders } from "@/hooks/use-realtime-orders";
import { useOrderAlerts } from "@/hooks/use-order-alerts";

type OrderStatus = "pending" | "preparing" | "ready" | "delivered";

interface OrderItemExtra {
  id: string;
  extraName: string;
  price: string;
}

interface OrderItem {
  id: string;
  menuItemName: string;
  variantName: string | null;
  quantity: number;
  unitPrice: string;
  notes: string | null;
  extras: OrderItemExtra[];
}

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  tableNumber: number | null;
  tableArea: string | null;
  kitchenNotes: string | null;
  total: string;
  placedAt: string;
  items: OrderItem[];
}

const STATUS_NEXT: Record<OrderStatus, OrderStatus | null> = {
  pending: "preparing",
  preparing: "ready",
  ready: "delivered",
  delivered: null,
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Start preparing",
  preparing: "Mark ready",
  ready: "Mark delivered",
  delivered: "Done",
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: "var(--warn)",
  preparing: "var(--accent)",
  ready: "var(--ok)",
  delivered: "var(--fg-4)",
};

const COLUMNS: OrderStatus[] = ["pending", "preparing", "ready"];

function ageMinutes(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
}

function minutesAgo(iso: string) {
  const diff = ageMinutes(iso);
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return m > 0 ? `${h}h ${m}m ago` : `${h}h ago`;
}

export default function StaffOrdersPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { user } = useUser();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: QUERY_KEYS.ORDERS.LIST,
    queryFn: async () => {
      const { data } = await api.get<{ orders: Order[] }>("/orders");
      return data.orders;
    },
    refetchInterval: 30000, // fallback; Realtime handles instant updates
  });

  // Supabase Realtime — instant updates when orders change
  useRealtimeOrders(user?.restaurantId);

  // Sound + browser notification on new pending orders
  useOrderAlerts(orders);

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      await api.patch(`/orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORDERS.LIST });
      setSelectedOrder(null);
    },
  });

  async function signOut() {
    await api.post("/auth/sign-out");
    router.push("/auth/login");
  }

  const activeOrders = orders.filter((o) => o.status !== "delivered");
  const byStatus = (status: OrderStatus) => orders.filter((o) => o.status === status);

  return (
    <div style={{ minHeight: "100dvh", background: "var(--bg)", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 20px",
          borderBottom: "1px solid var(--hairline)",
          background: "var(--surface)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Wordmark size={20} />
          <div
            style={{
              width: 1,
              height: 18,
              background: "var(--hairline-2)",
            }}
          />
          <span style={{ fontSize: 13, color: "var(--fg-3)" }}>Kitchen Display</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              background: "var(--accent-soft)",
              borderRadius: "var(--r-pill)",
              fontSize: 12,
              color: "var(--accent)",
              fontWeight: 500,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "var(--accent)",
                display: "inline-block",
                animation: activeOrders.length > 0 ? "pulse 1.5s infinite" : "none",
              }}
            />
            {activeOrders.length} active
          </div>
          <button
            onClick={signOut}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              color: "var(--fg-3)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px 8px",
              borderRadius: "var(--r-sm)",
            }}
          >
            <Icon name="log-out" size={14} />
            Sign out
          </button>
        </div>
      </div>

      {/* Kanban */}
      {isLoading ? (
        <div
          className="kanban-board"
          style={{ flex: 1, gap: 0, overflow: "hidden" }}
        >
          {COLUMNS.map((status) => (
            <div
              key={status}
              style={{
                borderRight: status !== "ready" ? "1px solid var(--hairline)" : undefined,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              {/* Column header skeleton */}
              <div
                style={{
                  padding: "12px 16px",
                  borderBottom: "1px solid var(--hairline)",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Skeleton width={8} height={8} radius="50%" />
                <Skeleton width="50%" height={11} radius="var(--r-sm)" />
                <Skeleton width={16} height={11} radius="var(--r-sm)" style={{ marginLeft: "auto" }} />
              </div>
              {/* Card skeletons */}
              <div style={{ flex: 1, overflow: "hidden", padding: "12px 12px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        background: "var(--surface)",
                        border: "1px solid var(--hairline)",
                        borderRadius: "var(--r-md)",
                        padding: "14px 14px 12px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                          <Skeleton width={70} height={13} radius="var(--r-sm)" />
                          <Skeleton width={90} height={11} radius="var(--r-sm)" />
                        </div>
                        <Skeleton width={36} height={11} radius="var(--r-sm)" />
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <Skeleton width="80%" height={13} radius="var(--r-sm)" />
                        <Skeleton width="65%" height={13} radius="var(--r-sm)" />
                      </div>
                      <Skeleton width="100%" height={30} radius="var(--r-sm)" style={{ marginTop: 12 }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="kanban-board"
          style={{
            flex: 1,
            gap: 0,
            overflow: "hidden",
          }}
        >
          {COLUMNS.map((status) => {
            const colOrders = byStatus(status);
            const labels: Record<OrderStatus, string> = {
              pending: "Pending",
              preparing: "Preparing",
              ready: "Ready",
              delivered: "Delivered",
            };
            return (
              <div
                key={status}
                style={{
                  borderRight: status !== "ready" ? "1px solid var(--hairline)" : undefined,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                {/* Column header */}
                <div
                  style={{
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--hairline)",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: STATUS_COLOR[status],
                      display: "inline-block",
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                      letterSpacing: "0.12em",
                      color: "var(--fg-3)",
                    }}
                  >
                    {labels[status].toUpperCase()}
                  </span>
                  <span
                    style={{
                      marginLeft: "auto",
                      fontFamily: "var(--font-mono)",
                      fontSize: 11,
                      color: "var(--fg-4)",
                    }}
                  >
                    {colOrders.length}
                  </span>
                </div>

                {/* Cards */}
                <div style={{ flex: 1, overflow: "auto", padding: "12px 12px" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {colOrders.map((order) => {
                      const age = ageMinutes(order.placedAt);
                      const overdue = status === "pending" && age >= 5;
                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          style={{
                            background: "var(--surface)",
                            border: overdue
                              ? "1.5px solid var(--danger)"
                              : "1px solid var(--hairline)",
                            borderRadius: "var(--r-md)",
                            padding: "14px 14px 12px",
                            cursor: "pointer",
                            transition: "box-shadow 0.15s",
                          }}
                        >
                          {/* Order header */}
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                            <div>
                              <div
                                style={{
                                  fontFamily: "var(--font-mono)",
                                  fontSize: 13,
                                  fontWeight: 500,
                                  letterSpacing: "0.04em",
                                }}
                              >
                                {order.orderNumber}
                              </div>
                              {order.tableNumber && (
                                <div style={{ fontSize: 11, color: "var(--fg-3)", marginTop: 2 }}>
                                  Table {order.tableNumber}
                                  {order.tableArea ? ` · ${order.tableArea}` : ""}
                                </div>
                              )}
                            </div>
                            <div
                              style={{
                                fontFamily: "var(--font-mono)",
                                fontSize: 11,
                                color: overdue ? "var(--danger)" : "var(--fg-3)",
                                fontWeight: overdue ? 600 : 400,
                              }}
                            >
                              {minutesAgo(order.placedAt)}
                            </div>
                          </div>

                          {/* Items */}
                          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                            {order.items.map((item) => (
                              <div key={item.id} style={{ fontSize: 13 }}>
                                <span style={{ fontWeight: 500, color: "var(--fg)" }}>
                                  {item.quantity}×
                                </span>{" "}
                                <span>{item.menuItemName}</span>
                                {item.variantName && (
                                  <span style={{ color: "var(--fg-3)", fontSize: 12 }}> ({item.variantName})</span>
                                )}
                                {item.extras.length > 0 && (
                                  <div style={{ fontSize: 11, color: "var(--fg-4)", marginLeft: 18, marginTop: 1 }}>
                                    + {item.extras.map((e) => e.extraName).join(", ")}
                                  </div>
                                )}
                                {item.notes && (
                                  <div style={{ fontSize: 11, color: "var(--warn)", marginLeft: 18, marginTop: 1 }}>
                                    Note: {item.notes}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Kitchen notes */}
                          {order.kitchenNotes && (
                            <div
                              style={{
                                marginTop: 10,
                                padding: "6px 10px",
                                background: "oklch(0.70 0.13 75 / 0.12)",
                                borderRadius: "var(--r-sm)",
                                fontSize: 12,
                                color: "var(--warn)",
                              }}
                            >
                              {order.kitchenNotes}
                            </div>
                          )}

                          {/* Action button */}
                          {STATUS_NEXT[status] && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateStatus.mutate({ id: order.id, status: STATUS_NEXT[status]! });
                              }}
                              style={{
                                width: "100%",
                                marginTop: 12,
                                padding: "7px 0",
                                borderRadius: "var(--r-sm)",
                                border: "none",
                                background: STATUS_COLOR[status],
                                color: "#fff",
                                fontSize: 12,
                                fontWeight: 500,
                                cursor: "pointer",
                              }}
                            >
                              {STATUS_LABEL[status]}
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {colOrders.length === 0 && (
                      <div
                        style={{
                          textAlign: "center",
                          padding: "32px 0",
                          color: "var(--fg-4)",
                          fontSize: 12,
                        }}
                      >
                        No orders
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order detail overlay */}
      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(26,24,22,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--surface)",
              borderRadius: "var(--r-xl)",
              padding: 28,
              width: "100%",
              maxWidth: 440,
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 500, letterSpacing: "0.04em" }}>
                  {selectedOrder.orderNumber}
                </div>
                {selectedOrder.tableNumber && (
                  <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 3 }}>
                    Table {selectedOrder.tableNumber}{selectedOrder.tableArea ? ` · ${selectedOrder.tableArea}` : ""}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Badge
                  variant={
                    selectedOrder.status === "pending" ? "warn"
                    : selectedOrder.status === "preparing" ? "default"
                    : selectedOrder.status === "ready" ? "ok"
                    : "default"
                  }
                  dot
                >
                  {selectedOrder.status}
                </Badge>
                <button
                  onClick={() => setSelectedOrder(null)}
                  style={{ padding: 6, borderRadius: "var(--r-sm)", border: "1px solid var(--hairline)", background: "transparent", cursor: "pointer", color: "var(--fg-3)" }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: "12px 14px",
                    background: "var(--bg-2)",
                    borderRadius: "var(--r-md)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                    <span>
                      <strong>{item.quantity}×</strong> {item.menuItemName}
                      {item.variantName && <span style={{ color: "var(--fg-3)", fontSize: 12 }}> ({item.variantName})</span>}
                    </span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>
                      ${(parseFloat(item.unitPrice) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                  {item.extras.map((ex) => (
                    <div key={ex.id} style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 4, marginLeft: 18 }}>
                      + {ex.extraName}
                    </div>
                  ))}
                  {item.notes && (
                    <div style={{ fontSize: 12, color: "var(--warn)", marginTop: 6, marginLeft: 18 }}>
                      ⚠ {item.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {selectedOrder.kitchenNotes && (
              <div
                style={{
                  padding: "10px 14px",
                  background: "oklch(0.70 0.13 75 / 0.12)",
                  borderRadius: "var(--r-md)",
                  fontSize: 13,
                  color: "var(--warn)",
                  marginBottom: 16,
                }}
              >
                <strong>Kitchen note:</strong> {selectedOrder.kitchenNotes}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--fg-3)", marginBottom: 20 }}>
              <span>Total</span>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--fg)", fontWeight: 500 }}>
                ${parseFloat(selectedOrder.total).toFixed(2)}
              </span>
            </div>

            {STATUS_NEXT[selectedOrder.status] && (
              <button
                onClick={() => updateStatus.mutate({ id: selectedOrder.id, status: STATUS_NEXT[selectedOrder.status]! })}
                disabled={updateStatus.isPending}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  borderRadius: "var(--r-md)",
                  border: "none",
                  background: STATUS_COLOR[selectedOrder.status],
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {updateStatus.isPending ? "Updating…" : STATUS_LABEL[selectedOrder.status]}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
