import { NextResponse } from "next/server";
import { assertAdminSession, isValidCsrf } from "@/lib/admin-auth";
import { uploadAdminMedia } from "@/lib/admin-wordpress";

export async function POST(request: Request) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });
  if (!isValidCsrf(session, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ message: "No tenés permiso para realizar esta acción." }, { status: 403 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ message: "No se pudo subir la imagen." }, { status: 400 });
  }

  const response = await uploadAdminMedia(file);
  if (!response.ok) return NextResponse.json({ message: response.error }, { status: response.status });
  return NextResponse.json({ media: response.data });
}
