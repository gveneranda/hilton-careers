"use client";

import { useMemo, useState } from "react";
import { Download, Mail, Search } from "lucide-react";
import { AdminPanelHeader } from "@/components/admin/AdminPanelHeader";
import type { NewsletterSubscriber } from "@/lib/newsletter-subscribers";
import { formatDate } from "@/lib/utils";

export function AdminNewsletterDashboard({ subscribers }: { subscribers: NewsletterSubscriber[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return subscribers.filter((subscriber) => subscriber.email.toLowerCase().includes(normalizedQuery));
  }, [query, subscribers]);

  const emails = filtered.map((subscriber) => subscriber.email);
  const mailto = emails.length ? `mailto:?bcc=${encodeURIComponent(emails.join(","))}` : "mailto:";

  function downloadCsv() {
    const rows = [
      ["email", "fecha_alta", "fuente"],
      ...filtered.map((subscriber) => [subscriber.email, subscriber.createdAt, subscriber.source])
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "newsletter-suscriptores.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="container py-32">
      <AdminPanelHeader
        title="Newsletter"
        description="Base de emails suscriptos desde la landing para enviar novedades."
      />

      <div className="editorial-card mt-10 grid gap-4 p-4 md:grid-cols-[1fr_auto_auto] md:items-center">
        <label className="relative block">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
          <input
            className="focus-ring h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white pl-11 pr-4 outline-none"
            placeholder="Buscar email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <button type="button" onClick={downloadCsv} className="focus-ring editorial-button button-light gap-2 px-5 py-3 font-medium">
          <Download size={17} /> Exportar CSV
        </button>
        <a href={mailto} className="focus-ring editorial-button button-dark gap-2 px-5 py-3 font-medium">
          <Mail size={17} /> Enviar newsletter
        </a>
      </div>

      <div className="mt-6 overflow-hidden rounded-[40px] border border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--shadow-card)]">
        <div className="hidden grid-cols-[1fr_180px_180px] gap-4 border-b border-[var(--color-border)] px-5 py-4 text-sm font-semibold text-[var(--color-text-muted)] md:grid">
          <span>Email</span><span>Fecha</span><span>Fuente</span>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {filtered.map((subscriber) => (
            <article key={subscriber.id} className="grid gap-3 p-5 md:grid-cols-[1fr_180px_180px] md:items-center">
              <a href={`mailto:${subscriber.email}`} className="focus-ring rounded-full font-semibold text-[var(--color-primary)]">
                {subscriber.email}
              </a>
              <time className="text-sm text-[var(--color-text-muted)]" dateTime={subscriber.createdAt}>{formatDate(subscriber.createdAt)}</time>
              <span className="text-sm text-[var(--color-text-muted)]">{subscriber.source}</span>
            </article>
          ))}
          {!filtered.length ? (
            <div className="p-10 text-center text-[var(--color-text-muted)]">No hay emails para mostrar.</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
