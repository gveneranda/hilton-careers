"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateScrolled = () => setScrolled(window.scrollY > 40);
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolled);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-[padding] duration-300 ease-out ${scrolled ? "pt-3" : "pt-4"}`}>
      <div className={`container flex items-center justify-between gap-4 rounded-full border border-white/70 bg-[rgba(248,246,243,0.82)] px-4 shadow-[0_10px_40px_rgba(0,0,0,.05)] backdrop-blur-md transition-[height,padding] duration-300 ease-out md:px-6 ${scrolled ? "h-[54px]" : "h-[72px]"}`}>
        <Link href="/#inicio" className="focus-ring flex items-center gap-3 rounded-full">
          <span className={`relative overflow-hidden transition-[height,width] duration-300 ease-out ${scrolled ? "h-9 w-[104px]" : "h-12 w-[132px]"}`}>
            <Image src="/images/logo-hgi.png" alt="Hilton Garden Inn" fill sizes="132px" className="object-contain" priority />
          </span>
          <span className={`hidden font-semibold text-[var(--color-text-muted)] transition-[font-size] duration-300 ease-out xl:block ${scrolled ? "text-xs" : "text-sm"}`}>
            San Lorenzo Chico
          </span>
        </Link>

        <nav aria-label="Navegacion principal" className="hidden items-center gap-6 lg:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={`/${item.href}`}
              className="focus-ring rounded-full px-1 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-primary)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/#postulacion"
            className={`focus-ring editorial-button button-dark font-medium transition-[min-height,padding,font-size] duration-300 ease-out ${scrolled ? "min-h-8 px-4 py-1 text-xs" : "px-6 py-3 text-sm"}`}
          >
            Enviar CV
          </Link>
        </div>

        <button
          type="button"
          className={`focus-ring grid place-items-center rounded-full border border-[var(--color-border)] bg-white transition-[height,width] duration-300 ease-out lg:hidden ${scrolled ? "h-10 w-10" : "h-12 w-12"}`}
          aria-label={open ? "Cerrar menu" : "Abrir menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open ? (
        <div className="container mt-3 rounded-[28px] border border-white/70 bg-[var(--color-card)] p-3 shadow-[var(--shadow-card)] lg:hidden">
          <nav className="flex flex-col py-2" aria-label="Navegacion mobile">
            {siteConfig.nav.map((item) => (
              <Link
                key={item.href}
                href={`/${item.href}`}
                className="focus-ring rounded-full px-5 py-3 font-medium"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#postulacion"
              className="focus-ring editorial-button button-dark mt-3 px-5 py-3 text-center font-medium"
              onClick={() => setOpen(false)}
            >
              Enviar CV
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
