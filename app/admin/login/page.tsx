import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ingresar al panel"
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin/noticias");

  return (
    <main className="min-h-screen pt-32">
      <div className="container">
        <AdminLoginForm />
      </div>
    </main>
  );
}
