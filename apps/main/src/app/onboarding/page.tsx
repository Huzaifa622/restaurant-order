"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { ROUTES } from "@/common/constants/routes";
import { Wordmark } from "@/components/ui/wordmark";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTheme } from "@/hooks/use-theme";

const STEPS = [
  { n: 1, label: "Account" },
  { n: 2, label: "Restaurant" },
  { n: 3, label: "Menu" },
  { n: 4, label: "Live" },
];

const CUISINES = [
  "Mediterranean", "Italian", "Japanese", "Mexican", "American",
  "French", "Indian", "Chinese", "Thai", "Greek", "Middle Eastern", "Other",
];

const PRICE_RANGES = [
  { value: "$", label: "$ — Budget" },
  { value: "$$", label: "$$ — Casual" },
  { value: "$$$", label: "$$$ — Mid" },
  { value: "$$$$", label: "$$$$ — Fine dining" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { resolved, toggle } = useTheme();
  const [step, setStep] = useState(1);
  const [isAddingRestaurant, setIsAddingRestaurant] = useState(false);

  // If already logged in, skip account creation and go straight to restaurant step
  useEffect(() => {
    api.get("/auth/me").then(({ data }) => {
      if (data?.user?.id) {
        setIsAddingRestaurant(true);
        setStep(2);
      }
    }).catch(() => {/* not logged in — start from step 1 */});
  }, []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Account
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Step 2: Restaurant
  const [restaurantName, setRestaurantName] = useState("");
  const [cuisine, setCuisine] = useState(CUISINES[0]);
  const [priceRange, setPriceRange] = useState("$$");
  const [address, setAddress] = useState("");
  const [opensAt, setOpensAt] = useState("17:00");
  const [closesAt, setClosesAt] = useState("23:00");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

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

  async function handleStep1() {
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/sign-up", { email, password, fullName });
      setStep(2);
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStep2() {
    setError("");
    setLoading(true);
    try {
      await api.post("/restaurant", {
        name: restaurantName,
        cuisine,
        priceRange,
        address,
        opensAt,
        closesAt,
        logoUrl,
      });
      setStep(3);
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to save restaurant.");
    } finally {
      setLoading(false);
    }
  }

  function handleStep3() {
    setStep(4);
  }

  function handleFinish() {
    router.push(ROUTES.ADMIN.ORDERS);
  }

  return (
    <div className="onboarding-layout" style={{ display: "flex", height: "100dvh", background: "var(--bg)" }}>
      {/* Left rail — always dark regardless of theme */}
      <div
        className="onboarding-rail"
        style={{
          width: 340,
          flex: "0 0 340px",
          background: "#1a1816",
          color: "#f0ece3",
          padding: "36px 32px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Wordmark size={22} color="#f0ece3" />

        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 34,
            lineHeight: 1.05,
            margin: "60px 0 16px",
            letterSpacing: "-0.02em",
          }}
        >
          A digital menu,<br />
          <em style={{ color: "oklch(0.65 0.16 32)", fontStyle: "italic" }}>
            up in ten minutes.
          </em>
        </h2>

        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, lineHeight: 1.55, marginBottom: 28 }}>
          Add your menu, print your QRs, start taking orders. We handle the rest.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 24 }}>
          {STEPS.map((s) => {
            const done = s.n < step || (isAddingRestaurant && s.n === 1);
            const active = s.n === step && !(isAddingRestaurant && s.n === 1);
            return (
              <div
                key={s.n}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 0",
                  opacity: done || active ? 1 : 0.45,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 999,
                    border: `1.5px solid ${active || done ? "var(--accent)" : "rgba(255,255,255,0.3)"}`,
                    background: done ? "var(--accent)" : "transparent",
                    color: done ? "#fff" : "#f0ece3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    fontFamily: "var(--font-mono)",
                    flexShrink: 0,
                  }}
                >
                  {done ? <Icon name="check" size={12} stroke={3} /> : s.n}
                </div>
                <span style={{ fontSize: 14, fontWeight: active ? 500 : 400 }}>{s.label}</span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: "auto",
            fontSize: 11,
            color: "rgba(255,255,255,0.4)",
            fontFamily: "var(--font-mono)",
          }}
        >
          STEP {step} OF 4 · NO CARD REQUIRED
        </div>
      </div>

      {/* Right form */}
      <div className="onboarding-form" style={{ flex: 1, padding: "64px 56px", overflow: "auto", display: "flex", alignItems: "flex-start", justifyContent: "center", position: "relative" }}>
        <button
          onClick={toggle}
          aria-label="Toggle theme"
          style={{
            position: "absolute",
            top: 20,
            right: 20,
            width: 36,
            height: 36,
            borderRadius: "var(--r-md)",
            border: "1px solid var(--hairline-2)",
            background: "var(--surface)",
            color: "var(--fg-3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Icon name={resolved === "dark" ? "sun" : "moon"} size={15} />
        </button>
        <div style={{ width: "100%", maxWidth: 480 }}>
          {step === 1 && (
            <>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                STEP 1 · ACCOUNT
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 38, margin: "10px 0 8px", lineHeight: 1.05 }}>
                Create your account.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                Your owner account — you can invite staff later.
              </p>

              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Full name
                  </label>
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Sofia Monteiro" />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Email
                  </label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@restaurant.com" />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Password
                  </label>
                  <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
                {error && (
                  <div style={{ padding: "10px 14px", background: "oklch(0.55 0.18 25 / .08)", color: "var(--danger)", borderRadius: "var(--r-md)", fontSize: 13, border: "1px solid oklch(0.55 0.18 25 / .2)" }}>
                    {error}
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                  <Button variant="accent" size="lg" onClick={handleStep1} disabled={loading || !email || !password || !fullName} style={{ minWidth: 160 }}>
                    {loading ? <><Spinner size={15} /> Creating account…</> : <>Continue <Icon name="arrow-right" size={15} /></>}
                  </Button>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                STEP 2 · RESTAURANT
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 38, margin: "10px 0 8px", lineHeight: 1.05 }}>
                Tell us about the place.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                This is how customers will see your menu when they scan.
              </p>

              <div style={{ display: "grid", gap: 16 }}>
                {/* Logo upload */}
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Logo <span style={{ color: "var(--fg-4)", fontWeight: 400 }}>(optional)</span>
                  </label>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 56, height: 56, borderRadius: "var(--r-md)", background: "var(--bg-3)", border: "1px solid var(--hairline)", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {logoUrl ? (
                        <img src={logoUrl} alt="Logo preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <Icon name="image" size={20} style={{ color: "var(--fg-4)" }} />
                      )}
                    </div>
                    <label style={{ cursor: "pointer" }}>
                      <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleLogoUpload} disabled={uploadingLogo} />
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", border: "1px solid var(--hairline-2)", borderRadius: "var(--r-sm)", fontSize: 13, background: "var(--surface)", cursor: uploadingLogo ? "default" : "pointer" }}>
                        {uploadingLogo ? <Spinner /> : <><Icon name="upload" size={13} /> {logoUrl ? "Change logo" : "Upload logo"}</>}
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Restaurant name
                  </label>
                  <Input value={restaurantName} onChange={(e) => setRestaurantName(e.target.value)} placeholder="Quinta" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Cuisine
                    </label>
                    <Select value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
                      {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </Select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Price range
                    </label>
                    <Select value={priceRange} onChange={(e) => setPriceRange(e.target.value)}>
                      {PRICE_RANGES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </Select>
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                    Address
                  </label>
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="84 Bowery, New York, NY 10013" />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Opens
                    </label>
                    <Input type="time" value={opensAt} onChange={(e) => setOpensAt(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "var(--fg-2)", marginBottom: 6 }}>
                      Closes
                    </label>
                    <Input type="time" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div style={{ padding: "10px 14px", background: "oklch(0.55 0.18 25 / .08)", color: "var(--danger)", borderRadius: "var(--r-md)", fontSize: 13, border: "1px solid oklch(0.55 0.18 25 / .2)" }}>
                    {error}
                  </div>
                )}

                <div style={{ display: "flex", justifyContent: isAddingRestaurant ? "flex-end" : "space-between", marginTop: 8 }}>
                  {!isAddingRestaurant && (
                    <Button variant="ghost" onClick={() => setStep(1)}>
                      ← Back
                    </Button>
                  )}
                  <Button variant="accent" size="lg" onClick={handleStep2} disabled={loading || !restaurantName} style={{ minWidth: 160 }}>
                    {loading ? <><Spinner size={15} /> Saving…</> : <>Continue <Icon name="arrow-right" size={15} /></>}
                  </Button>
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                STEP 3 · MENU
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 38, margin: "10px 0 8px", lineHeight: 1.05 }}>
                Add your first items.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                You can always edit and add more from the menu dashboard.
              </p>

              <div
                style={{
                  padding: 20,
                  border: "1px dashed var(--hairline-2)",
                  borderRadius: "var(--r-md)",
                  background: "var(--surface)",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "var(--r-sm)",
                    background: "var(--accent-soft)",
                    color: "var(--accent)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon name="flame" size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Skip for now — add items from the dashboard</div>
                  <div style={{ fontSize: 13, color: "var(--fg-3)", marginTop: 4, lineHeight: 1.45 }}>
                    You can build your full menu, add variants, extras, and photos after you&apos;re set up.
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Button variant="ghost" onClick={() => setStep(2)}>
                  ← Back
                </Button>
                <Button variant="accent" size="lg" onClick={handleStep3}>
                  Continue <Icon name="arrow-right" size={15} />
                </Button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.12em" }}>
                STEP 4 · LIVE
              </div>
              <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 38, margin: "10px 0 8px", lineHeight: 1.05 }}>
                You&apos;re ready to go<span style={{ color: "var(--accent)" }}>.</span>
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                Head to your dashboard and start configuring your tables and menu.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 32 }}>
                {[
                  { icon: "utensils" as const, label: "Add menu items & categories" },
                  { icon: "table" as const, label: "Set up your tables and print QR codes" },
                  { icon: "kitchen" as const, label: "Watch orders come in live" },
                ].map((item) => (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "14px 16px",
                      background: "var(--surface)",
                      border: "1px solid var(--hairline)",
                      borderRadius: "var(--r-md)",
                    }}
                  >
                    <Icon name={item.icon} size={18} style={{ color: "var(--accent)" }} />
                    <span style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</span>
                  </div>
                ))}
              </div>

              <Button variant="accent" size="lg" onClick={handleFinish} style={{ width: "100%", justifyContent: "center" }}>
                Go to dashboard <Icon name="arrow-right" size={16} />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
