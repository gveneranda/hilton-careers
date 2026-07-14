import { NextResponse } from "next/server";
import { assertAdminSession, isValidCsrf } from "@/lib/admin-auth";
import { deleteAdminPost, getAdminPost, saveAdminPost } from "@/lib/admin-wordpress";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });

  const { id } = await params;
  const response = await getAdminPost(id);
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ post: response.data });
}

export async function PUT(request: Request, { params }: Params) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });
  if (!isValidCsrf(session, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ message: "No tenés permiso para realizar esta acción." }, { status: 403 });
  }

  const { id } = await params;
  const payload = await request.json().catch(() => null);
  const response = await saveAdminPost(payload, id);
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ post: response.data });
}

export async function DELETE(request: Request, { params }: Params) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });
  if (!isValidCsrf(session, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ message: "No tenés permiso para realizar esta acción." }, { status: 403 });
  }

  const { id } = await params;
  const response = await deleteAdminPost(id);
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ ok: true });
}
