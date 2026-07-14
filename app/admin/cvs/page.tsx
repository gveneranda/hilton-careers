import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminApplicationsDashboard } from "@/components/admin/AdminApplicationsDashboard";
import { getAdminSession } from "@/lib/admin-auth";
import { getApplications } from "@/lib/admin-applications";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CVs recibidos"
};

export default async function AdminCvsPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const applications = await getApplications();

  return (
    <main>
      <AdminApplicationsDashboard initialApplications={applications} csrfToken={session.csrfToken} />
    </main>
  );
}
