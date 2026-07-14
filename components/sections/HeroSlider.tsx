"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";

export function HeroSlider() {
  const [active, setActive] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);
  const images = siteConfig.heroImages;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % images.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [images.length]);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    let animationFrame = 0;
    const updateOpacity = () => {
      const fadeDistance = window.innerHeight * 0.48;
      const progress = Math.min(window.scrollY / fadeDistance, 1);
      content.style.opacity = String(1 - progress);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(updateOpacity);
    };

    updateOpacity();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const go = (index: number) => {
    setActive((index + images.length) % images.length);
  };

  return (
    <section id="inicio" className="sticky top-0 z-0 min-h-[760px] overflow-hidden bg-[var(--color-primary)] text-white md:min-h-screen">
      {images.map((image, index) => (
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          fill
          priority={index === 0}
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${index === active ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div className="absolute inset-0 bg-black/45" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.58),rgba(0,0,0,.28),rgba(0,0,0,.16))]" />

      <div className="container relative z-10 flex min-h-[760px] items-center pt-24 md:min-h-screen md:pt-28">
        <div ref={contentRef} className="max-w-[820px] py-16 transition-opacity duration-100 will-change-opacity">
          <p className="mb-5 text-sm font-medium uppercase text-white/78">
            {siteConfig.eyebrow}
          </p>
          <h1 className="max-w-[820px] text-5xl font-bold leading-none text-white sm:text-6xl md:text-7xl">
            Hilton Garden Inn <span className="block">San Lorenzo Chico</span>
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-white/88 md:text-xl">
            A minutos del aeropuerto, del centro de la ciudad y de los principales polos comerciales y corporativos, Hilton Garden Inn Salta ofrece una experiencia pensada para quienes valoran su tiempo sin renunciar al confort y la calidad.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <Link className="focus-ring editorial-button button-light-solid px-7 py-4 text-center font-medium" href="#hotel">
              Conocer el hotel
            </Link>
            <Link className="focus-ring editorial-button button-ghost-dark px-7 py-4 text-center font-medium backdrop-blur" href="#trabaja">
              Trabaja con nosotros
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-full bg-white/25 p-1.5 backdrop-blur">
        {images.map((image, index) => (
          <button
            key={image.src}
            className="focus-ring grid h-9 w-9 place-items-center rounded-full"
            aria-label={`Ver imagen ${index + 1}`}
            onClick={() => go(index)}
          >
            <span className={`h-2 rounded-full transition-all ${index === active ? "w-7 bg-white" : "w-2 bg-white/55"}`} />
          </button>
        ))}
      </div>
      <div className="absolute bottom-8 right-8 z-20 hidden items-center gap-5 md:flex">
        <button className="focus-ring text-white transition hover:text-white/70" aria-label="Imagen anterior" onClick={() => go(active - 1)}>
          <ChevronLeft size={30} strokeWidth={1.8} />
        </button>
        <button className="focus-ring text-white transition hover:text-white/70" aria-label="Imagen siguiente" onClick={() => go(active + 1)}>
          <ChevronRight size={30} strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
