import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/wordpress";
import { NewsCard } from "@/components/news/NewsCard";
import { EmptyState } from "@/components/news/NewsStates";

export const metadata: Metadata = {
  title: "Noticias y novedades",
  description: "Avances del proyecto, novedades del hotel y busquedas laborales disponibles."
};

export default async function NoticiasPage() {
  const posts = await getAllPosts();

  return (
    <main className="pt-24">
      <section className="section">
        <div className="container">
          <p className="mb-4 text-sm font-medium uppercase text-[var(--color-text-muted)]">Noticias</p>
          <h1 className="text-5xl font-semibold text-[var(--color-primary)]">Noticias y novedades</h1>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {posts.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => <NewsCard key={post.id} post={post} />)}
            </div>
          ) : <EmptyState />}
          <div className="mt-10 flex justify-center gap-3">
            <Link href="/noticias?page=1" className="focus-ring rounded-full bg-white px-5 py-3 font-medium text-[var(--color-primary)] shadow-[var(--shadow-button)]">1</Link>
            <Link href="/noticias?page=2" className="focus-ring rounded-full bg-white px-5 py-3 font-medium text-[var(--color-primary)] shadow-[var(--shadow-button)]">2</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
