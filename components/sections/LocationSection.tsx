import { ExternalLink } from "lucide-react";
import Image from "next/image";
import { siteConfig } from "@/config/site";

export function LocationSection() {
  return (
    <section id="contacto" className="relative min-h-[100svh] overflow-hidden bg-[var(--color-card-secondary)]">
      <iframe
        title="Ubicacion Hilton Garden Inn San Lorenzo Chico"
        src={siteConfig.mapEmbedUrl}
        className="absolute inset-0 h-full w-full border-0 grayscale"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-full">
        <div className="relative h-20 w-20 rotate-[-45deg] rounded-[50%_50%_50%_0] bg-white p-3 shadow-[0_18px_45px_rgba(0,0,0,0.28)] ring-1 ring-black/10">
          <div className="grid h-full w-full rotate-45 place-items-center overflow-hidden rounded-full bg-white">
            <Image src="/images/logo-hgi.png" alt="Hilton Garden Inn" width={62} height={34} className="h-auto w-[62px] object-contain" />
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-10 flex justify-center px-5">
        <a
          href={siteConfig.mapUrl}
          target="_blank"
          rel="noreferrer"
          className="focus-ring editorial-button button-dark pointer-events-auto items-center gap-2 px-7 py-4 font-medium"
        >
          Compartir ubicación y cómo llegar <ExternalLink size={18} />
        </a>
      </div>
    </section>
  );
}
