import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export type UserRole = "owner" | "admin" | "staff";

export interface SessionUser {
  id: string;
  email: string;
  role: UserRole;
  restaurantId: string;
}

export interface SessionData {
  user?: SessionUser;
}

export const sessionOptions: SessionOptions = {
  cookieName: "app-session",
  // || handles both undefined and empty string — instrumentation.ts warns about the missing var
  password: process.env.SESSION_SECRET || "dev_fallback_secret_not_for_production_32ch",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}

export async function requireSession(role?: UserRole): Promise<SessionData & { user: SessionUser }> {
  const session = await getSession();

  if (!session.user) {
    throw NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (role && session.user.role !== role) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return session as SessionData & { user: SessionUser };
}
