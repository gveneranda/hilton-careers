import { NextResponse } from "next/server";
import { createAdminSession, validateAdminCredentials } from "@/lib/admin-auth";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current || current.resetAt < now) {
    loginAttempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }

  current.count += 1;
  return current.count > 8;
}

export async function POST(request: Request) {
  const key = getClientKey(request);
  if (isRateLimited(key)) {
    return NextResponse.json({ message: "Demasiados intentos. Probá nuevamente en unos minutos." }, { status: 429 });
  }

  const body = await request.json().catch(() => null) as { username?: string; password?: string } | null;
  const username = body?.username?.trim() || "";
  const password = body?.password || "";
  const result = validateAdminCredentials(username, password);

  if (!result.ok) {
    const message = result.reason === "missing_config"
      ? "Falta configurar el acceso privado del panel."
      : "Usuario o contraseña incorrectos.";
    return NextResponse.json({ message }, { status: 401 });
  }

  const session = await createAdminSession(username);
  loginAttempts.delete(key);
  return NextResponse.json({ user: session.user, csrfToken: session.csrfToken });
}
