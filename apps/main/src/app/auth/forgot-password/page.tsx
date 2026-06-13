"use client";

import { useState } from "react";
import api from "@/lib/axios";
import { ROUTES } from "@/common/constants/routes";
import { Wordmark } from "@/components/ui/wordmark";
import { Icon } from "@/components/ui/icon";
import { useTheme } from "@/hooks/use-theme";

export default function ForgotPasswordPage() {
  const { resolved, toggle } = useTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: "flex", height: "100dvh", background: "var(--bg)" }}>
      {/* Left dark rail */}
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

        <div style={{ margin: "auto 0" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: "rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 20,
            }}
          >
            <Icon name="settings" size={22} style={{ color: "oklch(0.65 0.16 32)" }} />
          </div>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 32,
              lineHeight: 1.1,
              margin: "0 0 12px",
              letterSpacing: "-0.02em",
            }}
          >
            Account recovery
          </h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6, margin: 0 }}>
            Enter your email address and we&apos;ll send you a secure link to reset your password.
          </p>
        </div>

        <div
          style={{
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
          {sent ? (
            /* ── Sent confirmation ── */
            <div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: "var(--accent-soft)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 20,
                }}
              >
                <Icon name="check-circle" size={22} style={{ color: "var(--accent)" }} />
              </div>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--fg-3)",
                  letterSpacing: "0.12em",
                  marginBottom: 10,
                }}
              >
                CHECK YOUR INBOX
              </div>
              <h1
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 36,
                  margin: "0 0 8px",
                  lineHeight: 1.05,
                  letterSpacing: "-0.02em",
                }}
              >
                Email sent.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.6 }}>
                If <strong style={{ color: "var(--fg-2)" }}>{email}</strong> is associated with an account, you&apos;ll receive a reset link shortly. Check your spam folder if it doesn&apos;t arrive.
              </p>
              <a
                href={ROUTES.AUTH.LOGIN}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 14,
                  color: "var(--fg-2)",
                  textDecoration: "none",
                }}
              >
                <Icon name="arrow-left" size={15} />
                Back to sign in
              </a>
            </div>
          ) : (
            /* ── Email form ── */
            <>
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: 11,
                  color: "var(--fg-3)",
                  letterSpacing: "0.12em",
                  marginBottom: 10,
                }}
              >
                FORGOT PASSWORD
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
                Reset it.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                We&apos;ll email you a secure link to set a new password.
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
                    autoFocus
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
                      boxSizing: "border-box",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "var(--fg)")}
                    onBlur={(e) => (e.target.style.borderColor = "var(--hairline-2)")}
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
                  {loading ? "Sending…" : (
                    <>
                      Send reset link <Icon name="arrow-right" size={15} />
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
                REMEMBERED IT?{" "}
                <a href={ROUTES.AUTH.LOGIN} style={{ color: "var(--accent)", textDecoration: "none" }}>
                  SIGN IN →
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
