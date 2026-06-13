"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/axios";
import { ROUTES } from "@/common/constants/routes";
import { Wordmark } from "@/components/ui/wordmark";
import { Icon } from "@/components/ui/icon";
import { PasswordInput } from "@/components/ui/password-input";
import { useTheme } from "@/hooks/use-theme";

interface Props {
  tokenHash: string;
  isValid: boolean;
}

export function ResetPasswordForm({ tokenHash, isValid }: Props) {
  const router = useRouter();
  const { resolved, toggle } = useTheme();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/reset-password", { accessToken: tokenHash, newPassword: password });
      setSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Something went wrong. Please request a new reset link.";
      setError(msg);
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
            <Icon name="user" size={22} style={{ color: "oklch(0.65 0.16 32)" }} />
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
            New password
          </h2>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", lineHeight: 1.6, margin: 0 }}>
            Choose a strong password of at least 8 characters. You&apos;ll use it to sign in from now on.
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

      {/* Right content */}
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
          {!isValid && (
            <div>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: "oklch(0.55 0.18 25 / .08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 20,
                }}
              >
                <Icon name="x" size={22} style={{ color: "var(--danger)" }} />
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
                INVALID LINK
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
                Link expired.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.6 }}>
                This reset link is invalid or has expired. Reset links are valid for 1 hour.
              </p>
              <a
                href={ROUTES.AUTH.FORGOT_PASSWORD}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "11px 20px",
                  fontSize: 14,
                  fontWeight: 500,
                  borderRadius: "var(--r-md)",
                  background: "var(--accent)",
                  color: "#fff",
                  textDecoration: "none",
                }}
              >
                Request a new link <Icon name="arrow-right" size={15} />
              </a>
            </div>
          )}

          {isValid && !success && (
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
                RESET PASSWORD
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
                New password.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 32px", lineHeight: 1.5 }}>
                Choose a strong password to secure your account.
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
                    New password
                  </label>
                  <PasswordInput
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    required
                    autoComplete="new-password"
                    autoFocus
                  />
                </div>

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
                    Confirm password
                  </label>
                  <PasswordInput
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat your password"
                    required
                    autoComplete="new-password"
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
                  {loading ? "Saving…" : (
                    <>
                      Set new password <Icon name="arrow-right" size={15} />
                    </>
                  )}
                </button>
              </form>
            </>
          )}

          {success && (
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
                ALL DONE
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
                Password updated.
              </h1>
              <p style={{ color: "var(--fg-3)", fontSize: 14, margin: "0 0 28px", lineHeight: 1.5 }}>
                Your password has been reset. You can now sign in with your new password.
              </p>
              <button
                onClick={() => router.push(ROUTES.AUTH.LOGIN)}
                style={{
                  width: "100%",
                  padding: "11px 20px",
                  fontSize: 14,
                  fontWeight: 500,
                  borderRadius: "var(--r-md)",
                  background: "var(--accent)",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                Sign in <Icon name="arrow-right" size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
