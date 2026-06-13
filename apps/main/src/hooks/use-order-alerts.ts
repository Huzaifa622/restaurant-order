"use client";

import { useEffect, useRef } from "react";

interface AlertOrder {
  id: string;
  orderNumber: string;
  status: string;
  tableNumber?: number | null;
}

/** Synthesise a two-tone kitchen "ding" using Web Audio API — no audio file needed. */
function playOrderAlert() {
  try {
    const ctx = new AudioContext();
    const notes: [number, number, number][] = [
      [880, 0, 0.28],    // A5 — attack
      [1100, 0.18, 0.55], // C#6 — follow-up
    ];
    notes.forEach(([freq, start, end]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + end);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + end + 0.05);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {
    // AudioContext not available (SSR, old browser) — silent fail
  }
}

function showBrowserNotification(orderNumber: string, tableNumber?: number | null) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  try {
    new Notification("🔔 New Order", {
      body: tableNumber
        ? `${orderNumber} · Table ${tableNumber}`
        : `${orderNumber} · Takeaway`,
      icon: "/icon-192.png",
      tag: `quinta-order-${orderNumber}`, // deduplicates identical alerts
      silent: true, // we already play our own sound
    });
  } catch {
    // Firefox private mode etc.
  }
}

/**
 * Watches a list of orders and fires a sound + browser notification whenever a
 * brand-new pending order appears. Safe on first render — seeds the seen-IDs
 * set without alerting so a page refresh doesn't re-alarm on existing orders.
 *
 * @param orders  Full order list (any status) from useQuery
 */
export function useOrderAlerts(orders: AlertOrder[]) {
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Request notification permission once on mount (user gesture not required for the request itself)
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const pending = orders.filter((o) => o.status === "pending");

    if (!initializedRef.current) {
      // First data load — seed seen IDs silently so we don't flood on mount
      pending.forEach((o) => seenIdsRef.current.add(o.id));
      initializedRef.current = true;
      return;
    }

    const newOrders = pending.filter((o) => !seenIdsRef.current.has(o.id));
    if (newOrders.length === 0) return;

    playOrderAlert();
    newOrders.forEach((o) => {
      showBrowserNotification(o.orderNumber, o.tableNumber);
      seenIdsRef.current.add(o.id);
    });
  }, [orders]);
}
