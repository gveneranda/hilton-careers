"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

export function GallerySlider() {
  const images = siteConfig.galleryImages;
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") setActive((value) => (value + 1) % images.length);
      if (event.key === "ArrowLeft") setActive((value) => (value - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length]);

  const next = () => setActive((value) => (value + 1) % images.length);
  const prev = () => setActive((value) => (value - 1 + images.length) % images.length);

  return (
    <section id="galeria" className="section">
      <div className="container">
        <div className="mx-auto">
          <div className="relative overflow-hidden rounded-[40px] bg-[var(--color-primary)] shadow-[var(--shadow-card)]">
            <button type="button" onClick={() => setLightbox(true)} className="focus-ring relative block aspect-[16/9] w-full text-left">
              <Image src={images[active].src} alt={images[active].alt} fill sizes="(min-width: 1320px) 1320px, calc(100vw - 112px)" className="object-cover" />
            </button>
            <button className="focus-ring absolute left-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[var(--color-primary)]" onClick={prev} aria-label="Imagen anterior">
              <ChevronLeft />
            </button>
            <button className="focus-ring absolute right-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[var(--color-primary)]" onClick={next} aria-label="Imagen siguiente">
              <ChevronRight />
            </button>
          </div>

          <div className="mt-5 hidden grid-cols-5 gap-4 md:grid">
            {images.map((image, index) => (
              <button key={image.src} className={`focus-ring relative aspect-[16/9] overflow-hidden rounded-[24px] border-2 ${index === active ? "border-[var(--color-primary)]" : "border-transparent"}`} onClick={() => setActive(index)}>
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1320px) 250px, 18vw" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {lightbox ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-black/88 p-4" role="dialog" aria-modal="true" aria-label="Galeria ampliada">
          <button className="focus-ring absolute right-5 top-5 grid h-12 w-12 place-items-center rounded-full bg-white text-[var(--color-primary)]" onClick={() => setLightbox(false)} aria-label="Cerrar galeria">
            <X />
          </button>
          <button className="focus-ring absolute left-5 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-[var(--color-primary)]" onClick={prev} aria-label="Imagen anterior">
            <ChevronLeft />
          </button>
          <Image src={images[active].src} alt={images[active].alt} width={1400} height={788} className="max-h-[82vh] w-auto rounded-[28px] object-contain" />
          <button className="focus-ring absolute right-5 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white text-[var(--color-primary)]" onClick={next} aria-label="Imagen siguiente">
            <ChevronRight />
          </button>
        </div>
      ) : null}
    </section>
  );
}
