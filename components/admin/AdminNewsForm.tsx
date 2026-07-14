"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Bold, Eye, ImagePlus, Italic, LinkIcon, List, Quote, Save, Trash2 } from "lucide-react";
import type { AdminCategory, AdminNewsItem, AdminNewsStatus } from "@/lib/admin-wordpress";
import { formatDate } from "@/lib/utils";

type Props = {
  categories: AdminCategory[];
  csrfToken: string;
  post?: AdminNewsItem;
};

const emptyPost = {
  title: "",
  excerpt: "",
  content: "<p></p>",
  status: "draft" as AdminNewsStatus,
  date: "",
  categoryId: "",
  featuredMedia: 0,
  image: ""
};

function getCurrentLocalDateTime() {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function AdminNewsForm({ categories, csrfToken, post }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState(post?.title || emptyPost.title);
  const [excerpt, setExcerpt] = useState(post?.excerpt || emptyPost.excerpt);
  const [content, setContent] = useState(post?.content || emptyPost.content);
  const [status, setStatus] = useState<AdminNewsStatus>(post?.status || emptyPost.status);
  const [date, setDate] = useState(post?.date ? post.date.slice(0, 16) : getCurrentLocalDateTime());
  const [availableCategories, setAvailableCategories] = useState(categories);
  const [categoryId, setCategoryId] = useState(post?.categoryId ? String(post.categoryId) : emptyPost.categoryId);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [featuredMedia, setFeaturedMedia] = useState(post?.featuredMedia || emptyPost.featuredMedia);
  const [image, setImage] = useState(post?.image || emptyPost.image);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [currentId, setCurrentId] = useState<number | undefined>(post?.id);
  const [currentSlug, setCurrentSlug] = useState(post?.slug);
  const [linkUrl, setLinkUrl] = useState("");

  const selectedCategory = useMemo(
    () => availableCategories.find((item) => String(item.id) === categoryId),
    [availableCategories, categoryId]
  );

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== content) {
      editorRef.current.innerHTML = content;
    }
  }, [content]);

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function markDirty() {
    setDirty(true);
    setMessage("");
    setError("");
  }

  function runCommand(command: string, value?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    setContent(editorRef.current?.innerHTML || "");
    markDirty();
  }

  function setBlock(tag: "p" | "h2" | "h3" | "blockquote") {
    runCommand("formatBlock", tag);
  }

  function addLink() {
    const url = linkUrl.trim();
    if (!url) {
      setError("Pegá una URL antes de aplicar el enlace.");
      return;
    }
    runCommand("createLink", url.startsWith("http") ? url : `https://${url}`);
    setLinkUrl("");
  }

  async function uploadFile(file: File) {
    setUploading(true);
    setError("");
    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch("/api/admin/media", {
      method: "POST",
      headers: { "x-csrf-token": csrfToken },
      body: formData
    });
    const body = await response.json().catch(() => null) as { media?: { id: number; source_url: string }; message?: string } | null;
    setUploading(false);
    if (!response.ok || !body?.media) {
      setError(body?.message || "No se pudo subir la imagen.");
      return;
    }
    setFeaturedMedia(body.media.id);
    setImage(body.media.source_url);
    markDirty();
  }

  async function createCategory() {
    const name = newCategoryName.trim();
    if (!name) {
      setError("Ingresá el nombre de la nueva categoría.");
      return;
    }

    setCreatingCategory(true);
    setError("");
    const response = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify({ name })
    });
    const body = await response.json().catch(() => null) as { category?: AdminCategory; message?: string } | null;
    setCreatingCategory(false);

    if (!response.ok || !body?.category) {
      setError(body?.message || "No se pudo crear la categoría.");
      return;
    }

    setAvailableCategories((items) => [...items, body.category!].sort((a, b) => a.name.localeCompare(b.name)));
    setCategoryId(String(body.category.id));
    setNewCategoryName("");
    markDirty();
  }

  async function save(nextStatus = status) {
    if (categoryId === "__new") {
      setError("Creá la categoría nueva antes de guardar la noticia.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");
    const payload = {
      title,
      excerpt,
      content,
      status: nextStatus,
      date,
      categoryId: categoryId ? Number(categoryId) : undefined,
      featuredMedia
    };

    const response = await fetch(currentId ? `/api/admin/news/${currentId}` : "/api/admin/news", {
      method: currentId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => null) as { post?: AdminNewsItem; message?: string } | null;
    setSaving(false);

    if (!response.ok || !body?.post) {
      setError(body?.message || "No se pudo guardar la noticia.");
      return;
    }

    setDirty(false);
    setStatus(body.post.status);
    setCurrentId(body.post.id);
    setCurrentSlug(body.post.slug);
    setMessage(nextStatus === "publish" ? "Noticia publicada correctamente" : "Noticia guardada correctamente");
    if (!currentId) {
      window.history.replaceState(null, "", `/admin/noticias/${body.post.id}/editar`);
    }
  }

  const previewDate = date ? new Date(date).toISOString() : new Date().toISOString();

  return (
    <div className="container py-32">
      <Link href="/admin/noticias" className="focus-ring mb-8 inline-flex items-center gap-2 rounded-full font-medium text-[var(--color-primary)]">
        <ArrowLeft size={18} /> Volver a noticias
      </Link>
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_420px]">
        <form className="space-y-6" onSubmit={(event) => { event.preventDefault(); void save(); }}>
          <section className="editorial-card p-5 md:p-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="mb-3 text-sm font-medium uppercase text-[var(--color-text-muted)]">Editor</p>
                <h1 className="text-4xl font-semibold text-[var(--color-primary)]">{post ? "Editar noticia" : "Nueva noticia"}</h1>
              </div>
              <button type="button" className="focus-ring editorial-button button-light items-center justify-center gap-2 px-5 py-3 font-medium xl:hidden" onClick={() => setPreviewOpen(true)}>
                <Eye size={18} /> Vista previa
              </button>
            </div>

            <label className="mt-8 block text-sm font-semibold text-[var(--color-primary)]">
              Título
              <input className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={title} maxLength={140} required onChange={(event) => { setTitle(event.target.value); markDirty(); }} />
              <span className="mt-2 block text-xs text-[var(--color-text-muted)]">{title.length}/100 sugeridos</span>
            </label>

            <label className="mt-5 block text-sm font-semibold text-[var(--color-primary)]">
              Resumen breve
              <textarea className="focus-ring mt-2 min-h-32 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 py-3 outline-none" value={excerpt} maxLength={260} onChange={(event) => { setExcerpt(event.target.value); markDirty(); }} />
              <span className="mt-2 block text-xs text-[var(--color-text-muted)]">{excerpt.length}/220 sugeridos. Se usa en las tarjetas del sitio.</span>
            </label>
          </section>

          <section className="editorial-card p-5 md:p-8">
            <h2 className="text-xl font-semibold text-[var(--color-primary)]">Contenido</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">Usá texto simple, títulos, listas, citas y enlaces.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white px-3 py-2" onClick={() => setBlock("p")}>P</button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white px-3 py-2" onClick={() => setBlock("h2")}>H2</button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white px-3 py-2" onClick={() => setBlock("h3")}>H3</button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-2.5" onClick={() => runCommand("bold")} aria-label="Negrita"><Bold size={18} /></button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-2.5" onClick={() => runCommand("italic")} aria-label="Cursiva"><Italic size={18} /></button>
              <label className="flex min-w-56 flex-1 items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--color-primary)] md:flex-none">
                <LinkIcon size={18} />
                <input
                  className="w-full bg-transparent outline-none"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  placeholder="URL del enlace"
                  type="url"
                />
              </label>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-medium" onClick={addLink}>Aplicar enlace</button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-2.5" onClick={() => runCommand("insertUnorderedList")} aria-label="Lista"><List size={18} /></button>
              <button type="button" className="focus-ring rounded-full border border-[var(--color-border)] bg-white p-2.5" onClick={() => setBlock("blockquote")} aria-label="Cita"><Quote size={18} /></button>
            </div>
            <div
              ref={editorRef}
              className="prose-hgi focus-ring mt-4 min-h-80 rounded-[24px] border border-[var(--color-border)] bg-white p-5 outline-none"
              contentEditable
              suppressContentEditableWarning
              onInput={(event) => { setContent(event.currentTarget.innerHTML); markDirty(); }}
            />
          </section>

          <section className="editorial-card grid gap-6 p-5 md:grid-cols-3 md:p-8">
            <label className="block text-sm font-semibold text-[var(--color-primary)]">
              Categoría
              <select className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={categoryId} onChange={(event) => { setCategoryId(event.target.value); markDirty(); }}>
                <option value="">Seleccionar</option>
                {availableCategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                <option value="__new">+ Nueva categoría</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-[var(--color-primary)]">
              Estado
              <select className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={status} onChange={(event) => { setStatus(event.target.value as AdminNewsStatus); markDirty(); }}>
                <option value="draft">Guardar como borrador</option>
                <option value="publish">Publicar ahora</option>
                <option value="future">Programar publicación</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-[var(--color-primary)]">
              Fecha de publicación
              <input className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" type="datetime-local" value={date} onChange={(event) => { setDate(event.target.value); markDirty(); }} />
            </label>
          </section>

          {categoryId === "__new" ? (
            <section className="editorial-card grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-end md:p-8">
              <label className="block text-sm font-semibold text-[var(--color-primary)]">
                Nueva categoría
                <input
                  className="focus-ring mt-2 h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none"
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  placeholder="Ej: Gastronomía"
                />
              </label>
              <button
                type="button"
                className="focus-ring editorial-button button-dark px-6 py-3 font-medium disabled:opacity-60"
                disabled={creatingCategory}
                onClick={createCategory}
              >
                {creatingCategory ? "Creando..." : "Crear categoría"}
              </button>
            </section>
          ) : null}

          <section className="editorial-card p-5 md:p-8">
            <h2 className="text-xl font-semibold text-[var(--color-primary)]">Imagen principal</h2>
            <div
              className="mt-5 rounded-[28px] border border-dashed border-[var(--color-border)] bg-white p-4"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                const file = event.dataTransfer.files[0];
                if (file) void uploadFile(file);
              }}
            >
              {image ? (
                <div className="relative aspect-[16/9] overflow-hidden rounded-[24px]">
                  <Image src={image} alt="" fill sizes="100vw" className="object-cover" />
                </div>
              ) : (
                <div className="grid min-h-56 place-items-center text-center text-[var(--color-text-muted)]">
                  <div>
                    <ImagePlus className="mx-auto mb-3" />
                    Arrastrá una imagen o seleccioná un archivo JPG, PNG o WebP.
                  </div>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadFile(file);
                }} />
                <button type="button" className="focus-ring editorial-button button-light px-5 py-3 font-medium" onClick={() => inputRef.current?.click()} disabled={uploading}>{uploading ? "Subiendo..." : image ? "Cambiar imagen" : "Seleccionar archivo"}</button>
                {image ? <button type="button" className="focus-ring editorial-button inline-flex items-center gap-2 border border-[var(--color-border)] bg-white px-5 py-3 font-medium text-red-700" onClick={() => { setImage(""); setFeaturedMedia(0); markDirty(); }}><Trash2 size={17} /> Eliminar imagen</button> : null}
              </div>
            </div>
          </section>

          {error ? <p className="rounded-[18px] border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p> : null}
          {message ? (
            <div className="rounded-[18px] bg-white px-5 py-4 font-medium text-[var(--color-primary)] shadow-[var(--shadow-card)]">
              {message}
              {currentSlug && status === "publish" ? <Link className="ml-4 underline" href={`/noticias/${currentSlug}`}>Ver noticia publicada</Link> : null}
            </div>
          ) : null}

          <div className="sticky bottom-4 z-20 flex flex-wrap gap-3 rounded-full border border-white/70 bg-[rgba(248,246,243,0.9)] p-2 shadow-[var(--shadow-card)] backdrop-blur-md">
            <button type="submit" disabled={saving || !title.trim()} className="focus-ring editorial-button button-dark flex-1 items-center justify-center gap-2 px-6 py-3 font-medium disabled:cursor-not-allowed disabled:opacity-60 md:flex-none">
              <Save size={18} /> {saving ? "Guardando..." : "Guardar"}
            </button>
            <button type="button" disabled={saving || !title.trim()} onClick={() => save("publish")} className="focus-ring editorial-button button-light flex-1 items-center justify-center gap-2 px-6 py-3 font-medium disabled:opacity-60 md:flex-none">
              Publicar ahora
            </button>
          </div>
        </form>

        <aside className="hidden xl:block">
          <Preview title={title} excerpt={excerpt} content={content} image={image} category={selectedCategory?.name || "Noticias"} date={previewDate} />
        </aside>
      </div>

      {previewOpen ? (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/50 p-4 xl:hidden" onClick={() => setPreviewOpen(false)}>
          <div className="mx-auto max-w-xl" onClick={(event) => event.stopPropagation()}>
            <Preview title={title} excerpt={excerpt} content={content} image={image} category={selectedCategory?.name || "Noticias"} date={previewDate} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Preview({ title, excerpt, content, image, category, date }: { title: string; excerpt: string; content: string; image: string; category: string; date: string }) {
  return (
    <article className="editorial-card sticky top-28 overflow-hidden p-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-[var(--color-card-secondary)]">
        {image ? <Image src={image} alt="" fill sizes="420px" className="object-cover" /> : null}
      </div>
      <div className="p-4">
        <p className="text-xs font-medium uppercase text-[var(--color-text-muted)]">{category} · {formatDate(date)}</p>
        <h2 className="mt-3 text-2xl font-semibold text-[var(--color-primary)]">{title || "Título de la noticia"}</h2>
        <p className="mt-3 leading-7 text-[var(--color-text-muted)]">{excerpt || "Resumen breve de la noticia."}</p>
        <div className="prose-hgi mt-5 border-t border-[var(--color-border)] pt-5" dangerouslySetInnerHTML={{ __html: content }} />
      </div>
    </article>
  );
}
