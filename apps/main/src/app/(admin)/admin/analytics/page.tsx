"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import type { Insight } from "@/app/api/analytics/insights/route";

const RANGE_OPTIONS = [
  { label: "Today", days: 1 },
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
] as const;

interface OrderStats {
  revenue: number;
  revenueChange: number;
  orders: number;
  ordersChange: number;
  avgTicket: number;
  avgTicketChange: number;
  repeatRate: number;
  repeatRateChange: number;
  topItems: { name: string; orders: number; revenue: number }[];
  watchList: { name: string; orders: number; revenue: number; change: number }[];
  hourlyVolume: number[];
}

function Sparkline({
  data,
  color = "var(--fg)",
  height = 40,
  width = 140,
  fill = true,
}: {
  data: number[];
  color?: string;
  height?: number;
  width?: number;
  fill?: boolean;
}) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = Math.max(max - min, 1);
  const pts = data.map((v, i) => [
    (i / Math.max(data.length - 1, 1)) * width,
    height - ((v - min) / range) * height * 0.85 - 3,
  ]);
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      {fill && (
        <path
          d={`${path} L ${width} ${height} L 0 ${height} Z`}
          fill={color}
          opacity={0.08}
        />
      )}
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={pts[pts.length - 1][0]}
        cy={pts[pts.length - 1][1]}
        r="2.5"
        fill={color}
      />
    </svg>
  );
}

const MOCK_STATS: OrderStats = {
  revenue: 12840,
  revenueChange: 18.2,
  orders: 487,
  ordersChange: 12.4,
  avgTicket: 26.36,
  avgTicketChange: 5.1,
  repeatRate: 38,
  repeatRateChange: -2,
  topItems: [
    { name: "Margherita", orders: 142, revenue: 2272 },
    { name: "Funghi & truffle", orders: 98, revenue: 1862 },
    { name: "Cacio e pepe", orders: 87, revenue: 1566 },
    { name: "Branzino al forno", orders: 64, revenue: 2048 },
    { name: "Tiramisu", orders: 58, revenue: 638 },
  ],
  watchList: [
    { name: "Quattro formaggi", orders: 12, revenue: 240, change: -34 },
    { name: "Calabrese", orders: 22, revenue: 462, change: -18 },
    { name: "Insalata di mare", orders: 8, revenue: 192, change: -42 },
  ],
  hourlyVolume: [3, 5, 8, 12, 18, 24, 28, 22, 30, 38, 42, 36, 28, 32, 24, 18],
};

const SPARKLINES: Record<string, number[]> = {
  revenue: [80, 90, 85, 100, 95, 110, 124],
  orders: [40, 45, 42, 50, 55, 58, 62],
  avgTicket: [22, 24, 23, 25, 24, 26, 26],
};

const ITEM_TRENDS: Record<string, number[]> = {
  "Margherita": [12, 14, 13, 18, 16, 22, 24],
  "Funghi & truffle": [8, 10, 12, 11, 14, 16, 18],
  "Cacio e pepe": [10, 12, 11, 9, 14, 13, 15],
  "Branzino al forno": [6, 8, 7, 9, 10, 11, 12],
  "Tiramisu": [5, 7, 9, 8, 10, 11, 9],
};

const HOUR_LABELS = ["11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p", "7p", "8p", "9p", "10p"];

export default function AnalyticsPage() {
  const [days, setDays] = useState(7);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectedRange = RANGE_OPTIONS.find((r) => r.days === days) ?? RANGE_OPTIONS[1];

  // AI insights — fetched once, re-fetched on manual refresh
  const {
    data: insightsData,
    isLoading: insightsLoading,
    isFetching: insightsFetching,
    refetch: refetchInsights,
  } = useQuery<{ insights: Insight[]; cached: boolean }>({
    queryKey: ["analytics", "insights", refreshKey],
    queryFn: async () => {
      const { data } = await api.get<{ insights: Insight[]; cached: boolean }>(
        `/analytics/insights${refreshKey > 0 ? "?refresh=1" : ""}`
      );
      return data;
    },
    staleTime: 55 * 60 * 1000, // treat as fresh for 55 min
    retry: 1,
  });

  const { data: stats, isLoading } = useQuery<OrderStats>({
    queryKey: [...QUERY_KEYS.ORDERS.STATS, days],
    queryFn: async () => {
      try {
        const { data } = await api.get<{ stats: OrderStats }>(`/orders/stats?days=${days}`);
        return data.stats;
      } catch {
        return MOCK_STATS;
      }
    },
  });

  const s = stats || MOCK_STATS;
  const hourly = s.hourlyVolume;
  const maxHourly = Math.max(...hourly);

  const kpis = [
    {
      label: "Revenue",
      value: `$${s.revenue.toLocaleString()}`,
      change: `+${s.revenueChange.toFixed(1)}%`,
      up: true,
      sparkKey: "revenue",
    },
    {
      label: "Orders",
      value: String(s.orders),
      change: `+${s.ordersChange.toFixed(1)}%`,
      up: true,
      sparkKey: "orders",
    },
    {
      label: "Avg ticket",
      value: `$${s.avgTicket.toFixed(2)}`,
      change: `+${s.avgTicketChange.toFixed(1)}%`,
      up: true,
      sparkKey: "avgTicket",
    },
    {
      label: "Repeat orders",
      value: `${s.repeatRate}%`,
      change: `${s.repeatRateChange >= 0 ? "+" : ""}${s.repeatRateChange}pp`,
      up: s.repeatRateChange >= 0,
      sparkKey: null,
      tooltip: "Tables that placed 2+ orders in this period",
    },
  ];

  if (isLoading) {
    return (
      <div style={{ height: "100%", overflow: "auto", background: "var(--bg)" }}>
        {/* Topbar skeleton */}
        <div
          className="page-topbar"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 28px",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Skeleton width={120} height={28} radius="var(--r-sm)" />
            <Skeleton width={200} height={13} radius="var(--r-sm)" />
          </div>
          <Skeleton width={130} height={36} radius="var(--r-sm)" />
        </div>

        <div className="analytics-content" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
          {/* KPI cards */}
          <div className="r-grid-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                style={{
                  padding: 18,
                  background: "var(--surface)",
                  border: "1px solid var(--hairline)",
                  borderRadius: "var(--r-md)",
                  height: 100,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <Skeleton width="45%" height={10} radius="var(--r-sm)" />
                <Skeleton width="60%" height={34} radius="var(--r-sm)" />
                <Skeleton width="70%" height={12} radius="var(--r-sm)" />
              </div>
            ))}
          </div>

          {/* Chart + insights row */}
          <div className="r-grid-2-1">
            {/* Bar chart skeleton */}
            <div
              style={{
                padding: 22,
                background: "var(--surface)",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-md)",
              }}
            >
              <Skeleton width="45%" height={14} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
              <Skeleton width="30%" height={11} radius="var(--r-sm)" style={{ marginBottom: 18 }} />
              {/* Bar columns */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 140 }}>
                {[40, 55, 70, 45, 80, 95, 60, 75, 85, 50, 65, 90, 55, 70, 40, 60].map((h, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%" }}>
                    <Skeleton
                      width="70%"
                      height={`${h}%`}
                      radius="3px 3px 0 0"
                      style={{ margin: "0 auto", display: "block" }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} style={{ flex: 1 }}>
                    <Skeleton width="100%" height={9} radius="var(--r-sm)" />
                  </div>
                ))}
              </div>
            </div>
            {/* AI insights skeleton */}
            <div
              style={{
                padding: 22,
                background: "var(--fg)",
                borderRadius: "var(--r-md)",
              }}
            >
              <Skeleton
                width="55%"
                height={10}
                radius="var(--r-sm)"
                style={{
                  background: "color-mix(in srgb, var(--bg) 15%, transparent)",
                  marginBottom: 16,
                }}
              />
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  style={{
                    paddingBottom: n < 3 ? 14 : 0,
                    borderBottom: n < 3 ? "1px solid color-mix(in srgb, var(--bg) 12%, transparent)" : "none",
                    marginBottom: n < 3 ? 14 : 0,
                  }}
                >
                  <Skeleton
                    width={`${60 + n * 10}%`}
                    height={12}
                    radius="var(--r-sm)"
                    style={{ background: "color-mix(in srgb, var(--bg) 15%, transparent)", marginBottom: 8 }}
                  />
                  <Skeleton
                    width="85%"
                    height={10}
                    radius="var(--r-sm)"
                    style={{ background: "color-mix(in srgb, var(--bg) 10%, transparent)" }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Top items + watch list */}
          <div className="r-grid-2-1">
            {/* Top items */}
            <div
              style={{
                padding: 22,
                background: "var(--surface)",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-md)",
              }}
            >
              <Skeleton width="40%" height={14} radius="var(--r-sm)" style={{ marginBottom: 16 }} />
              {/* Header */}
              <div style={{ display: "grid", gridTemplateColumns: "24px 1fr 60px 70px 90px", gap: 8, paddingBottom: 8, borderBottom: "1px solid var(--hairline)" }}>
                {[16, 50, 40, 50, 40].map((w, i) => (
                  <Skeleton key={i} width={w} height={10} radius="var(--r-sm)" />
                ))}
              </div>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "24px 1fr 60px 70px 90px", gap: 8, alignItems: "center", height: 48, borderBottom: "1px solid var(--hairline)" }}>
                  <Skeleton width={20} height={11} radius="var(--r-sm)" />
                  <Skeleton width="75%" height={13} radius="var(--r-sm)" />
                  <Skeleton width={30} height={13} radius="var(--r-sm)" />
                  <Skeleton width={50} height={13} radius="var(--r-sm)" />
                  <Skeleton width={80} height={24} radius="var(--r-sm)" />
                </div>
              ))}
            </div>
            {/* Watch list */}
            <div
              style={{
                padding: 22,
                background: "var(--surface)",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-md)",
              }}
            >
              <Skeleton width="50%" height={14} radius="var(--r-sm)" style={{ marginBottom: 6 }} />
              <Skeleton width="70%" height={12} radius="var(--r-sm)" style={{ marginBottom: 14 }} />
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 0",
                    borderTop: i > 0 ? "1px solid var(--hairline)" : "none",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <Skeleton width={110} height={13} radius="var(--r-sm)" />
                    <Skeleton width={90} height={11} radius="var(--r-sm)" />
                  </div>
                  <Skeleton width={48} height={22} radius={999} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ height: "100%", overflow: "auto", background: "var(--bg)" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 28px",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: 0, lineHeight: 1 }}>Analytics</h1>
          <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4 }}>
            {selectedRange.label} · compared to previous {selectedRange.days === 1 ? "day" : `${selectedRange.days} days`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, position: "relative" }} ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((o) => !o)}
            style={{
              padding: "8px 12px",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-sm)",
              background: "var(--surface)",
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Icon name="clock" size={14} /> {selectedRange.label}
            <Icon name="chevron-down" size={12} />
          </button>
          {dropdownOpen && (
            <div style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-md)",
              boxShadow: "var(--shadow-md)",
              zIndex: 50,
              overflow: "hidden",
              minWidth: 160,
            }}>
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  onClick={() => { setDays(opt.days); setDropdownOpen(false); }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "10px 14px",
                    fontSize: 13,
                    background: days === opt.days ? "var(--bg-2)" : "transparent",
                    fontWeight: days === opt.days ? 500 : 400,
                    border: "none",
                    borderBottom: "1px solid var(--hairline)",
                    cursor: "pointer",
                    color: "var(--fg)",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="analytics-content" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
        {/* KPI row */}
        <div className="r-grid-4">
          {kpis.map((k) => (
            <div
              key={k.label}
              title={"tooltip" in k ? (k as { tooltip?: string }).tooltip : undefined}
              style={{
                padding: 18,
                background: "var(--surface)",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-md)",
                cursor: "tooltip" in k ? "help" : "default",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 10,
                  color: "var(--fg-3)",
                  letterSpacing: "0.12em",
                }}
              >
                {k.label.toUpperCase()}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  marginTop: 8,
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 34,
                    lineHeight: 1,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {k.value}
                </span>
                {k.sparkKey && SPARKLINES[k.sparkKey] && (
                  <Sparkline data={SPARKLINES[k.sparkKey]} width={70} height={32} />
                )}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: k.up ? "var(--ok)" : "var(--danger)",
                  marginTop: 6,
                }}
              >
                {k.change}{" "}
                <span style={{ color: "var(--fg-3)" }}>vs prev week</span>
              </div>
            </div>
          ))}
        </div>

        {/* Peak hours + AI insights */}
        <div className="r-grid-2-1">
          {/* Bar chart */}
          <div
            style={{
              padding: 22,
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-md)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Order volume by hour</h3>
                <div style={{ fontSize: 11, color: "var(--fg-3)", marginTop: 4, fontFamily: "var(--font-mono)" }}>
                  FRIDAY · ALL TABLES
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 140, position: "relative" }}>
              {hourly.map((v, i) => {
                const peak = maxHourly > 0 && v === maxHourly;
                const pct = (v / maxHourly) * 88;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      height: "100%",
                      justifyContent: "flex-end",
                    }}
                  >
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", position: "relative" }}>
                      {peak && (
                        <span
                          style={{
                            position: "absolute",
                            top: -4,
                            fontFamily: "var(--font-mono)",
                            fontSize: 9,
                            color: "var(--accent)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          PEAK
                        </span>
                      )}
                      <div
                        style={{
                          width: "70%",
                          height: `${pct}%`,
                          background: peak ? "var(--accent)" : "var(--fg)",
                          borderRadius: "3px 3px 0 0",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", marginTop: 6, gap: 4 }}>
              {hourly.map((_, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: 9,
                    color: "var(--fg-3)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  {HOUR_LABELS[i] || ""}
                </div>
              ))}
            </div>
          </div>

          {/* AI insights — inverted card (real data) */}
          <div
            style={{
              padding: 22,
              background: "var(--fg)",
              color: "var(--bg)",
              borderRadius: "var(--r-md)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name="flame" size={14} style={{ color: "var(--accent)" }} />
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 10,
                    letterSpacing: "0.12em",
                    color: "color-mix(in srgb, var(--bg) 55%, transparent)",
                  }}
                >
                  AI INSIGHTS
                </span>
                {insightsData?.cached && (
                  <span style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: 9,
                    letterSpacing: "0.08em",
                    color: "color-mix(in srgb, var(--bg) 35%, transparent)",
                  }}>
                    · CACHED
                  </span>
                )}
              </div>
              <button
                onClick={() => { setRefreshKey((k) => k + 1); refetchInsights(); }}
                disabled={insightsFetching}
                title="Regenerate insights"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: insightsFetching ? "default" : "pointer",
                  padding: 4,
                  color: "color-mix(in srgb, var(--bg) 50%, transparent)",
                  opacity: insightsFetching ? 0.4 : 1,
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <Icon name="refresh" size={13} />
              </button>
            </div>

            {/* Loading state */}
            {(insightsLoading || insightsFetching) && (
              <div style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                marginTop: 16,
              }}>
                {[1, 2, 3].map((n) => (
                  <div key={n} style={{
                    paddingBottom: n < 3 ? 14 : 0,
                    borderBottom: n < 3 ? "1px solid color-mix(in srgb, var(--bg) 12%, transparent)" : "none",
                  }}>
                    <Skeleton
                      width={`${60 + n * 10}%`}
                      height={12}
                      radius="var(--r-sm)"
                      style={{ background: "color-mix(in srgb, var(--bg) 15%, transparent)", marginBottom: 8 }}
                    />
                    <Skeleton
                      width="85%"
                      height={10}
                      radius="var(--r-sm)"
                      style={{ background: "color-mix(in srgb, var(--bg) 10%, transparent)" }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Insights list */}
            {!insightsLoading && !insightsFetching && insightsData?.insights && (
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14 }}>
                {insightsData.insights.map((ins, i) => {
                  const typeColor: Record<string, string> = {
                    opportunity: "var(--ok)",
                    warning: "var(--accent)",
                    tip: "color-mix(in srgb, var(--bg) 70%, transparent)",
                  };
                  return (
                    <div
                      key={i}
                      style={{
                        paddingBottom: i < insightsData.insights.length - 1 ? 14 : 0,
                        borderBottom: i < insightsData.insights.length - 1
                          ? "1px solid color-mix(in srgb, var(--bg) 12%, transparent)"
                          : "none",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                        <span style={{
                          marginTop: 2,
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: typeColor[ins.type] ?? typeColor.tip,
                          flexShrink: 0,
                        }} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.3 }}>{ins.title}</div>
                          <div
                            style={{
                              fontSize: 12,
                              color: "color-mix(in srgb, var(--bg) 60%, transparent)",
                              marginTop: 4,
                              lineHeight: 1.45,
                            }}
                          >
                            {ins.detail}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Error state */}
            {!insightsLoading && !insightsFetching && !insightsData?.insights && (
              <div style={{
                marginTop: 14,
                fontSize: 12,
                color: "color-mix(in srgb, var(--bg) 50%, transparent)",
                lineHeight: 1.5,
              }}>
                Could not generate insights right now. Check that your AI service is configured and try refreshing.
              </div>
            )}
          </div>
        </div>

        {/* Top items + watch list */}
        <div className="r-grid-2-1">
          {/* Top items */}
          <div
            style={{
              padding: 22,
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-md)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Top-selling items</h3>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ color: "var(--fg-3)", fontSize: 10, letterSpacing: "0.1em", fontFamily: "var(--font-mono)" }}>
                  <th style={{ textAlign: "left", padding: "6px 0", fontWeight: 400 }}>#</th>
                  <th style={{ textAlign: "left", padding: "6px 0", fontWeight: 400 }}>ITEM</th>
                  <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 400 }}>ORDERS</th>
                  <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 400 }}>REVENUE</th>
                  <th style={{ textAlign: "right", padding: "6px 0", fontWeight: 400, width: 90 }}>TREND</th>
                </tr>
              </thead>
              <tbody>
                {s.topItems.map((item, i) => (
                  <tr key={item.name} style={{ borderTop: "1px solid var(--hairline)" }}>
                    <td
                      style={{
                        padding: "12px 0",
                        color: "var(--fg-3)",
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td style={{ padding: "12px 8px", fontWeight: 500 }}>{item.name}</td>
                    <td style={{ padding: "12px 0", textAlign: "right", fontFamily: "var(--font-mono)" }}>
                      {item.orders}
                    </td>
                    <td style={{ padding: "12px 0", textAlign: "right", fontFamily: "var(--font-mono)" }}>
                      ${item.revenue.toLocaleString()}
                    </td>
                    <td style={{ padding: "12px 0", textAlign: "right" }}>
                      {ITEM_TRENDS[item.name] && (
                        <Sparkline
                          data={ITEM_TRENDS[item.name]}
                          width={80}
                          height={24}
                          fill={false}
                          color="var(--ok)"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Watch list */}
          <div
            style={{
              padding: 22,
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-md)",
            }}
          >
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 500 }}>Watch list</h3>
            <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 4 }}>Items losing ground this week</div>
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column" }}>
              {s.watchList.map((item, i) => (
                <div
                  key={item.name}
                  style={{
                    padding: "12px 0",
                    borderTop: i > 0 ? "1px solid var(--hairline)" : "none",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{item.name}</div>
                    <div
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        color: "var(--fg-3)",
                        marginTop: 2,
                      }}
                    >
                      {item.orders} ORDERS · ${item.revenue}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "3px 8px",
                      borderRadius: 999,
                      fontSize: 11,
                      background: "oklch(0.55 0.18 25 / .12)",
                      color: "var(--danger)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {item.change}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
