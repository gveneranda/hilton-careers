import "server-only";

import crypto from "node:crypto";
import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { stripHtml } from "@/lib/utils";

export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "rejected" | "hired";

export type ApplicationInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  province: string;
  area: string;
  position: string;
  experience: string;
  message: string;
  linkedin?: string;
  portfolio?: string;
  availability?: string;
};

export type StoredApplication = ApplicationInput & {
  id: string;
  createdAt: string;
  status: ApplicationStatus;
  notes: string;
  cv?: {
    originalName: string;
    storedName: string;
    type: string;
    size: number;
    mediaId?: number;
    sourceUrl?: string;
  };
};

export type ContactRecord = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  province: string;
  area: string;
  position: string;
  lastApplicationAt: string;
  applicationsCount: number;
  status: ApplicationStatus;
};

const dataDir = path.join(process.cwd(), ".data");
const cvDir = path.join(dataDir, "cvs");
const applicationsFile = path.join(dataDir, "applications.json");
const applicationCategorySlug = "hgi-postulaciones";
const applicationMarker = "HGI_CV_APPLICATION";

type WordPressCategory = {
  id: number;
  name: string;
  slug: string;
};

type WordPressApplicationPost = {
  id: number;
  date: string;
  modified: string;
  status: string;
  title: { raw?: string; rendered?: string };
  content: { raw?: string; rendered?: string };
  categories?: number[];
};

type WordPressMedia = {
  id: number;
  source_url: string;
  mime_type: string;
};

function sanitizeFileName(name: string) {
  const extension = path.extname(name).toLowerCase();
  const base = path.basename(name, extension).replace(/[^a-z0-9_-]+/gi, "-").slice(0, 80);
  return `${base || "cv"}${extension}`;
}

async function ensureStore() {
  await mkdir(cvDir, { recursive: true });
  try {
    await readFile(applicationsFile, "utf8");
  } catch {
    await writeFile(applicationsFile, "[]", "utf8");
  }
}

async function writeApplications(applications: StoredApplication[]) {
  await ensureStore();
  await writeFile(applicationsFile, JSON.stringify(applications, null, 2), "utf8");
}

function getApiUrl() {
  return process.env.WORDPRESS_API_URL || "";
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

async function wpFetch<T>(pathName: string, init: RequestInit = {}) {
  const apiUrl = getApiUrl();
  const auth = getAuthHeader();
  if (!apiUrl || !auth) return null;

  const headers = new Headers(init.headers);
  headers.set("Authorization", auth);
  headers.set("Accept", "application/json");

  const response = await fetch(`${apiUrl}${pathName}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error("WordPress applications API error", response.status, text);
    return null;
  }

  return await response.json() as T;
}

async function getApplicationCategoryId() {
  const existing = await wpFetch<WordPressCategory[]>(
    `/categories?slug=${applicationCategorySlug}&per_page=1`
  );
  if (existing?.[0]?.id) return existing[0].id;

  const created = await wpFetch<WordPressCategory>("/categories", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Postulaciones RRHH",
      slug: applicationCategorySlug,
      description: "Postulaciones laborales recibidas desde el sitio."
    })
  });

  return created?.id ?? null;
}

function serializeApplication(application: StoredApplication) {
  return `${applicationMarker}\n${JSON.stringify(application)}`;
}

function parseApplicationPost(post: WordPressApplicationPost): StoredApplication | null {
  const raw = post.content.raw || stripHtml(post.content.rendered || "");
  const markerIndex = raw.indexOf(applicationMarker);
  if (markerIndex === -1) return null;

  const json = raw.slice(markerIndex + applicationMarker.length).trim();
  try {
    const application = JSON.parse(json) as StoredApplication;
    return {
      ...application,
      id: String(post.id),
      createdAt: application.createdAt || post.date
    };
  } catch (error) {
    console.error("Could not parse WordPress application", post.id, error);
    return null;
  }
}

async function uploadCvToWordPress(cv: File) {
  const auth = getAuthHeader();
  const apiUrl = getApiUrl();
  if (!auth || !apiUrl) return null;

  const headers = new Headers();
  headers.set("Authorization", auth);
  headers.set("Accept", "application/json");
  headers.set("Content-Type", cv.type || "application/octet-stream");
  headers.set("Content-Disposition", `attachment; filename="${cv.name.replaceAll('"', "")}"`);

  const response = await fetch(`${apiUrl}/media`, {
    method: "POST",
    headers,
    body: Buffer.from(await cv.arrayBuffer()),
    cache: "no-store"
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error("WordPress CV media upload error", response.status, text);
    return null;
  }

  return await response.json() as WordPressMedia;
}

async function saveApplicationToWordPress(input: ApplicationInput, cv?: File) {
  const categoryId = await getApplicationCategoryId();
  if (!categoryId) return null;

  const media = cv ? await uploadCvToWordPress(cv) : null;
  if (cv && !media?.id) return null;

  const draftApplication: StoredApplication = {
    ...input,
    id: "pending",
    createdAt: new Date().toISOString(),
    status: "new",
    notes: "",
    cv: cv && media ? {
      originalName: cv.name,
      storedName: `wp-media-${media.id}`,
      type: cv.type,
      size: cv.size,
      mediaId: media.id,
      sourceUrl: media.source_url
    } : undefined
  };

  const created = await wpFetch<WordPressApplicationPost>("/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: `Postulación - ${input.firstName} ${input.lastName}`,
      content: serializeApplication(draftApplication),
      excerpt: `${input.area} · ${input.position} · ${input.email}`,
      status: "private",
      categories: [categoryId]
    })
  });

  if (!created?.id) return null;

  const application = {
    ...draftApplication,
    id: String(created.id)
  };

  await wpFetch<WordPressApplicationPost>(`/posts/${created.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: serializeApplication(application)
    })
  });

  return application;
}

async function getApplicationsFromWordPress() {
  const categoryId = await getApplicationCategoryId();
  if (!categoryId) return null;

  const posts = await wpFetch<WordPressApplicationPost[]>(
    `/posts?context=edit&status=private&categories=${categoryId}&per_page=100&orderby=date&order=desc`
  );

  if (!posts) return null;

  return posts
    .map(parseApplicationPost)
    .filter((application): application is StoredApplication => Boolean(application));
}

async function updateWordPressApplication(id: string, data: { status?: ApplicationStatus; notes?: string }) {
  const post = await wpFetch<WordPressApplicationPost>(`/posts/${encodeURIComponent(id)}?context=edit`);
  if (!post?.id) return null;

  const application = parseApplicationPost(post);
  if (!application) return null;

  const nextApplication: StoredApplication = {
    ...application,
    status: data.status ?? application.status,
    notes: data.notes ?? application.notes
  };

  const updated = await wpFetch<WordPressApplicationPost>(`/posts/${post.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: serializeApplication(nextApplication)
    })
  });

  return updated?.id ? nextApplication : null;
}

export async function getApplications() {
  const wpApplications = await getApplicationsFromWordPress();
  if (wpApplications) {
    return wpApplications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  await ensureStore();
  const raw = await readFile(applicationsFile, "utf8");
  const applications = JSON.parse(raw) as StoredApplication[];
  return applications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getApplicationById(id: string) {
  const applications = await getApplications();
  return applications.find((application) => application.id === id) ?? null;
}

export async function saveApplication(input: ApplicationInput, cv?: File) {
  const wpApplication = await saveApplicationToWordPress(input, cv);
  if (wpApplication) return wpApplication;

  await ensureStore();
  const id = crypto.randomUUID();
  const storedName = cv ? `${id}-${sanitizeFileName(cv.name)}` : "";

  if (cv) {
    const buffer = Buffer.from(await cv.arrayBuffer());
    await writeFile(path.join(cvDir, storedName), buffer);
  }

  const applications = await getApplications();
  const application: StoredApplication = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
    status: "new",
    notes: "",
    cv: cv ? {
      originalName: cv.name,
      storedName,
      type: cv.type,
      size: cv.size
    } : undefined
  };

  await writeApplications([application, ...applications]);
  return application;
}

export async function updateApplication(id: string, data: { status?: ApplicationStatus; notes?: string }) {
  const wpApplication = await updateWordPressApplication(id, data);
  if (wpApplication) return wpApplication;

  const applications = await getApplications();
  const nextApplications = applications.map((application) => {
    if (application.id !== id) return application;
    return {
      ...application,
      status: data.status ?? application.status,
      notes: data.notes ?? application.notes
    };
  });

  await writeApplications(nextApplications);
  return nextApplications.find((application) => application.id === id) ?? null;
}

export async function getApplicationCv(id: string) {
  const application = await getApplicationById(id);
  if (!application?.cv) return null;
  const cv = application.cv;

  if (cv.sourceUrl) {
    const response = await fetch(cv.sourceUrl, { cache: "no-store" });
    if (response.ok) {
      return { application, cv, file: Buffer.from(await response.arrayBuffer()) };
    }
  }

  const file = await readFile(path.join(cvDir, cv.storedName));
  return { application, cv, file };
}

export async function getContacts() {
  const applications = await getApplications();
  const contacts = new Map<string, ContactRecord>();

  for (const application of applications) {
    const key = application.email.toLowerCase();
    const existing = contacts.get(key);
    const fullName = `${application.firstName} ${application.lastName}`.trim();

    if (!existing) {
      contacts.set(key, {
        id: application.id,
        fullName,
        email: application.email,
        phone: application.phone,
        city: application.city,
        province: application.province,
        area: application.area,
        position: application.position,
        lastApplicationAt: application.createdAt,
        applicationsCount: 1,
        status: application.status
      });
      continue;
    }

    contacts.set(key, {
      ...existing,
      lastApplicationAt: new Date(application.createdAt) > new Date(existing.lastApplicationAt)
        ? application.createdAt
        : existing.lastApplicationAt,
      applicationsCount: existing.applicationsCount + 1
    });
  }

  return Array.from(contacts.values()).sort(
    (a, b) => new Date(b.lastApplicationAt).getTime() - new Date(a.lastApplicationAt).getTime()
  );
}
