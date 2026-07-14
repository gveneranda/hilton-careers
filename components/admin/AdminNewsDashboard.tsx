"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Edit3, Eye, Search, Send, Trash2 } from "lucide-react";
import { AdminPanelHeader } from "@/components/admin/AdminPanelHeader";
import type { AdminCategory, AdminNewsItem, AdminNewsStatus } from "@/lib/admin-wordpress";
import { formatDate } from "@/lib/utils";

const statusLabels: Record<AdminNewsStatus, string> = {
  draft: "Borrador",
  publish: "Publicada",
  future: "Programada"
};

type Props = {
  initialPosts: AdminNewsItem[];
  categories: AdminCategory[];
  csrfToken: string;
};

export function AdminNewsDashboard({ initialPosts, categories, csrfToken }: Props) {
  const [posts, setPosts] = useState(initialPosts);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesQuery = post.title.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = status === "all" || post.status === status;
      const matchesCategory = category === "all" || String(post.categoryId) === category;
      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [posts, query, status, category]);

  async function updateStatus(post: AdminNewsItem, nextStatus: AdminNewsStatus) {
    setBusyId(post.id);
    setMessage("");
    const response = await fetch(`/api/admin/news/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify({
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        categoryId: post.categoryId,
        featuredMedia: post.featuredMedia,
        status: nextStatus,
        date: post.date
      })
    });
    const body = await response.json().catch(() => null) as { post?: AdminNewsItem; message?: string } | null;
    setBusyId(null);
    if (!response.ok || !body?.post) {
      setMessage(body?.message || "No se pudo guardar la noticia.");
      return;
    }
    setPosts((items) => items.map((item) => item.id === post.id ? body.post! : item));
    setMessage(nextStatus === "publish" ? "Noticia publicada correctamente" : "Noticia guardada correctamente");
  }

  async function removePost(post: AdminNewsItem) {
    const confirmed = window.confirm(`¿Eliminar "${post.title}"? Esta acción no se puede deshacer.`);
    if (!confirmed) return;
    setBusyId(post.id);
    setMessage("");
    const response = await fetch(`/api/admin/news/${post.id}`, {
      method: "DELETE",
      headers: { "x-csrf-token": csrfToken }
    });
    const body = await response.json().catch(() => null) as { message?: string } | null;
    setBusyId(null);
    if (!response.ok) {
      setMessage(body?.message || "No se pudo eliminar la noticia.");
      return;
    }
    setPosts((items) => items.filter((item) => item.id !== post.id));
    setMessage("Noticia eliminada correctamente");
  }

  return (
    <div className="container py-32">
      <AdminPanelHeader title="Noticias" />

      <div className="editorial-card mt-10 grid gap-4 p-4 md:grid-cols-[1fr_220px_220px]">
        <label className="relative block">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
          <input
            className="focus-ring h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white pl-11 pr-4 outline-none"
            placeholder="Buscar noticia"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">Todos los estados</option>
          <option value="draft">Borrador</option>
          <option value="publish">Publicada</option>
          <option value="future">Programada</option>
        </select>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">Todas las categorías</option>
          {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>

      {message ? <p className="mt-5 rounded-[18px] bg-white px-5 py-3 font-medium text-[var(--color-primary)] shadow-[var(--shadow-card)]">{message}</p> : null}

      <div className="mt-6 overflow-hidden rounded-[40px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--shadow-card)]">
        <div className="hidden grid-cols-[90px_1.4fr_140px_160px_120px_260px] gap-4 border-b border-[var(--color-border)] px-5 py-4 text-sm font-semibold text-[var(--color-text-muted)] lg:grid">
          <span>Imagen</span><span>Título</span><span>Fecha</span><span>Categoría</span><span>Estado</span><span>Acciones</span>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {filteredPosts.map((post) => (
            <article key={post.id} className="grid gap-4 p-5 lg:grid-cols-[90px_1.4fr_140px_160px_120px_260px] lg:items-center">
              <div className="relative h-20 w-28 overflow-hidden rounded-[18px] bg-[var(--color-card-secondary)] lg:w-20">
                <Image src={post.image} alt="" fill sizes="112px" className="object-cover" />
              </div>
              <div>
                <h2 className="font-semibold text-[var(--color-primary)]">{post.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-[var(--color-text-muted)]">{post.excerpt || "Sin resumen cargado."}</p>
              </div>
              <time className="text-sm text-[var(--color-text-muted)]" dateTime={post.date}>{formatDate(post.date)}</time>
              <span className="text-sm text-[var(--color-text-muted)]">{post.category}</span>
              <span className="w-fit rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-sm font-medium">{statusLabels[post.status]}</span>
              <div className="flex flex-wrap gap-2">
                <Link className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-3" href={`/admin/noticias/${post.id}/editar`} aria-label="Editar"><Edit3 size={17} /></Link>
                {post.status === "publish" ? <Link className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-3" href={`/noticias/${post.slug}`} aria-label="Ver"><Eye size={17} /></Link> : null}
                {post.status !== "publish" ? <button className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-3 disabled:opacity-50" onClick={() => updateStatus(post, "publish")} disabled={busyId === post.id} aria-label="Publicar"><Send size={17} /></button> : null}
                {post.status !== "draft" ? <button className="focus-ring rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium disabled:opacity-50" onClick={() => updateStatus(post, "draft")} disabled={busyId === post.id}>Borrador</button> : null}
                <button className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-3 text-red-700 disabled:opacity-50" onClick={() => removePost(post)} disabled={busyId === post.id} aria-label="Eliminar"><Trash2 size={17} /></button>
              </div>
            </article>
          ))}
          {!filteredPosts.length ? (
            <div className="p-10 text-center text-[var(--color-text-muted)]">No hay noticias para los filtros seleccionados.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
