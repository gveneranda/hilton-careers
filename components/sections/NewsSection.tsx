import Link from "next/link";
import { getLatestPosts } from "@/lib/wordpress";
import { NewsCard } from "@/components/news/NewsCard";

export async function NewsSection() {
  const posts = await getLatestPosts(3);

  return (
    <section id="noticias" className="section">
      <div className="container">
        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <h2 className="text-4xl font-semibold text-[var(--color-primary)]">Novedades</h2>
            <p className="mt-4 max-w-2xl leading-7 text-[var(--color-text-muted)]">
              Conocé las novedades, avances del proyecto y toda la información sobre Hilton Garden Inn Salta.
            </p>
          </div>
          <Link href="/noticias" className="focus-ring editorial-button button-light px-6 py-3 font-medium">
            Ver todas
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {posts.map((post) => <NewsCard key={post.id} post={post} />)}
        </div>
      </div>
    </section>
  );
}
