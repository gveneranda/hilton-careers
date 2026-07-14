import DOMPurify from "isomorphic-dompurify";
import { mockNews, type NewsPost } from "@/data/mock-news";
import { stripHtml } from "@/lib/utils";

export const revalidate = 300;

export interface WordPressRenderedField {
  rendered: string;
}

export interface WordPressMedia {
  source_url: string;
  alt_text: string;
  media_details?: {
    width?: number;
    height?: number;
  };
}

export interface WordPressTerm {
  id: number;
  name: string;
  slug: string;
  taxonomy: string;
}

export interface WordPressPost {
  id: number;
  date: string;
  modified: string;
  slug: string;
  status: string;
  link: string;
  title: WordPressRenderedField;
  content: WordPressRenderedField;
  excerpt: WordPressRenderedField;
  featured_media: number;
  categories?: number[];
  _embedded?: {
    ["wp:featuredmedia"]?: WordPressMedia[];
    ["wp:term"]?: WordPressTerm[][];
    author?: Array<{
      id: number;
      name: string;
    }>;
  };
}

export type NewsCategory = {
  id: number;
  name: string;
  slug: string;
};

const API_URL =
  process.env.WORDPRESS_API_URL || "https://filamentohub.ar/noticias/wp-json/wp/v2";
const FALLBACK_IMAGE = "/images/hero-01.jpg";

const allowedHtmlTags = [
  "a",
  "b",
  "blockquote",
  "br",
  "code",
  "em",
  "figure",
  "figcaption",
  "h2",
  "h3",
  "h4",
  "img",
  "li",
  "ol",
  "p",
  "strong",
  "ul"
];

export function sanitizeHtml(html: string) {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: allowedHtmlTags,
    ALLOWED_ATTR: ["alt", "height", "href", "rel", "src", "target", "width"],
    FORBID_TAGS: ["script", "iframe", "object", "embed", "style", "form", "input"],
    FORBID_ATTR: ["onerror", "onclick", "onload", "style"]
  });
}

export function getFeaturedImage(post: WordPressPost) {
  return post._embedded?.["wp:featuredmedia"]?.[0]?.source_url || FALLBACK_IMAGE;
}

export function getPostCategory(post: WordPressPost) {
  const terms = post._embedded?.["wp:term"]?.flat() ?? [];
  return terms.find((term) => term.taxonomy === "category")?.name ?? terms[0]?.name ?? "Noticias";
}

function normalizePost(post: WordPressPost): NewsPost {
  return {
    id: post.id,
    slug: post.slug,
    title: stripHtml(post.title.rendered || "Sin titulo"),
    excerpt: stripHtml(post.excerpt.rendered || "").slice(0, 190),
    content: sanitizeHtml(post.content.rendered || ""),
    date: post.date,
    category: getPostCategory(post),
    image: getFeaturedImage(post)
  };
}

function sortByNewest(posts: NewsPost[]) {
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

async function wpFetch<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...(process.env.NODE_ENV === "development"
        ? { cache: "no-store" as const }
        : { next: { revalidate } }),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      console.error(`WordPress API error: ${response.status} ${response.statusText} on ${path}`);
      return null;
    }

    return (await response.json()) as T;
  } catch (error) {
    console.error("WordPress API unavailable", error);
    return null;
  }
}

export async function getLatestPosts(limit = 3) {
  const posts = await wpFetch<WordPressPost[]>(
    `/posts?_embed&status=publish&per_page=${limit}&orderby=date&order=desc`
  );

  return posts ? sortByNewest(posts.map(normalizePost)).slice(0, limit) : sortByNewest(mockNews).slice(0, limit);
}

export async function getAllPosts() {
  const posts = await wpFetch<WordPressPost[]>(
    "/posts?_embed&status=publish&per_page=10&page=1&orderby=date&order=desc"
  );

  return posts ? sortByNewest(posts.map(normalizePost)) : sortByNewest(mockNews);
}

export async function getPostBySlug(slug: string) {
  const posts = await wpFetch<WordPressPost[]>(
    `/posts?_embed&status=publish&slug=${encodeURIComponent(slug)}`
  );

  return posts?.[0]
    ? normalizePost(posts[0])
    : mockNews.find((post) => post.slug === slug) ?? null;
}

export async function getCategories(): Promise<NewsCategory[]> {
  const categories = await wpFetch<NewsCategory[]>("/categories?per_page=50");
  if (categories) return categories;

  return Array.from(new Set(mockNews.map((post) => post.category))).map((name, index) => ({
    id: index + 1,
    name,
    slug: name.toLowerCase().replaceAll(" ", "-")
  }));
}

export async function getNewsByCategory(categorySlug: string) {
  const posts = await getAllPosts();
  return posts.filter((post) => post.category.toLowerCase().replaceAll(" ", "-") === categorySlug);
}

export const getLatestNews = getLatestPosts;
export const getAllNews = getAllPosts;
export const getNewsBySlug = getPostBySlug;
export const getNewsCategories = getCategories;
