import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNewsDashboard } from "@/components/admin/AdminNewsDashboard";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminCategories, getAdminPosts } from "@/lib/admin-wordpress";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Administrar noticias"
};

export default async function AdminNoticiasPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const [postsResponse, categoriesResponse] = await Promise.all([
    getAdminPosts(),
    getAdminCategories()
  ]);

  return (
    <main>
      <AdminNewsDashboard
        initialPosts={postsResponse.ok ? postsResponse.data : []}
        categories={categoriesResponse.ok ? categoriesResponse.data : []}
        csrfToken={session.csrfToken}
      />
      {!postsResponse.ok || !categoriesResponse.ok ? (
        <div className="container -mt-24 pb-16">
          <p className="rounded-[18px] border border-red-200 bg-red-50 px-5 py-4 font-medium text-red-700">
            {postsResponse.ok ? categoriesResponse.error : postsResponse.error}
          </p>
        </div>
      ) : null}
    </main>
  );
}
