"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import QRCode from "react-qr-code";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Spinner } from "@/components/ui/spinner";

interface RestaurantTable {
  id: string;
  number: number;
  displayName: string | null;
  area: string | null;
  seats: number;
  qrToken: string;
  isActive: boolean;
  isOccupied: boolean;
  occupiedSince: string | null;
  _activeOrders?: number;
  _totalTonight?: number;
  _minutesActive?: number;
}

const AREAS = ["Window", "Bar", "Main", "Patio", "Terrace", "Private"];

export default function TablesPage() {
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterArea, setFilterArea] = useState<string | null>(null);
  const [deleteTargetTable, setDeleteTargetTable] = useState<RestaurantTable | null>(null);

  // Edit state
  const [editDisplayName, setEditDisplayName] = useState("");
  const [editSeats, setEditSeats] = useState("");
  const [editArea, setEditArea] = useState("");
  const [editDirty, setEditDirty] = useState(false);

  // New table
  const [showNewTable, setShowNewTable] = useState(false);
  const [newNumber, setNewNumber] = useState("");
  const [newArea, setNewArea] = useState(AREAS[0]);
  const [newSeats, setNewSeats] = useState("4");

  const { data: tables = [], isLoading } = useQuery<RestaurantTable[]>({
    queryKey: QUERY_KEYS.TABLES.LIST,
    queryFn: async () => {
      const { data } = await api.get<{ tables: RestaurantTable[] }>("/tables");
      return data.tables;
    },
  });

  const { data: restaurantData } = useQuery<{ restaurant: { name: string; logoUrl: string | null; brandColor: string | null; slug: string; qrToken: string | null } }>({
    queryKey: QUERY_KEYS.RESTAURANT.ME,
    queryFn: async () => {
      const { data } = await api.get("/restaurant");
      return data;
    },
  });
  const brandColor = restaurantData?.restaurant?.brandColor || "#1a1816";
  const restaurantName = restaurantData?.restaurant?.name || "Restaurant";
  const restaurantLogoUrl = restaurantData?.restaurant?.logoUrl || null;
  const restaurantSlug = restaurantData?.restaurant?.slug || null;
  const restaurantQrToken = restaurantData?.restaurant?.qrToken || null;
  const restaurantQrUrl = restaurantQrToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/q/${restaurantQrToken}`
    : restaurantSlug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/menu/${restaurantSlug}`
    : null;
  const restaurantQrRef = useRef<HTMLDivElement>(null);

  const selected = tables.find((t) => t.id === selectedId) || null;

  function selectTable(t: RestaurantTable) {
    setSelectedId(t.id);
    setEditDisplayName(t.displayName || `Table ${t.number}`);
    setEditSeats(String(t.seats));
    setEditArea(t.area || "");
    setEditDirty(false);
  }

  const createTable = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ table: RestaurantTable }>("/tables", {
        number: parseInt(newNumber),
        area: newArea,
        seats: parseInt(newSeats),
      });
      return data.table;
    },
    onSuccess: (t) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TABLES.LIST });
      setShowNewTable(false);
      setNewNumber("");
      selectTable(t);
    },
  });

  const updateTable = useMutation({
    mutationFn: async () => {
      if (!selectedId) return;
      await api.patch(`/tables/${selectedId}`, {
        displayName: editDisplayName,
        seats: parseInt(editSeats),
        area: editArea,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TABLES.LIST });
      setEditDirty(false);
    },
  });

  const deleteTable = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/tables/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TABLES.LIST });
      setSelectedId(null);
      setDeleteTargetTable(null);
    },
  });

  const clearTable = useMutation({
    mutationFn: async (id: string) => {
      await api.post(`/tables/${id}/clear`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TABLES.LIST }),
  });

  const areas = [...new Set(tables.map((t) => t.area).filter(Boolean))] as string[];

  const filteredTables = filterArea ? tables.filter((t) => t.area === filterArea) : tables;

  const qrUrl = selected
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/q/${selected.qrToken}`
    : "";

  const qrRef = useRef<HTMLDivElement>(null);

  async function downloadPng() {
    if (!selected || !qrRef.current) return;
    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;
    const size = 512;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: "image/svg+xml" });
    const svgUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      canvas.toBlob((pngBlob) => {
        if (!pngBlob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(pngBlob);
        a.download = `${selected.displayName || `table-${selected.number}`}-qr.png`;
        a.click();
      });
      URL.revokeObjectURL(svgUrl);
    };
    img.src = svgUrl;
  }

  function printQr() {
    if (!selected || !qrRef.current) return;
    const svg = qrRef.current.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const label = selected.displayName || `Table ${selected.number}`;
    const area = selected.area ? ` · ${selected.area}` : "";
    const color = brandColor;
    // Determine if brand color is dark (use white text) or light (use dark text)
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const textOnBrand = luminance > 0.5 ? "#1a1816" : "#ffffff";
    const logoHtml = restaurantLogoUrl
      ? `<img src="${restaurantLogoUrl}" alt="${restaurantName}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;border:2px solid rgba(255,255,255,0.25);" />`
      : `<div style="width:48px;height:48px;border-radius:10px;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;font-size:22px;">🍽️</div>`;

    const win = window.open("", "_blank", "width=480,height=700");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>QR — ${label}</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Serif:ital,wght@0,400;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #f0ece3; font-family: "IBM Plex Serif", Georgia, serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .card { display: flex; flex-direction: column; align-items: center; width: 340px; border-radius: 20px; overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.15); }
    .header { width: 100%; background: ${color}; padding: 28px 32px 24px; display: flex; flex-direction: column; align-items: center; gap: 14px; }
    .logo-row { display: flex; align-items: center; gap: 10px; }
    .restaurant-name { font-size: 18px; font-weight: 400; color: ${textOnBrand}; opacity: 0.9; font-family: "IBM Plex Serif", serif; }
    .table-label { font-size: 32px; color: ${textOnBrand}; letter-spacing: -0.02em; line-height: 1; }
    .area-label { font-size: 12px; color: ${textOnBrand}; opacity: 0.7; font-family: "IBM Plex Mono", monospace; letter-spacing: 0.1em; margin-top: 2px; }
    .body { width: 100%; background: #fff; padding: 28px 32px 32px; display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .qr-wrap { padding: 12px; background: #fff; border-radius: 12px; border: 1px solid #e0dbd0; }
    svg { display: block; width: 200px; height: 200px; }
    .cta { font-size: 15px; color: #44403a; text-align: center; line-height: 1.4; }
    .cta strong { color: #1a1816; }
    .url { font-size: 10px; color: #a8a397; font-family: "IBM Plex Mono", monospace; margin-top: 4px; }
    .quinta-badge { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #a8a397; font-family: "IBM Plex Mono", monospace; margin-top: 8px; }
    @media print { body { margin: 0; background: #f0ece3; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="logo-row">
        ${logoHtml}
        <span class="restaurant-name">${restaurantName}</span>
      </div>
      <div>
        <div class="table-label">${label}</div>
        ${area ? `<div class="area-label">${area.replace(" · ", "").toUpperCase()}</div>` : ""}
      </div>
    </div>
    <div class="body">
      <div class="qr-wrap">${svgStr}</div>
      <div class="cta">Scan to <strong>view menu</strong><br>and order right from your phone</div>
      <div class="url">${qrUrl}</div>
      <div class="quinta-badge">⚡ powered by quinta</div>
    </div>
  </div>
  <script>
    document.querySelectorAll("img").forEach(img => {
      if (img.complete) return;
      img.onload = () => {};
    });
    setTimeout(() => { window.print(); }, 800);
  <\/script>
</body>
</html>`);
    win.document.close();
  }

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 28px",
          borderBottom: "1px solid var(--hairline)",
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: 0, lineHeight: 1 }}>Tables & QR</h1>
          <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4 }}>
            {tables.length} tables · {tables.filter((t) => t._activeOrders).length} active
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="default" size="sm" onClick={() => setShowNewTable(true)}>
            <Icon name="plus" size={14} /> New table
          </Button>
        </div>
      </div>

      {/* Restaurant-level QR card */}
      {restaurantQrUrl && (
        <div style={{ margin: "0 28px 20px", padding: "16px 20px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)", display: "flex", alignItems: "center", gap: 20 }}>
          <div ref={restaurantQrRef} style={{ background: "#fff", padding: 8, borderRadius: "var(--r-md)", flexShrink: 0 }}>
            <QRCode value={restaurantQrUrl} size={72} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-4)", letterSpacing: "0.1em", marginBottom: 2 }}>RESTAURANT QR</div>
            <div style={{ fontFamily: "var(--font-serif)", fontSize: 18, lineHeight: 1.1, marginBottom: 4 }}>General menu QR</div>
            <div style={{ fontSize: 12, color: "var(--fg-3)" }}>Customers scan to browse the menu — no table pre-selected.</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
            <Button variant="default" size="sm" onClick={() => {
              const svg = restaurantQrRef.current?.querySelector("svg");
              if (!svg) return;
              const size = 512;
              const svgStr = new XMLSerializer().serializeToString(svg);
              const blob = new Blob([svgStr], { type: "image/svg+xml" });
              const url = URL.createObjectURL(blob);
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = size; canvas.height = size;
                const ctx = canvas.getContext("2d")!;
                ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size);
                ctx.drawImage(img, 0, 0, size, size);
                canvas.toBlob((png) => {
                  if (!png) return;
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(png); a.download = "restaurant-qr.png"; a.click();
                });
                URL.revokeObjectURL(url);
              };
              img.src = url;
            }}>
              <Icon name="download" size={13} /> PNG
            </Button>
            <Button variant="default" size="sm" onClick={() => navigator.clipboard.writeText(restaurantQrUrl)}>
              <Icon name="copy" size={13} /> Copy
            </Button>
          </div>
        </div>
      )}

      <div className="tables-layout" style={{ flex: 1, minHeight: 0 }}>
        {/* Floor grid */}
        <div style={{ padding: 24, overflow: "auto" }}>
          {/* Area filters */}
          <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
            <button
              onClick={() => setFilterArea(null)}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--r-sm)",
                border: "1px solid",
                fontSize: 12,
                cursor: "pointer",
                background: !filterArea ? "var(--fg)" : "transparent",
                color: !filterArea ? "var(--bg)" : "var(--fg-2)",
                borderColor: !filterArea ? "var(--fg)" : "var(--hairline)",
              }}
            >
              All · {tables.length}
            </button>
            {areas.map((area) => (
              <button
                key={area}
                onClick={() => setFilterArea(area)}
                style={{
                  padding: "6px 12px",
                  borderRadius: "var(--r-sm)",
                  border: "1px solid",
                  fontSize: 12,
                  cursor: "pointer",
                  background: filterArea === area ? "var(--fg)" : "transparent",
                  color: filterArea === area ? "var(--bg)" : "var(--fg-2)",
                  borderColor: filterArea === area ? "var(--fg)" : "var(--hairline)",
                }}
              >
                {area} · {tables.filter((t) => t.area === area).length}
              </button>
            ))}
          </div>

          {isLoading ? (
            <>
              {/* Area pill skeletons */}
              <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
                {[60, 70, 55, 65, 50].map((w, i) => (
                  <Skeleton key={i} width={w} height={32} radius="var(--r-sm)" />
                ))}
              </div>
              {/* Card grid skeletons */}
              <div className="tables-card-grid">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    style={{
                      background: "var(--surface)",
                      border: "1px solid var(--hairline)",
                      borderRadius: "var(--r-md)",
                      padding: 14,
                      height: 160,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                        <Skeleton width={36} height={10} radius="var(--r-sm)" />
                        <Skeleton width={52} height={22} radius="var(--r-sm)" />
                      </div>
                      <Skeleton width={28} height={28} radius={4} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Skeleton width={52} height={20} radius={999} />
                      <Skeleton width={32} height={14} radius="var(--r-sm)" />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              {showNewTable && (
                <div
                  style={{
                    marginBottom: 16,
                    padding: 16,
                    background: "var(--surface)",
                    border: "1px solid var(--hairline)",
                    borderRadius: "var(--r-md)",
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-end",
                  }}
                >
                  <div>
                    <label style={{ fontSize: 11, color: "var(--fg-3)", display: "block", marginBottom: 4 }}>
                      Number
                    </label>
                    <Input
                      value={newNumber}
                      onChange={(e) => setNewNumber(e.target.value)}
                      placeholder="16"
                      style={{ width: 70 }}
                      autoFocus
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: "var(--fg-3)", display: "block", marginBottom: 4 }}>
                      Area
                    </label>
                    <Select value={newArea} onChange={(e) => setNewArea(e.target.value)} style={{ width: 110 }}>
                      {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </Select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: "var(--fg-3)", display: "block", marginBottom: 4 }}>
                      Seats
                    </label>
                    <Input
                      value={newSeats}
                      onChange={(e) => setNewSeats(e.target.value)}
                      style={{ width: 60 }}
                    />
                  </div>
                  <Button variant="primary" size="sm" disabled={createTable.isPending} onClick={() => newNumber && createTable.mutate()}>
                    {createTable.isPending ? <><Spinner size={13} /> Creating…</> : "Create"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setShowNewTable(false)}>
                    Cancel
                  </Button>
                </div>
              )}

              <div className="tables-card-grid">
                {filteredTables.map((t) => {
                  const isActive = (t._activeOrders || 0) > 0 || t.isOccupied;
                  return (
                    <div
                      key={t.id}
                      onClick={() => selectTable(t)}
                      style={{
                        background: "var(--surface)",
                        border: "1px solid var(--hairline)",
                        borderRadius: "var(--r-md)",
                        padding: 14,
                        cursor: "pointer",
                        outline: selectedId === t.id ? "2px solid var(--accent)" : "none",
                        outlineOffset: selectedId === t.id ? -2 : 0,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-3)", letterSpacing: "0.1em" }}>
                            {(t.area || "").toUpperCase()}
                          </div>
                          <div style={{ fontFamily: "var(--font-serif)", fontSize: 26, lineHeight: 1, marginTop: 2 }}>
                            T·{String(t.number).padStart(2, "0")}
                          </div>
                        </div>
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            background: "var(--bg)",
                            border: "1px solid var(--hairline)",
                            borderRadius: 4,
                            padding: 3,
                            overflow: "hidden",
                          }}
                        >
                          <QRCode
                            value={`${typeof window !== "undefined" ? window.location.origin : ""}/q/${t.qrToken}`}
                            size={22}
                            style={{ width: "100%", height: "100%" }}
                            bgColor="var(--bg)"
                            fgColor="var(--fg)"
                          />
                        </div>
                      </div>
                      <div
                        style={{
                          marginTop: 12,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            padding: "3px 8px",
                            borderRadius: 999,
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            background: isActive ? "var(--accent-soft)" : "var(--bg-2)",
                            color: isActive ? "var(--accent)" : "var(--fg-3)",
                          }}
                        >
                          <span
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: 999,
                              background: isActive ? "var(--accent)" : "var(--fg-4)",
                            }}
                          />
                          {isActive ? "active" : "free"}
                        </span>
                        <span style={{ fontSize: 11, color: "var(--fg-3)", display: "flex", alignItems: "center", gap: 4 }}>
                          <Icon name="users" size={11} /> {t.seats}
                        </span>
                      </div>
                      {(isActive || t._activeOrders) && (
                        <div
                          style={{
                            marginTop: 8,
                            paddingTop: 8,
                            borderTop: "1px dashed var(--hairline)",
                            fontSize: 11,
                            color: "var(--fg-2)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span>{t._activeOrders ? `${t._activeOrders} order${t._activeOrders > 1 ? "s" : ""}` : "Occupied"}</span>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {t._totalTonight !== undefined && (
                              <span style={{ fontFamily: "var(--font-mono)" }}>${t._totalTonight?.toFixed(0)}</span>
                            )}
                            {t.isOccupied && (
                              <button
                                onClick={(e) => { e.stopPropagation(); clearTable.mutate(t.id); }}
                                style={{
                                  padding: "2px 8px", fontSize: 10, borderRadius: 999,
                                  border: "1px solid var(--hairline-2)", background: "var(--bg-2)",
                                  color: "var(--fg-3)", cursor: "pointer", fontWeight: 500,
                                }}
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Panel backdrop for tablet/mobile */}
        <div
          className={"panel-backdrop" + (selected ? " open" : "")}
          onClick={() => setSelectedId(null)}
        />

        {/* QR detail panel */}
        {selected ? (
          <div
            className="tables-qr-panel open"
            style={{
              borderLeft: "1px solid var(--hairline)",
              overflow: "auto",
              padding: 28,
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
              <div>
                <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                  TABLE {selected.number}{selected.area ? ` · ${selected.area.toUpperCase()}` : ""}
                </div>
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 28, margin: "6px 0 4px" }}>
                  {selected.displayName || `Table ${selected.number}`}
                </h2>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                style={{
                  flexShrink: 0,
                  marginTop: 2,
                  width: 28,
                  height: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "none",
                  border: "1px solid var(--hairline)",
                  borderRadius: "var(--r-sm)",
                  cursor: "pointer",
                  color: "var(--fg-3)",
                }}
              >
                <Icon name="x" size={14} />
              </button>
            </div>
            <div style={{ fontSize: 12, color: "var(--fg-3)" }}>Scans open the menu, pre-set to this table.</div>

            {/* QR card */}
            <div
              style={{
                marginTop: 20,
                padding: 24,
                background: "var(--bg)",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-lg)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                ref={qrRef}
                style={{
                  background: "#fff",
                  padding: 12,
                  borderRadius: "var(--r-md)",
                }}
              >
                <QRCode value={qrUrl} size={160} />
              </div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, marginTop: 14, letterSpacing: "-0.02em" }}>
                {selected.displayName || `Table ${selected.number}`}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--fg-3)",
                  fontFamily: "var(--font-mono)",
                  marginTop: 4,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", maxWidth: 200 }}>
                  /q/{selected.qrToken}
                </span>
                <button
                  onClick={() => navigator.clipboard.writeText(qrUrl)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "var(--fg-3)" }}
                >
                  <Icon name="copy" size={12} />
                </button>
              </div>
            </div>

            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <Button variant="default" size="sm" onClick={downloadPng}>
                <Icon name="download" size={13} /> PNG
              </Button>
              <Button variant="default" size="sm" onClick={printQr}>
                <Icon name="printer" size={13} /> Print
              </Button>
            </div>

            <hr style={{ border: "none", borderTop: "1px solid var(--hairline)", margin: "24px 0" }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Display name
                </label>
                <Input
                  value={editDisplayName}
                  onChange={(e) => { setEditDisplayName(e.target.value); setEditDirty(true); }}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Seats
                  </label>
                  <Input
                    mono
                    value={editSeats}
                    onChange={(e) => { setEditSeats(e.target.value); setEditDirty(true); }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Area
                  </label>
                  <Select
                    value={editArea}
                    onChange={(e) => { setEditArea(e.target.value); setEditDirty(true); }}
                  >
                    <option value="">No area</option>
                    {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                  </Select>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
              <Button
                variant="default"
                style={{ flex: 1 }}
                onClick={() => selectTable(selected)}
                disabled={!editDirty}
              >
                Discard
              </Button>
              <Button
                variant="primary"
                style={{ flex: 1 }}
                onClick={() => updateTable.mutate()}
                disabled={!editDirty || updateTable.isPending}
              >
                {updateTable.isPending ? "Saving…" : "Save"}
              </Button>
            </div>

            <button
              onClick={() => {
                if (selected) setDeleteTargetTable(selected);
              }}
              disabled={deleteTable.isPending && deleteTargetTable?.id === selected.id}
              style={{
                marginTop: 16,
                width: "100%",
                padding: "8px",
                border: "1px solid var(--hairline)",
                borderRadius: "var(--r-sm)",
                background: "transparent",
                color: "var(--danger)",
                cursor: (deleteTable.isPending && deleteTargetTable?.id === selected.id) ? "not-allowed" : "pointer",
                fontSize: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              {deleteTable.isPending && deleteTargetTable?.id === selected.id ? <Spinner size={13} /> : <Icon name="trash" size={13} />} Delete table
            </button>
          </div>
        ) : (
          <div
            className="tables-qr-panel"
            style={{
              borderLeft: "1px solid var(--hairline)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              gap: 8,
              color: "var(--fg-4)",
            }}
          >
            <Icon name="qr" size={28} />
            <span style={{ fontSize: 13 }}>Select a table to view its QR</span>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={!!deleteTargetTable}
        onClose={() => setDeleteTargetTable(null)}
        onConfirm={() => {
          if (deleteTargetTable) deleteTable.mutate(deleteTargetTable.id);
        }}
        title="Delete Table"
        description={`Are you sure you want to delete ${deleteTargetTable?.displayName || `Table ${deleteTargetTable?.number}`}? This cannot be undone.`}
        confirmText="Delete Table"
        isLoading={deleteTable.isPending}
      />
    </div>
  );
}
