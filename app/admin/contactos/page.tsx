import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminContactsDashboard } from "@/components/admin/AdminContactsDashboard";
import { getAdminSession } from "@/lib/admin-auth";
import { getContacts } from "@/lib/admin-applications";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Base de contactos"
};

export default async function AdminContactosPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const contacts = await getContacts();

  return (
    <main>
      <AdminContactsDashboard contacts={contacts} />
    </main>
  );
}
