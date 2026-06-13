"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import type { BillingStatus } from "@/app/api/billing/status/route";

const PRO_FEATURES = [
  "Unlimited menu items & categories",
  "AI-powered menu insights & analytics",
  "WhatsApp two-way ordering",
  "Promo codes & discounts",
  "Staff management (unlimited seats)",
  "Branded QR codes & customer menus",
  "Order history & export",
  "Email notifications (orders + receipts)",
  "Priority support",
];

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function StatusBadge({ status, plan }: { status: string | null; plan: string }) {
  if (plan === "free") {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "3px 10px",
          borderRadius: 999,
          fontSize: 11,
          fontWeight: 600,
          background: "var(--bg-3)",
          color: "var(--fg-3)",
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.06em",
        }}
      >
        FREE
      </span>
    );
  }

  const colors: Record<string, { bg: string; text: string }> = {
    active: { bg: "oklch(0.55 0.10 150 / .12)", text: "var(--ok)" },
    trialing: { bg: "oklch(0.55 0.10 150 / .12)", text: "var(--ok)" },
    past_due: { bg: "oklch(0.70 0.13 75 / .12)", text: "var(--warn)" },
    canceled: { bg: "oklch(0.55 0.18 25 / .10)", text: "var(--danger)" },
  };
  const c = colors[status ?? ""] ?? { bg: "var(--bg-3)", text: "var(--fg-3)" };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        background: c.bg,
        color: c.text,
        fontFamily: "var(--font-mono)",
        letterSpacing: "0.06em",
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: c.text,
          display: "inline-block",
        }}
      />
      {(status ?? "UNKNOWN").toUpperCase()}
    </span>
  );
}

export default function BillingPage() {
  const searchParams = useSearchParams();
  const justUpgraded = searchParams.get("success") === "1";
  const [successBanner, setSuccessBanner] = useState(justUpgraded);

  useEffect(() => {
    if (justUpgraded) {
      const t = setTimeout(() => setSuccessBanner(false), 6000);
      return () => clearTimeout(t);
    }
  }, [justUpgraded]);

  const { data: billing, isLoading } = useQuery<BillingStatus>({
    queryKey: QUERY_KEYS.BILLING.STATUS,
    queryFn: async () => {
      const { data } = await api.get<{ billing: BillingStatus }>("/billing/status");
      return data.billing;
    },
  });

  const upgradeMut = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ url: string }>("/billing/create-checkout");
      return data.url;
    },
    onSuccess: (url) => {
      if (url) window.location.href = url;
    },
  });

  const portalMut = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ url: string }>("/billing/portal");
      return data.url;
    },
    onSuccess: (url) => {
      if (url) window.location.href = url;
    },
  });

  const isPro = billing?.plan === "pro";
  const isOverdue = billing?.status === "past_due";

  return (
    <div
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "32px 24px 80px",
      }}
    >
      {/* Page header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 32,
            margin: 0,
            lineHeight: 1,
          }}
        >
          Billing
        </h1>
        <p style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 6 }}>
          Manage your Quinta subscription and payment method.
        </p>
      </div>

      {/* Success banner */}
      {successBanner && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            background: "oklch(0.55 0.10 150 / .12)",
            border: "1px solid oklch(0.55 0.10 150 / .3)",
            borderRadius: "var(--r-md)",
            marginBottom: 24,
            fontSize: 13,
            color: "var(--ok)",
          }}
        >
          <Icon name="check" size={16} />
          <span>
            <strong>Welcome to Quinta Pro!</strong> Your subscription is now active.
          </span>
        </div>
      )}

      {/* Overdue warning */}
      {isOverdue && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
            padding: "12px 16px",
            background: "oklch(0.55 0.18 25 / .08)",
            border: "1px solid oklch(0.55 0.18 25 / .25)",
            borderRadius: "var(--r-md)",
            marginBottom: 24,
            fontSize: 13,
            color: "var(--danger)",
          }}
        >
          <Icon name="flame" size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Payment failed.</strong> Please update your payment method to keep
            your Pro features active.{" "}
            <button
              onClick={() => portalMut.mutate()}
              disabled={portalMut.isPending}
              style={{
                background: "none",
                border: "none",
                color: "var(--danger)",
                textDecoration: "underline",
                cursor: "pointer",
                fontSize: 13,
                padding: 0,
                fontWeight: 600,
              }}
            >
              Update now
            </button>
          </span>
        </div>
      )}

      {/* Current plan card */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--hairline)",
          borderRadius: "var(--r-xl)",
          padding: 24,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: 10,
                color: "var(--fg-4)",
                letterSpacing: "0.1em",
                marginBottom: 4,
              }}
            >
              CURRENT PLAN
            </div>
            {isLoading ? (
              <Skeleton width={120} height={28} radius="var(--r-sm)" />
            ) : (
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 26,
                  lineHeight: 1,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                Quinta {isPro ? "Pro" : "Free"}
              </div>
            )}
          </div>

          {isLoading ? (
            <Skeleton width={80} height={22} radius={999} />
          ) : (
            <StatusBadge status={billing?.status ?? null} plan={billing?.plan ?? "free"} />
          )}
        </div>

        {/* Plan details grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px 24px",
            padding: "16px 0",
            borderTop: "1px solid var(--hairline)",
            borderBottom: isPro ? "1px solid var(--hairline)" : undefined,
          }}
        >
          {[
            {
              label: "Price",
              value: isPro ? "$89 / month" : "Free",
            },
            {
              label: isPro ? "Renews on" : "Upgrade",
              value: isPro ? fmtDate(billing?.currentPeriodEnd ?? null) : "Upgrade to unlock all features",
            },
          ].map((row) => (
            <div key={row.label}>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--fg-4)",
                  fontFamily: "var(--font-mono)",
                  letterSpacing: "0.06em",
                  marginBottom: 3,
                }}
              >
                {row.label.toUpperCase()}
              </div>
              {isLoading ? (
                <Skeleton width={100} height={14} radius="var(--r-sm)" />
              ) : (
                <div style={{ fontSize: 13, color: "var(--fg-2)" }}>{row.value}</div>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
          {!isPro && (
            <button
              onClick={() => upgradeMut.mutate()}
              disabled={upgradeMut.isPending}
              style={{
                padding: "10px 20px",
                borderRadius: "var(--r-md)",
                border: "none",
                background: "var(--fg)",
                color: "var(--bg)",
                fontSize: 13,
                fontWeight: 600,
                cursor: upgradeMut.isPending ? "not-allowed" : "pointer",
                opacity: upgradeMut.isPending ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <Icon name="arrow-right" size={14} />
              {upgradeMut.isPending ? "Redirecting…" : "Upgrade to Pro — $89/mo"}
            </button>
          )}

          {billing?.canManage && (
            <button
              onClick={() => portalMut.mutate()}
              disabled={portalMut.isPending}
              style={{
                padding: "10px 16px",
                borderRadius: "var(--r-md)",
                border: "1px solid var(--hairline-2)",
                background: "var(--bg-2)",
                color: "var(--fg-2)",
                fontSize: 13,
                fontWeight: 500,
                cursor: portalMut.isPending ? "not-allowed" : "pointer",
                opacity: portalMut.isPending ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <Icon name="settings" size={14} />
              {portalMut.isPending ? "Opening…" : "Manage billing"}
            </button>
          )}
        </div>

        {(upgradeMut.isError || portalMut.isError) && (
          <p style={{ fontSize: 12, color: "var(--danger)", marginTop: 10 }}>
            Something went wrong. Please try again.
          </p>
        )}
      </div>

      {/* Pro features list */}
      {!isPro && (
        <div
          style={{
            background: "var(--surface)",
            border: "1px solid var(--hairline)",
            borderRadius: "var(--r-xl)",
            padding: 24,
          }}
        >
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              color: "var(--fg-4)",
              letterSpacing: "0.1em",
              marginBottom: 14,
            }}
          >
            EVERYTHING IN PRO
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px 24px",
            }}
          >
            {PRO_FEATURES.map((f) => (
              <li
                key={f}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  fontSize: 13,
                  color: "var(--fg-2)",
                }}
              >
                <Icon
                  name="check"
                  size={14}
                  style={{ color: "var(--ok)", flexShrink: 0, marginTop: 1 }}
                />
                {f}
              </li>
            ))}
          </ul>

          <div
            style={{
              marginTop: 24,
              padding: "14px 16px",
              background: "var(--bg-2)",
              borderRadius: "var(--r-md)",
              fontSize: 12,
              color: "var(--fg-3)",
            }}
          >
            Questions?{" "}
            <a
              href="mailto:hello@quinta.app"
              style={{ color: "var(--accent)", textDecoration: "none" }}
            >
              hello@quinta.app
            </a>{" "}
            — we reply within one business day.
          </div>
        </div>
      )}

      {/* Pro — invoice + support note */}
      {isPro && (
        <div
          style={{
            padding: "14px 16px",
            background: "var(--surface)",
            border: "1px solid var(--hairline)",
            borderRadius: "var(--r-md)",
            fontSize: 12,
            color: "var(--fg-3)",
          }}
        >
          <Icon name="bell" size={13} style={{ display: "inline", marginRight: 6, verticalAlign: "middle" }} />
          Invoices and payment history are available in the Stripe customer portal above.
          Need help?{" "}
          <a
            href="mailto:hello@quinta.app"
            style={{ color: "var(--accent)", textDecoration: "none" }}
          >
            hello@quinta.app
          </a>
        </div>
      )}
    </div>
  );
}
