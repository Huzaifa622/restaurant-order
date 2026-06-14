"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { ROUTES } from "@/common/constants/routes";
import { Wordmark } from "@/components/ui/wordmark";
import { Icon } from "@/components/ui/icon";
import { useTheme } from "@/hooks/use-theme";
import { PasswordInput } from "@/components/ui/password-input";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const router = useRouter();
  const { resolved, toggle } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true); // start as true while we check auth

  useEffect(() => {
    async function checkAuth() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (session?.user) {
          // Verify iron-session is still active
          try {
            await api.get("/auth/me");
            
            // If active, fetch their role
            const { data: profileData } = await supabase
              .from("profiles")
              .select("role")
              .eq("id", session.user.id)
              .single();

            const profile = profileData as { role?: string } | null;

            if (profile?.role === "staff") {
              router.replace(ROUTES.STAFF.ORDERS);
              return;
            } else {
              router.replace(ROUTES.ADMIN.ORDERS);
              return;
            }
          } catch (meErr) {
            // iron-session missing/expired. Clear supabase session.
            await supabase.auth.signOut();
          }
        }
      } catch (err) {
        // ignore and let them log in
      }
      setLoading(false);
    }
    checkAuth();
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post<{ role: string; needsOnboarding?: boolean }>("/auth/sign-in", { email, password });
      if (data.needsOnboarding) {
        router.push(ROUTES.AUTH.ONBOARDING);
      } else if (data.role === "staff") {
        router.push(ROUTES.STAFF.ORDERS);
      } else {
        router.push(ROUTES.ADMIN.ORDERS);
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Invalid email or password.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", height: "100dvh", background: "var(--bg)" }}>
      {/* Left dark rail — always dark regardless of theme */}
      <div
        className="hide-mobile"
        style={{
          width: 380,
          flex: "0 0 380px",
          background: "#1a1816",
          color: "#f0ece3",
          padding: "40px 36px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Wordmark size={22} color="#f0ece3" />

        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 38,
            lineHeight: 1.05,
            margin: "auto 0",
            letterSpacing: "-0.02em",
          }}
        >
          Your restaurant,<br />
          <em style={{ color: "oklch(0.65 0.16 32)", fontStyle: "italic" }}>
            at their fingertips.
          </em>
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { icon: "qr" as const, text: "QR codes for every table — printed in seconds" },
            { icon: "utensils" as const, text: "Live menu management with variants & extras" },
            { icon: "kitchen" as const, text: "Kitchen dashboard with real-time order flow" },
            { icon: "chart" as const, text: "Analytics that help you sell smarter" },
          ].map((f) => (
            <div
              key={f.text}
              style={{ display: "flex", alignItems: "flex-start", gap: 12 }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "var(--r-sm)",
                  background: "rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                <Icon name={f.icon} size={14} style={{ color: "var(--accent)" }} />
              </div>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.7)", lineHeight: 1.5 }}>
                {f.text}
              </span>
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 32,
            paddingTop: 24,
            borderTop: "1px solid rgba(255,255,255,0.08)",
            fontSize: 11,
            color: "rgba(255,255,255,0.35)",
            fontFamily: "var(--font-mono)",
          }}
        >
          QUINTA · RESTAURANT QR ORDERING
        </div>
      </div>

      {/* Right form */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          position: "relative",
        }}
      >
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
          }}
        >
          <Icon name={resolved === "dark" ? "sun" : "moon"} size={15} />
        </button>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              color: "var(--fg-3)",
              letterSpacing: "0.12em",
              marginBottom: 10,
            }}
          >
            WELCOME BACK
          </div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 40,
              margin: "0 0 8px",
              lineHeight: 1.05,
              letterSpacing: "-0.02em",
            }}
          >
            Sign in.
          </h1>
          <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
            Access your restaurant dashboard.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "var(--fg-2)",
                  marginBottom: 6,
                }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@restaurant.com"
                required
                autoComplete="email"
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  fontSize: 14,
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--hairline-2)",
                  background: "var(--surface)",
                  color: "var(--fg)",
                  outline: "none",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--fg)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--hairline-2)")}
              />
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 500, color: "var(--fg-2)" }}>
                  Password
                </label>
                <a
                  href={ROUTES.AUTH.FORGOT_PASSWORD}
                  style={{ fontSize: 11, color: "var(--accent)", textDecoration: "none", fontFamily: "var(--font-mono)" }}
                >
                  FORGOT?
                </a>
              </div>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div
                style={{
                  padding: "10px 14px",
                  background: "oklch(0.55 0.18 25 / .08)",
                  color: "var(--danger)",
                  borderRadius: "var(--r-md)",
                  fontSize: 13,
                  border: "1px solid oklch(0.55 0.18 25 / .2)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "11px 20px",
                fontSize: 14,
                fontWeight: 500,
                borderRadius: "var(--r-md)",
                background: loading ? "var(--fg-3)" : "var(--accent)",
                color: "#fff",
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "background 0.15s",
                marginTop: 4,
              }}
            >
              {loading ? "Signing in…" : (
                <>
                  Sign in <Icon name="arrow-right" size={15} />
                </>
              )}
            </button>
          </form>

          <p
            style={{
              marginTop: 28,
              fontSize: 12,
              color: "var(--fg-4)",
              textAlign: "center",
              fontFamily: "var(--font-mono)",
            }}
          >
            DON&apos;T HAVE AN ACCOUNT?{" "}
            <a
              href={ROUTES.AUTH.ONBOARDING}
              style={{ color: "var(--accent)", textDecoration: "none" }}
            >
              GET STARTED →
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
