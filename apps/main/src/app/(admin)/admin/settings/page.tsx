"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";
import { QUERY_KEYS } from "@/common/constants/query-keys";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Icon } from "@/components/ui/icon";

const CUISINES = [
  "Mediterranean", "Italian", "Japanese", "Mexican", "American",
  "French", "Indian", "Chinese", "Thai", "Greek", "Middle Eastern", "Other",
];

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  cuisine: string | null;
  priceRange: string | null;
  address: string | null;
  opensAt: string | null;
  closesAt: string | null;
  logoUrl: string | null;
  isActive: boolean;
  brandColor: string | null;
  whatsappPhone: string | null;
}

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [isActive, setIsActive] = useState<boolean | null>(null);
  const [brandColor, setBrandColor] = useState<string>("#c9a96e");
  const [whatsappPhone, setWhatsappPhone] = useState<string>("");

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSaved, setPwSaved] = useState(false);

  const { data: restaurant, isLoading } = useQuery<Restaurant>({
    queryKey: QUERY_KEYS.RESTAURANT.ME,
    queryFn: async () => {
      const { data } = await api.get<{ restaurant: Restaurant }>("/restaurant");
      return data.restaurant;
    },
  });

  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [address, setAddress] = useState("");
  const [opensAt, setOpensAt] = useState("");
  const [closesAt, setClosesAt] = useState("");

  // Set initial state when data loads
  useState(() => {
    if (restaurant) {
      setName(restaurant.name || "");
      setCuisine(restaurant.cuisine || "");
      setPriceRange(restaurant.priceRange || "$$");
      setAddress(restaurant.address || "");
      setOpensAt(restaurant.opensAt || "");
      setClosesAt(restaurant.closesAt || "");
      setLogoUrl(restaurant.logoUrl);
      if (isActive === null) setIsActive(restaurant.isActive ?? true);
      if (restaurant.brandColor) setBrandColor(restaurant.brandColor);
      if (restaurant.whatsappPhone) setWhatsappPhone(restaurant.whatsappPhone);
    }
  });

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) setLogoUrl(data.url);
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  }

  const changePassword = useMutation({
    mutationFn: async () => {
      await api.post("/auth/change-password", { currentPassword, newPassword });
    },
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwError("");
      setPwSaved(true);
      setTimeout(() => setPwSaved(false), 2500);
    },
    onError: (err: { response?: { data?: { error?: string } } }) => {
      setPwError(err?.response?.data?.error || "Failed to change password");
    },
  });

  function handleChangePassword() {
    setPwError("");
    if (newPassword !== confirmPassword) {
      setPwError("Passwords do not match");
      return;
    }
    changePassword.mutate();
  }

  const update = useMutation({
    mutationFn: async () => {
      await api.patch("/restaurant", { name, cuisine, priceRange, address, opensAt, closesAt, logoUrl, brandColor, whatsappPhone: whatsappPhone || null });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RESTAURANT.ME });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const toggleAvailability = useMutation<void, Error, boolean>({
    mutationFn: async (next: boolean) => {
      await api.patch("/restaurant", { isActive: next });
    },
    onSuccess: (_data: void, next: boolean) => {
      setIsActive(next);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RESTAURANT.ME });
    },
    onError: () => {
      // revert optimistic update
      setIsActive((prev: boolean | null) => (prev === null ? null : !prev));
    },
  });

  function handleToggle() {
    const next = !(isActive ?? restaurant?.isActive ?? true);
    setIsActive(next); // optimistic
    toggleAvailability.mutate(next);
  }

  if (isLoading) {
    return (
      <div className="settings-content" style={{ padding: "32px 28px", maxWidth: 600 }}>
        <Skeleton width={120} height={32} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
        <Skeleton width={260} height={14} radius="var(--r-sm)" style={{ marginBottom: 32 }} />

        {/* Section 1: Profile fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Logo row */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Skeleton width={64} height={64} radius="var(--r-md)" style={{ flexShrink: 0 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Skeleton width={110} height={32} radius="var(--r-sm)" />
              <Skeleton width={160} height={11} radius="var(--r-sm)" />
            </div>
          </div>
          {/* Field skeletons */}
          {[
            { label: 80, input: "100%" },
            { label: 60, input: "100%" },
            { label: 55, input: "100%" },
            { label: 50, input: "100%" },
          ].map((f, i) => (
            <div key={i}>
              <Skeleton width={f.label} height={12} radius="var(--r-sm)" style={{ marginBottom: 6 }} />
              <Skeleton width={f.input} height={38} radius="var(--r-md)" />
            </div>
          ))}
          {/* Two-column row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {[0, 1].map((i) => (
              <div key={i}>
                <Skeleton width={60} height={12} radius="var(--r-sm)" style={{ marginBottom: 6 }} />
                <Skeleton width="100%" height={38} radius="var(--r-md)" />
              </div>
            ))}
          </div>
          {/* Brand color row */}
          <div>
            <Skeleton width={140} height={12} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Skeleton width={40} height={40} radius="var(--r-md)" />
              <div style={{ display: "flex", gap: 8 }}>
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} width={28} height={28} radius="var(--r-sm)" />
                ))}
              </div>
            </div>
          </div>
          {/* Save button */}
          <Skeleton width={120} height={38} radius="var(--r-md)" style={{ marginTop: 8 }} />
        </div>

        {/* Section 2: Availability */}
        <div style={{ marginTop: 48, borderTop: "1px solid var(--hairline)", paddingTop: 32 }}>
          <Skeleton width={120} height={22} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
          <Skeleton width="90%" height={13} radius="var(--r-sm)" style={{ marginBottom: 24 }} />
          <div
            style={{
              padding: "16px 18px",
              background: "var(--surface)",
              border: "1px solid var(--hairline)",
              borderRadius: "var(--r-md)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <Skeleton width={130} height={14} radius="var(--r-sm)" />
              <Skeleton width={220} height={12} radius="var(--r-sm)" />
            </div>
            <Skeleton width={44} height={24} radius={999} />
          </div>
        </div>

        {/* Section 3: Password */}
        <div style={{ marginTop: 48, borderTop: "1px solid var(--hairline)", paddingTop: 32 }}>
          <Skeleton width={90} height={22} radius="var(--r-sm)" style={{ marginBottom: 8 }} />
          <Skeleton width={220} height={13} radius="var(--r-sm)" style={{ marginBottom: 24 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[0, 1, 2].map((i) => (
              <div key={i}>
                <Skeleton width={110} height={12} radius="var(--r-sm)" style={{ marginBottom: 6 }} />
                <Skeleton width="100%" height={38} radius="var(--r-md)" />
              </div>
            ))}
            <Skeleton width={150} height={38} radius="var(--r-md)" style={{ marginTop: 4 }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-content" style={{ padding: "32px 28px", maxWidth: 600 }}>
      <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 32, margin: "0 0 8px" }} className="settings-title">Settings</h1>
      <p style={{ color: "var(--fg-3)", fontSize: 14, marginBottom: 32 }}>Restaurant profile and preferences.</p>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Logo upload */}
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Logo</label>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 64, height: 64, borderRadius: "var(--r-md)", background: "var(--bg-3)", border: "1px solid var(--hairline)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {(logoUrl || restaurant?.logoUrl) ? (
                <img src={logoUrl || restaurant?.logoUrl || ""} alt="Logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Icon name="image" size={22} style={{ color: "var(--fg-4)" }} />
              )}
            </div>
            <div>
              <label style={{ cursor: "pointer" }}>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleLogoUpload} disabled={uploadingLogo} />
                <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", border: "1px solid var(--hairline)", borderRadius: "var(--r-sm)", fontSize: 13, background: "var(--surface)", cursor: uploadingLogo ? "default" : "pointer" }}>
                  {uploadingLogo ? "Uploading…" : <><Icon name="upload" size={13} /> Upload logo</>}
                </div>
              </label>
              <div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 5 }}>JPG, PNG, WebP · max 5 MB</div>
            </div>
          </div>
        </div>

        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Restaurant name</label>
          <Input value={name || restaurant?.name || ""} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>URL slug</label>
          <Input value={restaurant?.slug || ""} disabled style={{ fontFamily: "var(--font-mono)", opacity: 0.6 }} />
          <div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 4 }}>quinta.app/menu/{restaurant?.slug}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Cuisine</label>
            <Select value={cuisine || restaurant?.cuisine || ""} onChange={(e) => setCuisine(e.target.value)}>
              <option value="">Select...</option>
              {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Price range</label>
            <Select value={priceRange || restaurant?.priceRange || "$$"} onChange={(e) => setPriceRange(e.target.value)}>
              <option value="$">$ — Budget</option>
              <option value="$$">$$ — Casual</option>
              <option value="$$$">$$$ — Mid</option>
              <option value="$$$$">$$$$ — Fine dining</option>
            </Select>
          </div>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Address</label>
          <Input value={address || restaurant?.address || ""} onChange={(e) => setAddress(e.target.value)} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Opens</label>
            <Input type="time" value={opensAt || restaurant?.opensAt || ""} onChange={(e) => setOpensAt(e.target.value)} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>Closes</label>
            <Input type="time" value={closesAt || restaurant?.closesAt || ""} onChange={(e) => setClosesAt(e.target.value)} />
          </div>
        </div>

        {/* Brand color */}
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
            QR card brand color
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ position: "relative", width: 40, height: 40, borderRadius: "var(--r-md)", overflow: "hidden", border: "1px solid var(--hairline)", flexShrink: 0 }}>
              <input
                type="color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                style={{ position: "absolute", inset: "-4px", width: "calc(100% + 8px)", height: "calc(100% + 8px)", cursor: "pointer", border: "none", padding: 0 }}
              />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["#c9a96e", "#1a1816", "#2d5a3d", "#8b4513", "#1e3a5f", "#6b2d8b", "#c0392b"].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBrandColor(c)}
                  title={c}
                  style={{ width: 28, height: 28, borderRadius: "var(--r-sm)", background: c, border: brandColor === c ? "2px solid var(--fg)" : "1px solid var(--hairline)", cursor: "pointer", flexShrink: 0 }}
                />
              ))}
            </div>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--fg-3)" }}>{brandColor}</span>
          </div>
          <div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 5 }}>Used on printed QR cards and table signage.</div>
        </div>

        {/* WhatsApp phone */}
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
            WhatsApp notification number
          </label>
          <Input
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="14155552671"
            style={{ fontFamily: "var(--font-mono)" }}
          />
          <div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 4 }}>
            International format, digits only — e.g. 14155552671 for +1 (415) 555-2671.
            Connect WhatsApp in the <a href="/admin/whatsapp" style={{ color: "var(--fg-2)", textDecoration: "underline" }}>WhatsApp</a> section.
          </div>
        </div>

        <div style={{ marginTop: 8 }}>
          <Button variant="primary" onClick={() => update.mutate()} disabled={update.isPending}>
            {saved ? "Saved!" : update.isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>

      {/* Availability section */}
      <div style={{ marginTop: 48 }}>
        <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: 32 }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 22, margin: "0 0 6px" }}>Availability</h2>
          <p style={{ color: "var(--fg-3)", fontSize: 13, marginBottom: 24 }}>
            When closed, customers who scan a QR code will see a &ldquo;We&apos;re closed&rdquo; screen and cannot place orders.
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 18px", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: "var(--r-md)" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>
                Restaurant is{" "}
                <span style={{ color: (isActive ?? restaurant?.isActive) ? "var(--ok)" : "var(--fg-3)" }}>
                  {(isActive ?? restaurant?.isActive) ? "Open" : "Closed"}
                </span>
              </div>
              <div style={{ fontSize: 12, color: "var(--fg-3)", marginTop: 3 }}>
                {(isActive ?? restaurant?.isActive)
                  ? "Customers can browse the menu and place orders."
                  : "Menu is hidden. No orders can be placed."}
              </div>
            </div>
            {/* Toggle switch */}
            <button
              role="switch"
              aria-checked={isActive ?? restaurant?.isActive ?? true}
              onClick={handleToggle}
              disabled={toggleAvailability.isPending}
              style={{
                width: 44,
                height: 24,
                borderRadius: 999,
                background: (isActive ?? restaurant?.isActive) ? "var(--ok)" : "var(--fg-4)",
                border: "none",
                cursor: toggleAvailability.isPending ? "default" : "pointer",
                position: "relative",
                transition: "background 0.2s",
                flexShrink: 0,
                opacity: toggleAvailability.isPending ? 0.6 : 1,
              }}
            >
              <span style={{
                position: "absolute",
                top: 3,
                left: (isActive ?? restaurant?.isActive) ? 23 : 3,
                width: 18,
                height: 18,
                borderRadius: 999,
                background: "#fff",
                transition: "left 0.2s",
                boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                display: "block",
              }} />
            </button>
          </div>
        </div>
      </div>

      {/* Password section */}
      <div style={{ marginTop: 48 }}>
        <div style={{ borderTop: "1px solid var(--hairline)", paddingTop: 32 }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 22, margin: "0 0 6px" }}>Password</h2>
          <p style={{ color: "var(--fg-3)", fontSize: 13, marginBottom: 24 }}>Change your account password.</p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                Current password
              </label>
              <PasswordInput
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                New password
              </label>
              <PasswordInput
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters"
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                Confirm new password
              </label>
              <PasswordInput
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                onKeyDown={(e) => e.key === "Enter" && handleChangePassword()}
              />
            </div>

            {pwError && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "var(--danger)",
                  padding: "8px 12px",
                  background: "oklch(0.55 0.18 25 / 0.08)",
                  borderRadius: "var(--r-sm)",
                }}
              >
                <Icon name="x" size={13} />
                {pwError}
              </div>
            )}

            {pwSaved && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  color: "var(--ok)",
                  padding: "8px 12px",
                  background: "oklch(0.55 0.10 150 / 0.08)",
                  borderRadius: "var(--r-sm)",
                }}
              >
                <Icon name="check" size={13} />
                Password updated successfully
              </div>
            )}

            <div>
              <Button
                variant="default"
                onClick={handleChangePassword}
                disabled={changePassword.isPending || !currentPassword || !newPassword || !confirmPassword}
              >
                {changePassword.isPending ? "Updating…" : "Update password"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
