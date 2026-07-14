"use client";

import Link from "next/link";
import { ArrowLeft, FilePlus2 } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  rightSlot?: React.ReactNode;
  showNewPost?: boolean;
};

export function AdminPanelHeader({ title, description, rightSlot, showNewPost = true }: Props) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="mb-3 text-sm font-medium uppercase text-[var(--color-text-muted)]">Panel privado</p>
        <h1 className="text-5xl font-semibold text-[var(--color-primary)]">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl leading-7 text-[var(--color-text-muted)]">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => window.history.back()} className="focus-ring editorial-button button-light gap-2 px-5 py-3 font-medium">
          <ArrowLeft size={17} /> Volver atrás
        </button>
        <Link href="/admin/noticias" className="focus-ring editorial-button button-light px-5 py-3 font-medium">Noticias</Link>
        <Link href="/admin/cvs" className="focus-ring editorial-button button-light px-5 py-3 font-medium">CVs</Link>
        <Link href="/admin/contactos" className="focus-ring editorial-button button-light px-5 py-3 font-medium">Contactos</Link>
        <Link href="/admin/newsletter" className="focus-ring editorial-button button-light px-5 py-3 font-medium">Newsletter</Link>
        {showNewPost ? (
          <Link href="/admin/noticias/nueva" className="focus-ring editorial-button button-dark items-center justify-center gap-2 px-6 py-3 font-medium">
            <FilePlus2 size={18} /> Nueva noticia
          </Link>
        ) : null}
        {rightSlot}
      </div>
    </div>
  );
}
