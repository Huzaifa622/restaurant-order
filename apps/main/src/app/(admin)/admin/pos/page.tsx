"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface PosConnection {
  id: string;
  locationId: string;
  locationName: string | null;
  merchantId: string | null;
  isActive: boolean;
  syncOrders: boolean;
  lastMenuSyncAt: string | null;
  createdAt: string;
}

function fmtDate(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const SANDBOX_TOKEN = process.env.NEXT_PUBLIC_SQUARE_DEFAULT_TOKEN ?? "";
const SANDBOX_LOCATION = process.env.NEXT_PUBLIC_SQUARE_DEFAULT_LOCATION ?? "";

export default function PosPage() {
  const qc = useQueryClient();

  // Connect form state
  const [accessToken, setAccessToken] = useState("");
  const [locationId, setLocationId] = useState("");
  const [connectError, setConnectError] = useState("");

  // Sync result
  const [syncResult, setSyncResult] = useState<{
    categoriesProcessed: number;
    itemsCreated: number;
    itemsUpdated: number;
  } | null>(null);

  const { data, isLoading } = useQuery<{ connection: PosConnection | null }>({
    queryKey: ["pos", "square", "status"],
    queryFn: async () => {
      const { data } = await api.get<{ connection: PosConnection | null }>("/pos/square/status");
      return data;
    },
  });

  const connection = data?.connection ?? null;

  const connectMut = useMutation({
    mutationFn: async () => {
      setConnectError("");
      const { data } = await api.post<{ success: boolean; location: { name: string } }>(
        "/pos/square/connect",
        { accessToken: accessToken.trim(), locationId: locationId.trim() }
      );
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos", "square", "status"] });
      setAccessToken("");
      setLocationId("");
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setConnectError(msg || "Connection failed. Check your credentials.");
    },
  });

  const disconnectMut = useMutation({
    mutationFn: async () => {
      await api.delete("/pos/square/disconnect");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos", "square", "status"] });
      setSyncResult(null);
    },
  });

  const toggleSyncMut = useMutation({
    mutationFn: async (syncOrders: boolean) => {
      await api.patch("/pos/square/status", { syncOrders });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos", "square", "status"] });
    },
  });

  const syncMenuMut = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{
        success: boolean;
        stats: { categoriesProcessed: number; itemsCreated: number; itemsUpdated: number };
      }>("/pos/square/sync-menu");
      return data.stats;
    },
    onSuccess: (stats) => {
      qc.invalidateQueries({ queryKey: ["pos", "square", "status"] });
      setSyncResult(stats);
    },
  });

  const isConnected = !!connection;

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 24px 80px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
          <div
            style={{
              width: 40, height: 40, borderRadius: "var(--r-md)",
              background: "#000", display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {/* Square logo mark */}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="3" fill="white" />
              <rect x="7" y="7" width="10" height="10" rx="1.5" fill="black" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 28, margin: 0, lineHeight: 1 }}>
              Square POS
            </h1>
            <p style={{ fontSize: 12, color: "var(--fg-3)", margin: "3px 0 0" }}>
              Sync your menu from Square and push orders to your kitchen display.
            </p>
          </div>
        </div>
      </div>

      {/* Connection status card */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--r-xl)",
          padding: 24,
          marginBottom: 20,
        }}
      >
        {/* Status header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 8, height: 8, borderRadius: "50%",
                background: isLoading ? "var(--fg-4)" : isConnected ? "var(--ok)" : "var(--fg-4)",
                boxShadow: isConnected ? "0 0 0 3px oklch(0.55 0.10 150 / .2)" : undefined,
              }}
            />
            <span style={{ fontSize: 13, fontWeight: 500, color: "var(--fg)" }}>
              {isLoading ? "Checking…" : isConnected ? "Connected" : "Not connected"}
            </span>
          </div>
          {isConnected && !isLoading && (
            <button
              onClick={() => disconnectMut.mutate()}
              disabled={disconnectMut.isPending}
              style={{
                fontSize: 12, color: "var(--danger)", background: "none",
                border: "1px solid var(--danger)", borderRadius: "var(--r-sm)",
                padding: "4px 10px", cursor: "pointer", opacity: disconnectMut.isPending ? 0.6 : 1,
              }}
            >
              Disconnect
            </button>
          )}
        </div>

        {/* Connected — show details */}
        {isConnected && (
          <>
            <div
              style={{
                display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px",
                padding: "16px 0", borderTop: "1px solid var(--hairline)",
                borderBottom: "1px solid var(--hairline)", marginBottom: 20,
              }}
            >
              {[
                { label: "Location", value: connection.locationName ?? connection.locationId },
                { label: "Location ID", value: connection.locationId },
                { label: "Last menu sync", value: fmtDate(connection.lastMenuSyncAt) },
                { label: "Connected", value: fmtDate(connection.createdAt) },
              ].map((row) => (
                <div key={row.label}>
                  <div style={{ fontSize: 10, color: "var(--fg-4)", fontFamily: "var(--font-mono)", letterSpacing: "0.06em", marginBottom: 3 }}>
                    {row.label.toUpperCase()}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--fg-2)" }}>{row.value}</div>
                </div>
              ))}
            </div>

            {/* Order sync toggle */}
            <div
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 14px", background: "var(--bg-2)", borderRadius: "var(--r-md)",
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Auto-push orders to Square</div>
                <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>
                  When a customer pays, the order is automatically sent to your Square POS kitchen display.
                </div>
              </div>
              <button
                onClick={() => toggleSyncMut.mutate(!connection.syncOrders)}
                disabled={toggleSyncMut.isPending}
                style={{
                  width: 44, height: 24, borderRadius: 12,
                  background: connection.syncOrders ? "var(--ok)" : "var(--bg-3)",
                  border: "none", cursor: "pointer", position: "relative",
                  transition: "background 0.2s", flexShrink: 0, marginLeft: 16,
                }}
              >
                <span
                  style={{
                    position: "absolute", top: 3,
                    left: connection.syncOrders ? 23 : 3,
                    width: 18, height: 18, borderRadius: "50%",
                    background: "#fff", transition: "left 0.2s",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                  }}
                />
              </button>
            </div>

            {/* Sync menu button */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <button
                onClick={() => { setSyncResult(null); syncMenuMut.mutate(); }}
                disabled={syncMenuMut.isPending}
                style={{
                  display: "flex", alignItems: "center", gap: 7,
                  padding: "9px 16px", borderRadius: "var(--r-md)",
                  border: "none", background: "var(--fg)", color: "var(--bg)",
                  fontSize: 13, fontWeight: 500, cursor: syncMenuMut.isPending ? "not-allowed" : "pointer",
                  opacity: syncMenuMut.isPending ? 0.7 : 1,
                }}
              >
                <Icon name="refresh" size={14} />
                {syncMenuMut.isPending ? "Syncing…" : "Sync menu from Square"}
              </button>
              {syncMenuMut.isError && (
                <span style={{ fontSize: 12, color: "var(--danger)" }}>Sync failed. Try again.</span>
              )}
            </div>

            {/* Sync result */}
            {syncResult && (
              <div
                style={{
                  marginTop: 12, display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 14px", background: "oklch(0.55 0.10 150 / .1)",
                  border: "1px solid oklch(0.55 0.10 150 / .25)", borderRadius: "var(--r-md)",
                  fontSize: 13, color: "var(--ok)",
                }}
              >
                <Icon name="check-circle" size={15} />
                <span>
                  Sync complete —{" "}
                  <strong>{syncResult.itemsCreated}</strong> created,{" "}
                  <strong>{syncResult.itemsUpdated}</strong> updated across{" "}
                  <strong>{syncResult.categoriesProcessed}</strong> categories.
                </span>
              </div>
            )}
          </>
        )}

        {/* Not connected — connect form */}
        {!isConnected && !isLoading && (
          <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: 20 }}>
            <p style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 0, marginBottom: 16 }}>
              Enter your Square credentials to connect. Find them at{" "}
              <a
                href="https://developer.squareup.com"
                target="_blank"
                rel="noreferrer"
                style={{ color: "var(--accent)", textDecoration: "none" }}
              >
                developer.squareup.com
              </a>
              .
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--fg-3)", display: "block", marginBottom: 5 }}>
                  Access Token
                </label>
                <Input
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="EAAAEL..."
                  style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
                />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--fg-3)", display: "block", marginBottom: 5 }}>
                  Location ID
                </label>
                <Input
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  placeholder="LDJ7FZM7MHBXH"
                  style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}
                />
              </div>

              {connectError && (
                <p style={{ fontSize: 12, color: "var(--danger)", margin: 0 }}>{connectError}</p>
              )}

              <div style={{ display: "flex", gap: 8 }}>
                <Button
                  onClick={() => connectMut.mutate()}
                  disabled={!accessToken.trim() || !locationId.trim() || connectMut.isPending}
                >
                  {connectMut.isPending ? "Connecting…" : "Connect Square"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div style={{ paddingTop: 20, borderTop: "1px solid var(--hairline)", display: "flex", flexDirection: "column", gap: 10 }}>
            <Skeleton width="60%" height={14} radius="var(--r-sm)" />
            <Skeleton width="40%" height={14} radius="var(--r-sm)" />
          </div>
        )}
      </div>

      {/* How it works */}
      {!isConnected && !isLoading && (
        <div
          style={{
            background: "var(--surface)", border: "1px solid var(--hairline)",
            borderRadius: "var(--r-xl)", padding: 24,
          }}
        >
          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--fg-4)", letterSpacing: "0.1em", marginBottom: 14 }}>
            HOW IT WORKS
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: "refresh" as const, title: "Sync your menu", desc: "Pull your Square catalog into Quinta in one click. Categories, items, and variations are imported automatically." },
              { icon: "kitchen" as const, title: "Orders go to Square", desc: "When a customer pays via Quinta, the order is instantly pushed to your Square kitchen display — no manual entry." },
              { icon: "chart" as const, title: "Unified reporting", desc: "All orders appear in Square's dashboard for inventory tracking, sales reports, and end-of-day reconciliation." },
            ].map((item) => (
              <div key={item.title} style={{ display: "flex", gap: 12 }}>
                <div
                  style={{
                    width: 32, height: 32, borderRadius: "var(--r-sm)", background: "var(--bg-2)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}
                >
                  <Icon name={item.icon} size={15} style={{ color: "var(--fg-2)" }} />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 2 }}>{item.title}</div>
                  <div style={{ fontSize: 12, color: "var(--fg-3)", lineHeight: 1.5 }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
