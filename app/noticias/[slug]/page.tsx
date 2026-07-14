import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLatestPosts, getPostBySlug } from "@/lib/wordpress";
import { formatDate } from "@/lib/utils";
import { NewsCard } from "@/components/news/NewsCard";
import { NewsShareActions } from "@/components/news/NewsShareActions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image]
    }
  };
}

export default async function NoticiaPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  const related = (await getLatestPosts(3)).filter((item) => item.slug !== post.slug).slice(0, 2);
  const fallbackUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/noticias/${post.slug}`;

  return (
    <main className="pt-24">
      <article>
        <section className="section">
          <div className="container">
            <Link href="/noticias" className="focus-ring mb-8 inline-flex items-center gap-2 rounded-full font-medium text-[var(--color-primary)]"><ArrowLeft size={18} /> Volver</Link>
            <div className="max-w-4xl">
              <p className="mb-4 text-sm font-medium uppercase text-[var(--color-text-muted)]">{post.category} · {formatDate(post.date)}</p>
              <h1 className="text-4xl font-semibold leading-tight text-[var(--color-primary)] md:text-6xl">{post.title}</h1>
              <p className="mt-5 text-lg leading-8 text-[var(--color-text-muted)]">{post.excerpt}</p>
            </div>
          </div>
        </section>
        <div className="container -mt-10">
          <div className="relative aspect-[16/8] overflow-hidden rounded-[40px] shadow-[var(--shadow-card)]">
            <Image src={post.image} alt={post.title} fill sizes="100vw" className="object-cover" priority />
          </div>
        </div>
        <section className="section">
          <div className="container grid gap-10 lg:grid-cols-[minmax(0,760px)_1fr]">
            <div className="prose-hgi editorial-card p-6 md:p-9" dangerouslySetInnerHTML={{ __html: post.content }} />
            <aside>
              <NewsShareActions title={post.title} fallbackUrl={fallbackUrl} />
            </aside>
          </div>
        </section>
      </article>
      {related.length ? (
        <section className="section">
          <div className="container">
            <h2 className="mb-8 text-3xl font-semibold text-[var(--color-primary)]">Noticias relacionadas</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {related.map((item) => <NewsCard key={item.id} post={item} />)}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
