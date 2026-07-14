"use client";

import { useMemo, useState } from "react";
import { Download, Mail, Phone, Search } from "lucide-react";
import { AdminPanelHeader } from "@/components/admin/AdminPanelHeader";
import type { ApplicationStatus, StoredApplication } from "@/lib/admin-applications";
import { formatDate } from "@/lib/utils";

const statusLabels: Record<ApplicationStatus, string> = {
  new: "Nuevo",
  reviewing: "En revisión",
  shortlisted: "Preseleccionado",
  rejected: "Descartado",
  hired: "Contratado"
};

type Props = {
  initialApplications: StoredApplication[];
  csrfToken: string;
};

export function AdminApplicationsDashboard({ initialApplications, csrfToken }: Props) {
  const [applications, setApplications] = useState(initialApplications);
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("all");
  const [status, setStatus] = useState("all");
  const [experience, setExperience] = useState("all");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState("");

  const areas = useMemo(() => Array.from(new Set(applications.map((item) => item.area))).sort(), [applications]);
  const experiences = useMemo(() => Array.from(new Set(applications.map((item) => item.experience))).sort(), [applications]);

  const filtered = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    return applications.filter((application) => {
      const text = [
        application.firstName,
        application.lastName,
        application.email,
        application.phone,
        application.city,
        application.province,
        application.area,
        application.position
      ].join(" ").toLowerCase();

      return (
        text.includes(normalizedQuery) &&
        (area === "all" || application.area === area) &&
        (status === "all" || application.status === status) &&
        (experience === "all" || application.experience === experience)
      );
    });
  }, [applications, area, experience, query, status]);

  async function updateApplication(id: string, data: { status?: ApplicationStatus; notes?: string }) {
    setBusyId(id);
    setMessage("");
    const response = await fetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify(data)
    });
    const body = await response.json().catch(() => null) as { application?: StoredApplication; message?: string } | null;
    setBusyId("");

    if (!response.ok || !body?.application) {
      setMessage(body?.message || "No se pudo guardar el cambio.");
      return;
    }

    setApplications((items) => items.map((item) => item.id === id ? body.application! : item));
    setMessage("Cambio guardado correctamente");
  }

  return (
    <div className="container py-32">
      <AdminPanelHeader
        title="CVs recibidos"
        description="Repositorio de postulaciones laborales con filtros, estados, notas y descarga de CV."
        rightSlot={(
          <div className="rounded-full bg-white px-5 py-3 font-semibold text-[var(--color-primary)] shadow-[var(--shadow-card)]">
            {filtered.length} de {applications.length}
          </div>
        )}
      />

      <div className="editorial-card mt-10 grid gap-4 p-4 lg:grid-cols-[1fr_220px_220px_220px]">
        <label className="relative block">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={18} />
          <input
            className="focus-ring h-14 w-full rounded-[18px] border border-[var(--color-border)] bg-white pl-11 pr-4 outline-none"
            placeholder="Buscar por nombre, email, ciudad o puesto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={area} onChange={(event) => setArea(event.target.value)}>
          <option value="all">Todas las áreas</option>
          {areas.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">Todos los estados</option>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <select className="focus-ring h-14 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none" value={experience} onChange={(event) => setExperience(event.target.value)}>
          <option value="all">Toda experiencia</option>
          {experiences.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>

      {message ? <p className="mt-5 rounded-[18px] bg-white px-5 py-3 font-medium text-[var(--color-primary)] shadow-[var(--shadow-card)]">{message}</p> : null}

      <div className="mt-6 grid gap-5">
        {filtered.map((application) => (
          <article key={application.id} className="editorial-card grid gap-6 p-5 lg:grid-cols-[1fr_300px]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold text-[var(--color-primary)]">
                  {application.firstName} {application.lastName}
                </h2>
                <span className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-sm font-medium">
                  {statusLabels[application.status]}
                </span>
              </div>
              <p className="mt-2 text-sm font-medium uppercase text-[var(--color-text-muted)]">
                {application.area} · {application.position} · {formatDate(application.createdAt)}
              </p>
              <p className="mt-4 leading-7 text-[var(--color-text-muted)]">{application.message}</p>
              <div className="mt-5 grid gap-3 text-sm text-[var(--color-text-muted)] md:grid-cols-2">
                <a className="focus-ring inline-flex items-center gap-2 rounded-full" href={`mailto:${application.email}`}><Mail size={16} /> {application.email}</a>
                <a className="focus-ring inline-flex items-center gap-2 rounded-full" href={`tel:${application.phone}`}><Phone size={16} /> {application.phone}</a>
                <span>{application.city}, {application.province}</span>
                <span>{application.experience}</span>
                {application.linkedin ? <a className="underline" href={application.linkedin}>LinkedIn</a> : null}
                {application.portfolio ? <a className="underline" href={application.portfolio}>Portfolio</a> : null}
              </div>
            </div>

            <div className="grid gap-3 content-start">
              {application.cv ? (
                <a
                  className="focus-ring editorial-button button-dark gap-2 px-5 py-3 font-medium"
                  href={`/api/admin/applications/${application.id}/cv`}
                >
                  <Download size={18} /> Descargar CV
                </a>
              ) : (
                <span className="rounded-full border border-[var(--color-border)] bg-white px-5 py-3 text-center font-medium text-[var(--color-text-muted)]">
                  Sin CV adjunto
                </span>
              )}
              <select
                className="focus-ring h-12 rounded-[18px] border border-[var(--color-border)] bg-white px-4 outline-none"
                value={application.status}
                disabled={busyId === application.id}
                onChange={(event) => updateApplication(application.id, { status: event.target.value as ApplicationStatus })}
              >
                {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <textarea
                className="focus-ring min-h-28 rounded-[18px] border border-[var(--color-border)] bg-white px-4 py-3 outline-none"
                defaultValue={application.notes}
                placeholder="Notas internas"
                onBlur={(event) => {
                  if (event.currentTarget.value !== application.notes) {
                    void updateApplication(application.id, { notes: event.currentTarget.value });
                  }
                }}
              />
            </div>
          </article>
        ))}
        {!filtered.length ? (
          <div className="editorial-card p-10 text-center text-[var(--color-text-muted)]">
            No hay CVs para los filtros seleccionados.
          </div>
        ) : null}
      </div>
    </div>
  );
}
