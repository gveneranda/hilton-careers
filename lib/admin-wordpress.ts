import "server-only";

import { z } from "zod";
import { sanitizeHtml, type WordPressPost } from "@/lib/wordpress";

const DEFAULT_API_URL = "https://filamentohub.ar/noticias/wp-json/wp/v2";

export type AdminNewsStatus = "draft" | "publish" | "future";

export type AdminNewsPayload = {
  title: string;
  excerpt: string;
  content: string;
  categoryId?: number;
  featuredMedia?: number;
  status: AdminNewsStatus;
  date?: string;
};

export type AdminNewsItem = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  status: AdminNewsStatus;
  link: string;
  featuredMedia: number;
  image: string;
  category: string;
  categoryId?: number;
};

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
};

type WordPressError = {
  code?: string;
  message?: string;
};

export const newsPayloadSchema = z.object({
  title: z.string().trim().min(1).max(140),
  excerpt: z.string().trim().max(260).optional().default(""),
  content: z.string().trim().max(60000).optional().default(""),
  categoryId: z.number().int().positive().optional(),
  featuredMedia: z.number().int().min(0).optional(),
  status: z.enum(["draft", "publish", "future"]),
  date: z.string().optional().default("")
});

function getApiUrl() {
  return process.env.WORDPRESS_API_URL || DEFAULT_API_URL;
}

function getAuthHeader() {
  const username = process.env.WORDPRESS_USERNAME;
  const applicationPassword = process.env.WORDPRESS_APPLICATION_PASSWORD
    ?.trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\s+/g, "");
  if (!username || !applicationPassword) return null;
  return `Basic ${Buffer.from(`${username}:${applicationPassword}`).toString("base64")}`;
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>?/gm, "").replace(/\s+/g, " ").trim();
}

function getEmbeddedCategory(post: WordPressPost) {
  const terms = post._embedded?.["wp:term"]?.flat() ?? [];
  const category = terms.find((term) => term.taxonomy === "category") ?? terms[0];
  const categoryId = category?.id ?? post.categories?.[0];

  return {
    category: category?.name ?? "Noticias",
    categoryId
  };
}

function getEmbeddedImage(post: WordPressPost) {
  return post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || "/images/hero-01.jpg";
}

export function normalizeAdminPost(post: WordPressPost): AdminNewsItem {
  const category = getEmbeddedCategory(post);

  return {
    id: post.id,
    slug: post.slug,
    title: stripHtml(post.title.rendered || "Sin titulo"),
    excerpt: stripHtml(post.excerpt.rendered || ""),
    content: sanitizeHtml(post.content.rendered || ""),
    date: post.date,
    status: post.status as AdminNewsStatus,
    link: post.link,
    featuredMedia: post.featured_media || 0,
    image: getEmbeddedImage(post),
    ...category
  };
}

export function mapWordPressError(status: number, body?: WordPressError) {
  if (status === 401) return "No tenés permiso para realizar esta acción.";
  if (status === 403) return "No tenés permiso para realizar esta acción.";
  if (status >= 500) return "WordPress no está disponible.";
  if (body?.code === "rest_invalid_param") return "Revisá los campos cargados antes de publicar.";
  return body?.message ? "No se pudo completar la operación." : "WordPress no está disponible.";
}

async function wpAdminFetch<T>(path: string, init: RequestInit = {}) {
  const auth = getAuthHeader();
  if (!auth) {
    return { ok: false as const, status: 503, error: "Faltan credenciales de WordPress en el servidor." };
  }

  const headers = new Headers(init.headers);
  headers.set("Authorization", auth);
  headers.set("Accept", "application/json");

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  const text = await response.text();
  const body = text ? JSON.parse(text) as T & WordPressError : null;

  if (!response.ok) {
    console.error("WordPress admin API error", response.status, body);
    return { ok: false as const, status: response.status, error: mapWordPressError(response.status, body ?? undefined) };
  }

  return { ok: true as const, data: body as T };
}

export async function getAdminPosts() {
  const response = await wpAdminFetch<WordPressPost[]>(
    "/posts?_embed&status[]=draft&status[]=publish&status[]=future&per_page=100&orderby=date&order=desc"
  );
  if (!response.ok && response.status === 400) {
    const publicResponse = await wpAdminFetch<WordPressPost[]>(
      "/posts?_embed&status=publish&per_page=100&orderby=date&order=desc"
    );
    if (!publicResponse.ok) return publicResponse;
    return { ok: true as const, data: publicResponse.data.map(normalizeAdminPost) };
  }

  if (!response.ok) return response;
  return { ok: true as const, data: response.data.map(normalizeAdminPost) };
}

export async function getAdminPost(id: string) {
  const response = await wpAdminFetch<WordPressPost>(`/posts/${encodeURIComponent(id)}?_embed&context=edit`);
  if (!response.ok) return response;

  const refreshed = await wpAdminFetch<WordPressPost>(
    `/posts/${response.data.id}?_embed&context=edit`
  );

  if (refreshed.ok) {
    return { ok: true as const, data: normalizeAdminPost(refreshed.data) };
  }

  return { ok: true as const, data: normalizeAdminPost(response.data) };
}

export async function saveAdminPost(payload: AdminNewsPayload, id?: string) {
  const parsed = newsPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, status: 400, error: "Revisá los campos obligatorios antes de guardar." };
  }

  const data = parsed.data;
  const body: Record<string, unknown> = {
    title: data.title,
    excerpt: data.excerpt,
    content: sanitizeHtml(data.content),
    status: data.status,
    featured_media: data.featuredMedia ?? 0
  };

  if (data.categoryId) body.categories = [data.categoryId];
  const normalizedDate = normalizeWordPressDate(data.date);
  if (data.status === "future") {
    if (!normalizedDate) {
      return { ok: false as const, status: 400, error: "Elegí una fecha válida para programar la publicación." };
    }
    body.date = normalizedDate;
  }

  const response = await wpAdminFetch<WordPressPost>(id ? `/posts/${encodeURIComponent(id)}` : "/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) return response;
  return { ok: true as const, data: normalizeAdminPost(response.data) };
}

function normalizeWordPressDate(date?: string) {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    parsed.getFullYear(),
    pad(parsed.getMonth() + 1),
    pad(parsed.getDate())
  ].join("-") + `T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}:${pad(parsed.getSeconds())}`;
}

export async function deleteAdminPost(id: string) {
  return wpAdminFetch<{ deleted: boolean }>(`/posts/${encodeURIComponent(id)}?force=true`, {
    method: "DELETE"
  });
}

export async function getAdminCategories() {
  return wpAdminFetch<AdminCategory[]>("/categories?per_page=100&orderby=name&order=asc");
}

export async function createAdminCategory(name: string) {
  const cleanName = name.trim();
  if (cleanName.length < 2 || cleanName.length > 80) {
    return { ok: false as const, status: 400, error: "Ingresá un nombre válido para la categoría." };
  }

  return wpAdminFetch<AdminCategory>("/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: cleanName })
  });
}

export async function uploadAdminMedia(file: File) {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
  const maxMb = Number(process.env.ADMIN_MAX_UPLOAD_MB || 50);
  const maxBytes = Math.max(1, maxMb) * 1024 * 1024;

  if (!allowed.has(file.type)) {
    return { ok: false as const, status: 400, error: "El formato de imagen no es válido." };
  }

  if (file.size > maxBytes) {
    return { ok: false as const, status: 400, error: `La imagen supera el máximo permitido de ${maxMb} MB.` };
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  if (!extension || !["jpg", "jpeg", "png", "webp"].includes(extension)) {
    return { ok: false as const, status: 400, error: "La extensión del archivo no es válida." };
  }

  const arrayBuffer = await file.arrayBuffer();
  return wpAdminFetch<{ id: number; source_url: string }>("/media", {
    method: "POST",
    headers: {
      "Content-Type": file.type,
      "Content-Disposition": `attachment; filename="${file.name.replaceAll('"', "")}"`
    },
    body: Buffer.from(arrayBuffer)
  });
}
