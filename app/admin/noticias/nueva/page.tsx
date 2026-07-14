import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNewsForm } from "@/components/admin/AdminNewsForm";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminCategories } from "@/lib/admin-wordpress";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nueva noticia"
};

export default async function NuevaNoticiaPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const categoriesResponse = await getAdminCategories();

  return (
    <main>
      <AdminNewsForm
        categories={categoriesResponse.ok ? categoriesResponse.data : []}
        csrfToken={session.csrfToken}
      />
    </main>
  );
}
