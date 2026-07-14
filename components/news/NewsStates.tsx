export function LoadingState() {
  return <div className="editorial-card p-8 text-[var(--color-text-muted)]">Cargando noticias...</div>;
}

export function EmptyState() {
  return <div className="editorial-card p-8 text-[var(--color-text-muted)]">No hay noticias para mostrar.</div>;
}

export function ErrorState() {
  return <div className="editorial-card p-8 text-[var(--color-text-muted)]">No pudimos cargar las noticias. Se mostrara contenido local de respaldo cuando este disponible.</div>;
}
