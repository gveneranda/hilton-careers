"use client";

import { useMemo, useState } from "react";
import { Mail, Phone, Search } from "lucide-react";
import { AdminPanelHeader } from "@/components/admin/AdminPanelHeader";
import type { ContactRecord } from "@/lib/admin-applications";
import { formatDate } from "@/lib/utils";

export function AdminContactsDashboard({ contacts }: { contacts: ContactRecord[] }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("all");
  const areas = useMemo(() => Array.from(new Set(contacts.map((item) => item.area))).sort(), [contacts]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return contacts.filter((contact) => {
      const text = [
        contact.fullName,
        contact.email,
        contact.phone,
        contact.city,
        contact.province,
        contact.area,
        contact.position
      ].join(" ").toLowerCase();

      return text.includes(normalizedQuery) && (area === "all" || contact.area === area);
    });
  }, [area, contacts, query]);

  return (
    <div className="container py-32">
      <AdminPanelHeader
        title="Base de contactos"
        description="Contactos consolidados automáticamente a partir de las postulaciones recibidas."
        rightSlot={(
          <div className="rounded-full bg-white px-5 py-3 font-semibold text-[var(--color-primary)] shadow-[var(--shadow-card)]">
            {filtered.length} de {contacts.length}
          </div>
        )}
      />

      <div className="editorial-card mt-10 grid gap-4 p-4 md:grid-cols-[1fr_260px]">
        <label className="relative block">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
          <input
            className="focus-ring h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white pl-11 pr-4 outline-none"
            placeholder="Buscar contacto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={area} onChange={(event) => setArea(event.target.value)}>
          <option value="all">Todas las áreas</option>
          {areas.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((contact) => (
          <article key={contact.email} className="editorial-card p-6">
            <h2 className="text-xl font-semibold text-[var(--color-primary)]">{contact.fullName}</h2>
            <p className="mt-2 text-sm font-medium uppercase text-[var(--color-text-muted)]">{contact.area} · {contact.position}</p>
            <div className="mt-5 grid gap-3 text-sm text-[var(--color-text-muted)]">
              <a className="focus-ring inline-flex items-center gap-2 rounded-full" href={`mailto:${contact.email}`}><Mail size={16} /> {contact.email}</a>
              <a className="focus-ring inline-flex items-center gap-2 rounded-full" href={`tel:${contact.phone}`}><Phone size={16} /> {contact.phone}</a>
              <span>{contact.city}, {contact.province}</span>
              <span>Última postulación: {formatDate(contact.lastApplicationAt)}</span>
              <span>{contact.applicationsCount} postulación{contact.applicationsCount === 1 ? "" : "es"}</span>
            </div>
          </article>
        ))}
        {!filtered.length ? (
          <div className="editorial-card p-10 text-center text-[var(--color-text-muted)] md:col-span-2 xl:col-span-3">
            No hay contactos para los filtros seleccionados.
          </div>
        ) : null}
      </div>
    </div>
  );
}
