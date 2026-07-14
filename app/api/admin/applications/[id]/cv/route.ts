import { NextResponse } from "next/server";
import { assertAdminSession } from "@/lib/admin-auth";
import { getApplicationCv } from "@/lib/admin-applications";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });

  const { id } = await params;
  const cv = await getApplicationCv(id);
  if (!cv) {
    return NextResponse.json({ message: "CV no encontrado." }, { status: 404 });
  }

  return new NextResponse(cv.file, {
    headers: {
      "Content-Type": cv.cv.type || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${cv.cv.originalName.replaceAll('"', "")}"`,
      "Cache-Control": "private, no-store"
    }
  });
}
