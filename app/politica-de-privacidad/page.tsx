import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Politica de privacidad",
  description: "Informacion sobre el uso de datos enviados mediante el formulario laboral."
};

export default function PoliticaPage() {
  return (
    <main className="pt-24">
      <section className="section">
        <div className="container max-w-3xl">
          <p className="mb-4 text-sm font-medium uppercase text-[var(--color-text-muted)]">Privacidad</p>
          <h1 className="text-5xl font-semibold text-[var(--color-primary)]">Politica de privacidad</h1>
          <div className="prose-hgi editorial-card mt-8 grid gap-5 p-8">
            <p>Los datos enviados a traves del formulario de postulacion seran utilizados exclusivamente para procesos de seleccion laboral vinculados a {siteConfig.name}.</p>
            <p>El CV y la informacion personal no se publican en el sitio ni se almacenan en carpetas publicas. La recepcion definitiva por correo debe configurarse mediante variables de entorno del servidor.</p>
            <p>Este texto es una base editable y debe ser revisado por el equipo legal o administrativo antes de la publicacion final.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
