"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { Spinner } from "@/components/ui/spinner";

interface PromoCode {
  id: string;
  code: string;
  discountType: "percent" | "flat";
  amount: string;
  minOrder: string;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
}

const EMPTY_FORM = {
  code: "",
  discountType: "percent" as "percent" | "flat",
  amount: "",
  minOrder: "",
  maxUses: "",
  expiresAt: "",
};

export default function PromoCodesPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PromoCode | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  const { data, isLoading } = useQuery<{ promoCodes: PromoCode[] }>({
    queryKey: ["promo-codes"],
    queryFn: async () => {
      const { data } = await api.get("/promo-codes");
      return data;
    },
  });

  const promoCodes = data?.promoCodes ?? [];

  const createMutation = useMutation({
    mutationFn: async (body: object) => {
      const { data } = await api.post("/promo-codes", body);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promo-codes"] });
      closeForm();
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setFormError(msg || "Failed to save promo code");
    },
  });

  const patchMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: object }) => {
      const { data } = await api.patch(`/promo-codes/${id}`, body);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promo-codes"] });
      closeForm();
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setFormError(msg || "Failed to update promo code");
    },
  });

  const toggleActive = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const { data } = await api.patch(`/promo-codes/${id}`, { isActive });
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["promo-codes"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/promo-codes/${id}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["promo-codes"] });
      setDeleteTarget(null);
    },
  });

  function openCreate() {
    setEditId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  }

  function openEdit(p: PromoCode) {
    setEditId(p.id);
    setForm({
      code: p.code,
      discountType: p.discountType,
      amount: p.amount,
      minOrder: parseFloat(p.minOrder) > 0 ? p.minOrder : "",
      maxUses: p.maxUses !== null ? String(p.maxUses) : "",
      expiresAt: p.expiresAt ? p.expiresAt.slice(0, 10) : "",
    });
    setFormError("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.code.trim() || !form.amount) {
      setFormError("Code and amount are required");
      return;
    }
    const body = {
      code: form.code,
      discountType: form.discountType,
      amount: parseFloat(form.amount),
      minOrder: form.minOrder ? parseFloat(form.minOrder) : 0,
      maxUses: form.maxUses ? parseInt(form.maxUses, 10) : null,
      expiresAt: form.expiresAt || null,
    };
    if (editId) {
      patchMutation.mutate({ id: editId, body });
    } else {
      createMutation.mutate(body);
    }
  }

  const isSaving = createMutation.isPending || patchMutation.isPending;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100dvh" }}>
      {/* Topbar */}
      <div
        className="page-topbar"
        style={{
          padding: "16px 28px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div>
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 28, margin: 0, lineHeight: 1 }}>
            Promo codes
          </h1>
          <div
            className="topbar-meta"
            style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4, fontFamily: "var(--font-mono)" }}
          >
            {promoCodes.length} CODE{promoCodes.length !== 1 ? "S" : ""}
          </div>
        </div>
        <button
          onClick={openCreate}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "8px 16px",
            background: "var(--fg)",
            color: "var(--bg)",
            border: "none",
            borderRadius: "var(--r-md)",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          <Icon name="plus" size={15} /> New code
        </button>
      </div>

      {/* Content */}
      <div className="scroll" style={{ flex: 1, padding: "24px 28px" }}>
        {isLoading ? (
          <div style={{ border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)", overflow: "hidden" }}>
            {/* Header skeleton */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr 80px 90px 70px 80px",
                gap: 12,
                padding: "10px 16px",
                background: "var(--bg-2)",
                borderBottom: "1px solid var(--hairline)",
              }}
            >
              {[45, 55, 60, 40, 50, 45, 0].map((w, i) => (
                w > 0 ? <Skeleton key={i} width={w} height={11} radius="var(--r-sm)" /> : <span key={i} />
              ))}
            </div>
            {/* Row skeletons */}
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr 80px 90px 70px 80px",
                  gap: 12,
                  alignItems: "center",
                  padding: "0 16px",
                  height: 52,
                  borderTop: i > 0 ? "1px solid var(--hairline)" : "none",
                  background: "var(--surface)",
                }}
              >
                <Skeleton width={80} height={24} radius="var(--r-sm)" />
                <Skeleton width="60%" height={13} radius="var(--r-sm)" />
                <Skeleton width="50%" height={13} radius="var(--r-sm)" />
                <Skeleton width={40} height={13} radius="var(--r-sm)" />
                <Skeleton width={65} height={13} radius="var(--r-sm)" />
                <Skeleton width={52} height={22} radius={999} />
                <div style={{ display: "flex", gap: 6 }}>
                  <Skeleton width={40} height={28} radius="var(--r-sm)" />
                  <Skeleton width={28} height={28} radius="var(--r-sm)" />
                </div>
              </div>
            ))}
          </div>
        ) : promoCodes.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              padding: "80px 0",
              color: "var(--fg-3)",
            }}
          >
            <Icon name="tag" size={36} style={{ opacity: 0.4 }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 16, fontWeight: 500, color: "var(--fg-2)", marginBottom: 4 }}>
                No promo codes yet
              </div>
              <div style={{ fontSize: 13 }}>
                Create discount codes to share with your customers.
              </div>
            </div>
            <button
              onClick={openCreate}
              style={{
                marginTop: 8,
                padding: "10px 20px",
                background: "var(--accent)",
                color: "#fff",
                border: "none",
                borderRadius: "var(--r-md)",
                fontSize: 14,
                cursor: "pointer",
              }}
            >
              Create first code
            </button>
          </div>
        ) : (
          <div style={{ border: "1px solid var(--hairline)", borderRadius: "var(--r-lg)", overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "var(--bg-2)", borderBottom: "1px solid var(--hairline)" }}>
                  {["Code", "Discount", "Min order", "Uses", "Expires", "Status", ""].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "10px 16px",
                        textAlign: "left",
                        fontWeight: 500,
                        color: "var(--fg-3)",
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        letterSpacing: "0.06em",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {promoCodes.map((p, i) => {
                  const amount = parseFloat(p.amount);
                  const discountLabel =
                    p.discountType === "percent" ? `${amount}% off` : `$${amount.toFixed(2)} off`;
                  const minOrder = parseFloat(p.minOrder);
                  const expired = p.expiresAt ? new Date(p.expiresAt) < new Date() : false;

                  return (
                    <tr
                      key={p.id}
                      style={{
                        borderTop: i > 0 ? "1px solid var(--hairline)" : "none",
                        background: p.isActive && !expired ? "var(--surface)" : "var(--bg-2)",
                      }}
                    >
                      <td style={{ padding: "12px 16px" }}>
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 13,
                            background: "var(--bg-3)",
                            padding: "3px 8px",
                            borderRadius: "var(--r-sm)",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {p.code}
                        </span>
                      </td>
                      <td style={{ padding: "12px 16px", fontWeight: 500 }}>{discountLabel}</td>
                      <td style={{ padding: "12px 16px", color: "var(--fg-3)" }}>
                        {minOrder > 0 ? `$${minOrder.toFixed(2)}` : "—"}
                      </td>
                      <td style={{ padding: "12px 16px", color: "var(--fg-3)" }}>
                        {p.maxUses !== null
                          ? `${p.usedCount} / ${p.maxUses}`
                          : `${p.usedCount} / ∞`}
                      </td>
                      <td style={{ padding: "12px 16px", color: expired ? "var(--danger)" : "var(--fg-3)" }}>
                        {p.expiresAt
                          ? new Date(p.expiresAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Never"}
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <button
                          onClick={() => toggleActive.mutate({ id: p.id, isActive: !p.isActive })}
                          style={{
                            padding: "3px 10px",
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 500,
                            border: "none",
                            cursor: "pointer",
                            background: p.isActive && !expired ? "oklch(0.55 0.10 150 / 0.12)" : "var(--bg-3)",
                            color: p.isActive && !expired ? "var(--ok)" : "var(--fg-3)",
                          }}
                        >
                          {p.isActive && !expired ? "Active" : expired ? "Expired" : "Inactive"}
                        </button>
                      </td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            onClick={() => openEdit(p)}
                            style={{
                              padding: "5px 10px",
                              background: "var(--bg-2)",
                              border: "1px solid var(--hairline)",
                              borderRadius: "var(--r-sm)",
                              fontSize: 12,
                              cursor: "pointer",
                              color: "var(--fg-2)",
                            }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(p)}
                            disabled={deleteMutation.isPending && deleteTarget?.id === p.id}
                            style={{
                              padding: "5px 8px",
                              background: "transparent",
                              border: "1px solid var(--hairline)",
                              borderRadius: "var(--r-sm)",
                              fontSize: 12,
                              cursor: (deleteMutation.isPending && deleteTarget?.id === p.id) ? "not-allowed" : "pointer",
                              color: "var(--fg-3)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {deleteMutation.isPending && deleteTarget?.id === p.id ? (
                              <Spinner size={12} />
                            ) : (
                              <Icon name="trash" size={12} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Slide-in form panel */}
      {showForm && (
        <>
          <div
            className="panel-backdrop open"
            onClick={closeForm}
          />
          <div
            style={{
              position: "fixed",
              right: 0,
              top: 0,
              height: "100dvh",
              width: "min(420px, 100vw)",
              background: "var(--surface)",
              borderLeft: "1px solid var(--hairline)",
              boxShadow: "var(--shadow-lg)",
              display: "flex",
              flexDirection: "column",
              zIndex: 40,
            }}
          >
            {/* Panel header */}
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid var(--hairline)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 20 }}>
                {editId ? "Edit code" : "New promo code"}
              </div>
              <button
                onClick={closeForm}
                style={{ background: "transparent", border: "none", cursor: "pointer", padding: 6 }}
              >
                <Icon name="x" size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="scroll"
              style={{ flex: 1, padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}
            >
              {/* Code */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Code <span style={{ color: "var(--danger)" }}>*</span>
                </label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SUMMER20"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-md)",
                    fontSize: 14,
                    background: "var(--surface)",
                    color: "var(--fg)",
                    fontFamily: "var(--font-mono)",
                    letterSpacing: "0.05em",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Discount type */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Discount type <span style={{ color: "var(--danger)" }}>*</span>
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {(["percent", "flat"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm({ ...form, discountType: t })}
                      style={{
                        padding: "10px",
                        border: `1px solid ${form.discountType === t ? "var(--fg)" : "var(--hairline-2)"}`,
                        borderRadius: "var(--r-md)",
                        background: form.discountType === t ? "var(--bg-2)" : "var(--surface)",
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: form.discountType === t ? 500 : 400,
                      }}
                    >
                      {t === "percent" ? "% Percentage" : "$ Fixed amount"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  {form.discountType === "percent" ? "Discount %" : "Discount amount ($)"}
                  <span style={{ color: "var(--danger)" }}> *</span>
                </label>
                <div style={{ position: "relative" }}>
                  <span
                    style={{
                      position: "absolute",
                      left: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "var(--fg-3)",
                      fontSize: 14,
                      pointerEvents: "none",
                    }}
                  >
                    {form.discountType === "percent" ? "%" : "$"}
                  </span>
                  <input
                    type="number"
                    min="0"
                    max={form.discountType === "percent" ? "100" : undefined}
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder={form.discountType === "percent" ? "20" : "5.00"}
                    style={{
                      width: "100%",
                      padding: "10px 12px 10px 28px",
                      border: "1px solid var(--hairline-2)",
                      borderRadius: "var(--r-md)",
                      fontSize: 14,
                      background: "var(--surface)",
                      color: "var(--fg)",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* Min order */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Minimum order ($) <span style={{ fontWeight: 400, color: "var(--fg-4)" }}>(optional)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.minOrder}
                  onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  placeholder="0.00"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-md)",
                    fontSize: 14,
                    background: "var(--surface)",
                    color: "var(--fg)",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Max uses */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Max uses <span style={{ fontWeight: 400, color: "var(--fg-4)" }}>(leave blank for unlimited)</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                  placeholder="Unlimited"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-md)",
                    fontSize: 14,
                    background: "var(--surface)",
                    color: "var(--fg)",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Expires at */}
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                  Expiry date <span style={{ fontWeight: 400, color: "var(--fg-4)" }}>(optional)</span>
                </label>
                <input
                  type="date"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-md)",
                    fontSize: 14,
                    background: "var(--surface)",
                    color: "var(--fg)",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {formError && (
                <div
                  style={{
                    padding: "10px 14px",
                    background: "oklch(0.55 0.18 25 / 0.08)",
                    border: "1px solid oklch(0.55 0.18 25 / 0.2)",
                    borderRadius: "var(--r-md)",
                    fontSize: 13,
                    color: "var(--danger)",
                  }}
                >
                  {formError}
                </div>
              )}

              <div style={{ display: "flex", gap: 10, marginTop: "auto", paddingTop: 8 }}>
                <button
                  type="button"
                  onClick={closeForm}
                  style={{
                    flex: 1,
                    padding: "11px",
                    border: "1px solid var(--hairline-2)",
                    borderRadius: "var(--r-md)",
                    background: "transparent",
                    fontSize: 14,
                    cursor: "pointer",
                    color: "var(--fg-2)",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  style={{
                    flex: 2,
                    padding: "11px",
                    background: isSaving ? "var(--fg-3)" : "var(--accent)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "var(--r-md)",
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: isSaving ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  {isSaving ? "Saving…" : editId ? "Save changes" : "Create code"}
                </button>
              </div>
            </form>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
        }}
        title="Delete Promo Code"
        description={`Are you sure you want to delete promo code "${deleteTarget?.code}"? This cannot be undone.`}
        confirmText="Delete Code"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
