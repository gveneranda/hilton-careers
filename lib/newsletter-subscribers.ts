import "server-only";

import crypto from "node:crypto";
import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";

export type NewsletterSubscriber = {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  source: string;
};

const dataDir = path.join(process.cwd(), ".data");
const subscribersFile = path.join(dataDir, "newsletter-subscribers.json");

async function ensureStore() {
  await mkdir(dataDir, { recursive: true });
  try {
    await readFile(subscribersFile, "utf8");
  } catch {
    await writeFile(subscribersFile, "[]", "utf8");
  }
}

async function writeSubscribers(subscribers: NewsletterSubscriber[]) {
  await ensureStore();
  await writeFile(subscribersFile, JSON.stringify(subscribers, null, 2), "utf8");
}

export async function getNewsletterSubscribers() {
  await ensureStore();
  const raw = await readFile(subscribersFile, "utf8");
  const subscribers = JSON.parse(raw) as NewsletterSubscriber[];
  return subscribers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function saveNewsletterSubscriber(email: string, source = "footer") {
  const normalizedEmail = email.trim().toLowerCase();
  const subscribers = await getNewsletterSubscribers();
  const existing = subscribers.find((subscriber) => subscriber.email.toLowerCase() === normalizedEmail);

  if (existing) {
    const updated = {
      ...existing,
      updatedAt: new Date().toISOString(),
      source: existing.source || source
    };
    await writeSubscribers(subscribers.map((subscriber) => subscriber.id === existing.id ? updated : subscriber));
    return { subscriber: updated, created: false };
  }

  const subscriber: NewsletterSubscriber = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source
  };

  await writeSubscribers([subscriber, ...subscribers]);
  return { subscriber, created: true };
}
