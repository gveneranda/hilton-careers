import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "hgi_admin_session";
const DEFAULT_SESSION_HOURS = 8;

type AdminSession = {
  user: string;
  csrfToken: string;
  expiresAt: number;
};

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function getSessionDurationMs() {
  const hours = Number(process.env.ADMIN_SESSION_HOURS || DEFAULT_SESSION_HOURS);
  return Math.max(1, hours) * 60 * 60 * 1000;
}

function sign(value: string) {
  return crypto.createHmac("sha256", getSessionSecret()).update(value).digest("base64url");
}

function timingSafeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function encodeSession(session: AdminSession) {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function decodeSession(value?: string): AdminSession | null {
  if (!value || !getSessionSecret()) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !timingSafeEqual(signature, sign(payload))) return null;

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    if (!session.user || !session.csrfToken || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return decodeSession(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function createAdminSession(user: string) {
  const cookieStore = await cookies();
  const session: AdminSession = {
    user,
    csrfToken: crypto.randomBytes(32).toString("base64url"),
    expiresAt: Date.now() + getSessionDurationMs()
  };

  cookieStore.set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(session.expiresAt)
  });

  return session;
}

export async function clearAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function assertAdminSession() {
  const session = await getAdminSession();
  if (!session) {
    return null;
  }
  return session;
}

export function validateAdminCredentials(username: string, password: string) {
  const adminUser = process.env.ADMIN_USERNAME;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminUser || !adminPassword || !getSessionSecret()) {
    return { ok: false, reason: "missing_config" as const };
  }

  return {
    ok: timingSafeEqual(username, adminUser) && timingSafeEqual(password, adminPassword),
    reason: "invalid" as const
  };
}

export function isValidCsrf(session: AdminSession, token: string | null) {
  return Boolean(token && timingSafeEqual(token, session.csrfToken));
}
