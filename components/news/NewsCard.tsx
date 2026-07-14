import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { NewsPost } from "@/data/mock-news";
import { formatDate } from "@/lib/utils";

export function NewsCard({ post }: { post: NewsPost }) {
  return (
    <article className="editorial-card overflow-hidden p-3 transition hover:-translate-y-1.5">
      <Link href={`/noticias/${post.slug}`} className="focus-ring relative block aspect-[16/10] overflow-hidden rounded-[32px]">
        <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </Link>
      <div className="p-5">
        <div className="mb-3 flex flex-wrap gap-2 text-xs font-medium uppercase text-[var(--color-text-muted)]">
          <span>{post.category}</span>
          <span>·</span>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </div>
        <h3 className="text-xl font-semibold leading-snug text-[var(--color-primary)]">
          <Link href={`/noticias/${post.slug}`} className="focus-ring rounded-full">{post.title}</Link>
        </h3>
        <p className="mt-3 line-clamp-3 leading-7 text-[var(--color-text-muted)]">{post.excerpt}</p>
        <Link href={`/noticias/${post.slug}`} className="focus-ring mt-5 inline-flex items-center gap-2 rounded-full font-medium text-[var(--color-primary)]">
          Leer noticia <ArrowRight size={18} />
        </Link>
      </div>
    </article>
  );
}
