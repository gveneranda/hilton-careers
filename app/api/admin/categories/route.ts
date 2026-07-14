import { NextResponse } from "next/server";
import { assertAdminSession, isValidCsrf } from "@/lib/admin-auth";
import { createAdminCategory, getAdminCategories } from "@/lib/admin-wordpress";

export async function GET() {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });

  const response = await getAdminCategories();
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ categories: response.data });
}

export async function POST(request: Request) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });
  if (!isValidCsrf(session, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ message: "No tenés permiso para realizar esta acción." }, { status: 403 });
  }

  const body = await request.json().catch(() => null) as { name?: string } | null;
  const response = await createAdminCategory(body?.name || "");
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ category: response.data });
}
