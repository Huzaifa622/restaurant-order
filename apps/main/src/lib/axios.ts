"use client";

import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

// Guard against multiple simultaneous auth-check calls
let authVerifyPending = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status as number | undefined;
    const requestUrl = error.config?.url as string | undefined;

    if (
      status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/auth") &&
      !window.location.pathname.startsWith("/onboarding")
    ) {
      // The /auth/me endpoint itself returned 401 — session is definitively gone
      if (requestUrl === "/auth/me") {
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }

      // For any other endpoint, verify the session before redirecting.
      // This prevents false-positive logouts caused by unrelated API bugs
      // (e.g. DB errors or external services returning non-auth errors that
      // previously fell through to the generic 401 catch block).
      if (!authVerifyPending) {
        authVerifyPending = true;
        try {
          const res = await fetch("/api/auth/me", { credentials: "include" });
          if (res.status === 401) {
            window.location.href = "/auth/login";
          }
          // If /auth/me returns 200, session is fine — don't redirect
        } catch {
          // Network error — don't redirect; let the user stay on the page
        } finally {
          authVerifyPending = false;
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
