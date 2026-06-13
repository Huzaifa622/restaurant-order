"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Icon } from "@/components/ui/icon";
import { Wordmark } from "@/components/ui/wordmark";
import { useTheme } from "@/hooks/use-theme";

interface OrderData {
  id: string;
  orderNumber: string;
  status: "pending" | "preparing" | "ready" | "delivered" | "refunded" | "cancelled";
  subtotal: string;
  tax: string;
  total: string;
  kitchenNotes: string | null;
  placedAt: string;
  restaurant: { name: string; slug: string; logoUrl: string | null } | null;
  table: { number: number; area: string | null } | null;
  items: {
    menuItemName: string;
    variantName: string | null;
    quantity: number;
    unitPrice: string;
    totalPrice: string;
  }[];
}

const STEPS: { key: OrderData["status"]; label: string; sub: string }[] = [
  { key: "pending",   label: "Order received",  sub: "We've got your order" },
  { key: "preparing", label: "In the kitchen",   sub: "Being prepared now" },
  { key: "ready",     label: "Ready",            sub: "Almost at your table" },
  { key: "delivered", label: "Served",           sub: "Enjoy your meal!" },
];

const STATUS_ORDER: OrderData["status"][] = ["pending", "preparing", "ready", "delivered"];

function statusIndex(s: OrderData["status"]) {
  return STATUS_ORDER.indexOf(s);
}

export default function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { resolved: theme, toggle: toggleTheme } = useTheme();

  const { data, isLoading, isError } = useQuery<{ order: OrderData }>({
    queryKey: ["order-track", orderId],
    queryFn: () => api.get(`/public/orders/${orderId}`).then((r) => r.data),
    refetchInterval: (query) => {
      const status = query.state.data?.order?.status;
      return status === "delivered" || status === "refunded" || status === "cancelled" ? false : 10_000;
    },
    retry: 2,
  });

  const order = data?.order;

  return (
    <div className="menu-frame-outer" style={{ minHeight: "100dvh", background: "var(--bg-3)", display: "flex", justifyContent: "center" }}>
      <div className="menu-frame" style={{
        width: "100%",
        minHeight: "100dvh",
        background: "var(--surface)",
        display: "flex",
        flexDirection: "column",
      }}>

        {/* Header */}
        <div style={{
          padding: "16px 20px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}>
          <Wordmark size={18} />
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {order?.restaurant && (
              <span style={{ fontSize: 12, color: "var(--fg-3)", fontFamily: "var(--font-mono)" }}>
                {order.restaurant.name.toUpperCase()}
              </span>
            )}
            <button onClick={toggleTheme} aria-label="Toggle theme" style={{ width: 32, height: 32, borderRadius: "var(--r-md)", border: "1px solid var(--hairline-2)", background: "var(--bg-2)", color: "var(--fg-3)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />
            </button>
          </div>
        </div>

        {/* Body — constrained width so text doesn't stretch across 1920px */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 20px" }}>
          <div style={{ maxWidth: 680, margin: "0 auto" }}>

          {isLoading && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 40 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ height: 20, background: "var(--bg-3)", borderRadius: 6, opacity: 0.6 }} />
              ))}
            </div>
          )}

          {isError && (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>🍽️</div>
              <p style={{ color: "var(--fg-2)", fontSize: 15, fontWeight: 500 }}>Order not found</p>
              <p style={{ color: "var(--fg-4)", fontSize: 13, marginTop: 4 }}>
                This link may be invalid or the order may have been removed.
              </p>
            </div>
          )}

          {order && (
            <>
              {/* Order number + table */}
              <div style={{ marginBottom: 28 }}>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-4)", letterSpacing: "0.1em", marginBottom: 4 }}>
                  ORDER
                </div>
                <div style={{ fontFamily: "var(--font-serif)", fontSize: 36, color: "var(--fg)", lineHeight: 1, letterSpacing: "-0.02em" }}>
                  #{order.orderNumber}
                </div>
                {order.table && (
                  <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 6, background: "var(--bg-2)", borderRadius: 999, padding: "4px 10px", fontSize: 12, color: "var(--fg-2)" }}>
                    <Icon name="table" size={13} />
                    Table {order.table.number}{order.table.area ? ` · ${order.table.area}` : ""}
                  </div>
                )}
              </div>

              {/* Refunded / cancelled state */}
              {(order.status === "refunded" || order.status === "cancelled") && (
                <div style={{
                  background: "oklch(0.55 0.18 25 / .06)",
                  border: "1px solid oklch(0.55 0.18 25 / .2)",
                  borderRadius: "var(--r-lg)",
                  padding: "24px 20px",
                  marginBottom: 24,
                  textAlign: "center",
                }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>💳</div>
                  <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, color: "var(--fg)", marginBottom: 8 }}>
                    {order.status === "refunded" ? "Payment refunded" : "Order cancelled"}
                  </div>
                  <p style={{ fontSize: 13, color: "var(--fg-3)", lineHeight: 1.6, margin: 0 }}>
                    {order.status === "refunded"
                      ? "A full refund has been issued to your original payment method. It typically appears within 5–10 business days depending on your bank."
                      : "This order has been cancelled. If you were charged, please contact the restaurant."}
                  </p>
                </div>
              )}

              {/* Status timeline — only for active/delivered orders */}
              {order.status !== "refunded" && order.status !== "cancelled" && (
              <div style={{
                background: "var(--bg)",
                borderRadius: "var(--r-lg)",
                padding: "20px 18px",
                marginBottom: 24,
                border: "1px solid var(--hairline)",
              }}>
                {STEPS.map((step, idx) => {
                  const currentIdx = statusIndex(order.status);
                  const done = idx < currentIdx;
                  const active = idx === currentIdx;
                  const future = idx > currentIdx;

                  return (
                    <div key={step.key} style={{ display: "flex", gap: 14, position: "relative" }}>
                      {/* Connector line */}
                      {idx < STEPS.length - 1 && (
                        <div style={{
                          position: "absolute",
                          left: 11,
                          top: 28,
                          width: 2,
                          height: "calc(100% - 4px)",
                          background: done ? "var(--accent)" : "var(--hairline-2)",
                          borderRadius: 2,
                        }} />
                      )}

                      {/* Dot */}
                      <div style={{
                        width: 24,
                        height: 24,
                        borderRadius: 999,
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: done ? "var(--accent)" : active ? "var(--accent)" : "var(--bg-3)",
                        border: active ? "none" : done ? "none" : "1.5px solid var(--hairline-2)",
                        zIndex: 1,
                        marginTop: 2,
                      }}>
                        {done ? (
                          <Icon name="check" size={12} stroke={2.5} style={{ color: "#fff" }} />
                        ) : active ? (
                          <div style={{ width: 8, height: 8, borderRadius: 999, background: "#fff" }} />
                        ) : null}
                      </div>

                      {/* Label */}
                      <div style={{ paddingBottom: idx < STEPS.length - 1 ? 20 : 0 }}>
                        <div style={{
                          fontSize: 14,
                          fontWeight: active ? 600 : 400,
                          color: future ? "var(--fg-4)" : "var(--fg)",
                          lineHeight: 1.3,
                        }}>
                          {step.label}
                          {active && (
                            <span style={{
                              marginLeft: 8,
                              fontSize: 10,
                              background: "var(--accent-soft)",
                              color: "var(--accent)",
                              borderRadius: 999,
                              padding: "2px 7px",
                              fontFamily: "var(--font-mono)",
                              fontWeight: 500,
                              verticalAlign: "middle",
                            }}>
                              NOW
                            </span>
                          )}
                        </div>
                        {active && (
                          <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>
                            {step.sub}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              )}

              {/* Items */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 500, color: "var(--fg-3)", marginBottom: 10, fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }}>
                  YOUR ORDER
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      padding: "9px 0",
                      borderBottom: i < order.items.length - 1 ? "1px solid var(--hairline)" : "none",
                    }}>
                      <div>
                        <span style={{ fontSize: 14, color: "var(--fg)" }}>
                          {item.quantity > 1 && (
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-4)", marginRight: 6 }}>
                              {item.quantity}×
                            </span>
                          )}
                          {item.menuItemName}
                        </span>
                        {item.variantName && (
                          <div style={{ fontSize: 12, color: "var(--fg-4)", marginTop: 1 }}>{item.variantName}</div>
                        )}
                      </div>
                      <span style={{ fontSize: 13, color: "var(--fg-2)", fontFamily: "var(--font-mono)", whiteSpace: "nowrap", marginLeft: 12 }}>
                        ${parseFloat(item.totalPrice).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "2px solid var(--hairline-2)" }}>
                  {parseFloat(order.tax) > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--fg-3)", marginBottom: 4 }}>
                      <span>Tax</span>
                      <span style={{ fontFamily: "var(--font-mono)" }}>${parseFloat(order.tax).toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: "var(--fg)" }}>
                    <span>Total</span>
                    <span style={{ fontFamily: "var(--font-mono)" }}>${parseFloat(order.total).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Kitchen note */}
              {order.kitchenNotes && (
                <div style={{
                  padding: "12px 14px",
                  background: "var(--accent-soft)",
                  borderRadius: "var(--r-md)",
                  fontSize: 13,
                  color: "var(--fg-2)",
                  marginBottom: 20,
                  display: "flex",
                  gap: 8,
                }}>
                  <Icon name="flame" size={15} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }} />
                  <span>{order.kitchenNotes}</span>
                </div>
              )}

              {/* Footer note */}
              <p style={{ fontSize: 12, color: "var(--fg-4)", textAlign: "center", lineHeight: 1.5, marginBottom: 8 }}>
                This page updates automatically every 10 seconds.
              </p>
              {order.restaurant && (
                <div style={{ textAlign: "center" }}>
                  <a
                    href={`/menu/${order.restaurant.slug}${order.table ? `?table=` : ""}`}
                    style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
                  >
                    <Icon name="plus" size={13} /> Order more
                  </a>
                </div>
              )}
            </>
          )}
          </div>{/* end maxWidth wrapper */}
        </div>
      </div>
    </div>
  );
}
