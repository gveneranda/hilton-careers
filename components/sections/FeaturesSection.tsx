"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const amenities = [
  { title: "Piscina", image: "/images/gallery/amenity-pool-stream.jpg" },
  { title: "Gimnasio", image: "/images/gallery/amenity-01.jpg" },
  { title: "Salón de eventos", image: "/images/gallery/amenity-events-businessman.jpg" },
  { title: "Restaurante", image: "/images/gallery/amenity-15.jpg" },
  { title: "Bar", image: "/images/gallery/amenity-bar-couple-drink.jpg" },
  { title: "Spa", image: "/images/gallery/amenity-spa-massage.jpg" }
];

export function FeaturesSection() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const visibleAmenities = useMemo(
    () => [0, 1, 2].map((offset) => amenities[(active + offset) % amenities.length]),
    [active]
  );

  const next = (steps = 1) => {
    setActive((current) => (current + steps) % amenities.length);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (hovered !== null) return;
      next();
    }, 4200);

    return () => window.clearInterval(timer);
  }, [hovered]);

  const goToOffset = (offset: number) => {
    if (offset === 0) return;
    next(offset);
  };

  return (
    <section
      id="hotel"
      data-no-scroll-reveal
      className="bg-white text-[#2f2f2f]"
    >
      <div className="relative h-[80vh] w-screen overflow-hidden bg-[#111111] shadow-[0_28px_70px_rgba(0,0,0,.14)]">
        <div className="grid h-full grid-cols-[50%_30%_20%] overflow-hidden">
          {visibleAmenities.map((amenity, index) => (
            <button
              type="button"
              key={`${amenity.title}-${active}-${index}`}
              className="amenity-panel group relative h-full overflow-hidden text-left"
              onClick={() => goToOffset(index)}
              onMouseEnter={() => setHovered(index)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(index)}
              onBlur={() => setHovered(null)}
              aria-label={index === 0 ? amenity.title : `Ver ${amenity.title}`}
            >
              <div className="relative h-full w-full bg-[#b7b7b7]">
                <Image
                  src={amenity.image}
                  alt={amenity.title}
                  fill
                  sizes="60vw"
                  draggable={false}
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.025]"
                />
                <div className={`absolute inset-0 transition-colors duration-500 ${index === 0 ? "bg-black/18" : "bg-black/34 group-hover:bg-black/26"}`} />
              </div>
              <h3 className={`absolute bottom-8 text-3xl font-semibold tracking-normal text-white transition duration-500 md:bottom-12 ${index === 0 ? "left-8 md:left-12 md:text-5xl" : "left-5 md:left-7 md:text-4xl"}`}>
                {amenity.title}
              </h3>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="focus-ring absolute right-6 top-1/2 z-10 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-white/14 text-white backdrop-blur transition hover:bg-white hover:text-black"
          onClick={() => next()}
          aria-label="Deslizar galeria"
        >
          <ArrowRight size={24} strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
