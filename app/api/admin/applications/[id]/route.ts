import { NextResponse } from "next/server";
import { z } from "zod";
import { assertAdminSession, isValidCsrf } from "@/lib/admin-auth";
import { updateApplication } from "@/lib/admin-applications";

const schema = z.object({
  status: z.enum(["new", "reviewing", "shortlisted", "rejected", "hired"]).optional(),
  notes: z.string().max(2000).optional()
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });
  if (!isValidCsrf(session, request.headers.get("x-csrf-token"))) {
    return NextResponse.json({ message: "No tenés permiso para realizar esta acción." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const data = schema.safeParse(body);
  if (!data.success) {
    return NextResponse.json({ message: "Revisá los datos antes de guardar." }, { status: 422 });
  }

  const { id } = await params;
  const application = await updateApplication(id, data.data);
  if (!application) {
    return NextResponse.json({ message: "Postulación no encontrada." }, { status: 404 });
  }

  return NextResponse.json({ application });
}
