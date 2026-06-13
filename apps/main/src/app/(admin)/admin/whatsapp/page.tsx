"use client";

import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import QRCode from "qrcode";
import api from "@/lib/axios";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

type WAStatus = "disconnected" | "connecting" | "connected";

interface StatusResponse {
  status: WAStatus;
  qr: string | null;
}

export default function WhatsAppPage() {
  const [status, setStatus] = useState<WAStatus>("disconnected");
  const [qr, setQr] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [testPhone, setTestPhone] = useState("");
  const [testSent, setTestSent] = useState(false);
  const [testError, setTestError] = useState("");
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll status every 3 s
  async function fetchStatus() {
    try {
      const { data } = await api.get<StatusResponse>("/whatsapp/status");
      setStatus(data.status);
      setQr(data.qr ?? null);
    } catch {
      // silently ignore
    }
  }

  useEffect(() => {
    fetchStatus();
    pollRef.current = setInterval(fetchStatus, 3000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  // Convert QR string → canvas data URL whenever it changes
  useEffect(() => {
    if (!qr) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(qr, { width: 280, margin: 2, color: { dark: "#0d0d0d", light: "#ffffff" } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(null));
  }, [qr]);

  // Connect mutation
  const connectMut = useMutation({
    mutationFn: () => api.post("/whatsapp/connect"),
    onSuccess: () => {
      setStatus("connecting");
      fetchStatus();
    },
  });

  // Disconnect mutation
  const disconnectMut = useMutation({
    mutationFn: () => api.post("/whatsapp/disconnect"),
    onSuccess: () => {
      setStatus("disconnected");
      setQr(null);
      setQrDataUrl(null);
    },
  });

  // Send test
  const testMut = useMutation({
    mutationFn: () => api.post("/whatsapp/send-test", { phone: testPhone }),
    onSuccess: () => {
      setTestSent(true);
      setTestError("");
    },
    onError: () => {
      setTestError("Failed to send. Make sure the phone number is correct and includes country code.");
    },
  });

  const statusColor: Record<WAStatus, string> = {
    disconnected: "var(--fg-3)",
    connecting: "#f59e0b",
    connected: "#22c55e",
  };

  const statusLabel: Record<WAStatus, string> = {
    disconnected: "Disconnected",
    connecting: "Connecting…",
    connected: "Connected",
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "32px 24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 28,
            fontWeight: 400,
            margin: 0,
            marginBottom: 6,
          }}
        >
          WhatsApp Notifications
        </h1>
        <p style={{ fontSize: 13, color: "var(--fg-3)", margin: 0 }}>
          Connect your WhatsApp to receive new order alerts instantly.
        </p>
      </div>

      {/* Status card */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--r-lg)",
          padding: 24,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: status === "disconnected" || (status === "connecting" && !qrDataUrl) ? 0 : 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {/* Pulsing dot */}
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: statusColor[status],
                display: "inline-block",
                boxShadow: status === "connected" ? "0 0 0 3px rgba(34,197,94,0.2)" : "none",
              }}
            />
            <span style={{ fontSize: 14, fontWeight: 500 }}>{statusLabel[status]}</span>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {status === "disconnected" && (
              <Button
                size="sm"
                onClick={() => connectMut.mutate()}
                disabled={connectMut.isPending}
              >
                {connectMut.isPending ? "Connecting…" : "Connect"}
              </Button>
            )}
            {(status === "connecting" || status === "connected") && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => disconnectMut.mutate()}
                disabled={disconnectMut.isPending}
              >
                {disconnectMut.isPending ? "Disconnecting…" : "Disconnect"}
              </Button>
            )}
          </div>
        </div>

        {/* QR code — shown while connecting */}
        {status === "connecting" && qrDataUrl && (
          <div>
            <p style={{ fontSize: 13, color: "var(--fg-2)", marginBottom: 16, marginTop: 0 }}>
              Open <strong>WhatsApp</strong> on your phone → <strong>Linked Devices</strong> → <strong>Link a Device</strong>, then scan this QR code.
            </p>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                background: "#fff",
                borderRadius: "var(--r-md)",
                padding: 16,
                border: "1px solid var(--hairline)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="WhatsApp QR Code" width={248} height={248} />
            </div>
            <p style={{ fontSize: 11, color: "var(--fg-4)", textAlign: "center", marginTop: 12, marginBottom: 0 }}>
              QR code refreshes every 30 seconds
            </p>
          </div>
        )}

        {/* Connecting but no QR yet */}
        {status === "connecting" && !qrDataUrl && (
          <div
            style={{
              marginTop: 16,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
            }}
          >
            <Skeleton width={248} height={248} radius="var(--r-md)" />
            <span style={{ fontSize: 13, color: "var(--fg-3)" }}>Generating QR code…</span>
          </div>
        )}

        {/* Connected state */}
        {status === "connected" && (
          <div
            style={{
              background: "rgba(34,197,94,0.07)",
              border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: "var(--r-md)",
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Icon name="check-circle" size={16} style={{ color: "#22c55e", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#22c55e" }}>
                WhatsApp is active
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 2 }}>
                New order notifications will be sent automatically.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Send test message — only when connected */}
      {status === "connected" && (
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--hairline)",
            borderRadius: "var(--r-lg)",
            padding: 24,
            marginBottom: 20,
          }}
        >
          <h2
            style={{
              fontSize: 14,
              fontWeight: 600,
              margin: "0 0 4px",
            }}
          >
            Send a test message
          </h2>
          <p style={{ fontSize: 13, color: "var(--fg-3)", margin: "0 0 16px" }}>
            Verify the connection by sending a message to any phone number.
          </p>

          <div style={{ display: "flex", gap: 8 }}>
            <Input
              value={testPhone}
              onChange={(e) => {
                setTestPhone(e.target.value);
                setTestSent(false);
                setTestError("");
              }}
              placeholder="14155552671 (no + or spaces)"
              style={{ flex: 1 }}
            />
            <Button
              size="sm"
              onClick={() => testMut.mutate()}
              disabled={!testPhone.trim() || testMut.isPending}
            >
              {testMut.isPending ? "Sending…" : "Send"}
            </Button>
          </div>

          {testSent && (
            <p style={{ fontSize: 12, color: "#22c55e", marginTop: 8, marginBottom: 0 }}>
              ✅ Test message sent!
            </p>
          )}
          {testError && (
            <p style={{ fontSize: 12, color: "var(--error)", marginTop: 8, marginBottom: 0 }}>
              {testError}
            </p>
          )}
        </div>
      )}

      {/* How it works */}
      <div
        style={{
          background: "var(--bg-2)",
          borderRadius: "var(--r-lg)",
          padding: 20,
        }}
      >
        <h3
          style={{
            fontSize: 12,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--fg-3)",
            margin: "0 0 12px",
          }}
        >
          How it works
        </h3>
        <ul
          style={{
            margin: 0,
            padding: "0 0 0 16px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          {[
            "Quinta connects to WhatsApp Web via a QR scan — no business account needed.",
            "When a customer places an order, you receive a WhatsApp message with the full order details.",
            "The connection persists across server restarts automatically.",
            "Only one device can be linked at a time. Disconnecting will log you out of WhatsApp Web.",
          ].map((line, i) => (
            <li key={i} style={{ fontSize: 13, color: "var(--fg-2)", lineHeight: 1.5 }}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
