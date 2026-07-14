import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminNewsletterDashboard } from "@/components/admin/AdminNewsletterDashboard";
import { getAdminSession } from "@/lib/admin-auth";
import { getNewsletterSubscribers } from "@/lib/newsletter-subscribers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Newsletter"
};

export default async function AdminNewsletterPage() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");

  const subscribers = await getNewsletterSubscribers();

  return (
    <main>
      <AdminNewsletterDashboard subscribers={subscribers} />
    </main>
  );
}
