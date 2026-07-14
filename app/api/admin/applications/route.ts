import { NextResponse } from "next/server";
import { assertAdminSession } from "@/lib/admin-auth";
import { getApplications } from "@/lib/admin-applications";

export async function GET() {
  const session = await assertAdminSession();
  if (!session) return NextResponse.json({ message: "La sesión expiró." }, { status: 401 });

  const applications = await getApplications();
  return NextResponse.json({ applications });
}
