import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminNewsForm } from "@/components/admin/AdminNewsForm";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminCategories, getAdminPost } from "@/lib/admin-wordpress";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Editar noticia"
};

type Props = { params: Promise<{ id: string }> };

export default async function EditarNoticiaPage({ params }: Props) {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const [postResponse, categoriesResponse] = await Promise.all([
    getAdminPost(id),
    getAdminCategories()
  ]);

  if (!postResponse.ok) notFound();

  return (
    <main>
      <AdminNewsForm
        post={postResponse.data}
        categories={categoriesResponse.ok ? categoriesResponse.data : []}
        csrfToken={session.csrfToken}
      />
    </main>
  );
}
