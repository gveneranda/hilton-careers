import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { NewsletterSignup } from "@/components/forms/NewsletterSignup";

export function Footer() {
  return (
    <>
      <NewsletterSignup />
      <footer className="border-t border-[var(--color-border)] bg-transparent py-14 text-[var(--color-text)]">
        <div className="container grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="relative h-14 w-[154px] overflow-hidden">
                <Image src="/images/logo-hgi.png" alt="Hilton Garden Inn" fill sizes="154px" className="object-contain" />
              </span>
              <div>
                <p className="font-semibold">San Lorenzo Chico</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase text-[var(--color-text-muted)]">Navegacion</h2>
            <div className="grid gap-3 text-sm">
              {siteConfig.nav.map((item) => (
                <Link key={item.href} href={`/${item.href}`} className="transition hover:text-[var(--color-primary)]">
                  {item.label}
                </Link>
              ))}
              <Link href="/politica-de-privacidad" className="transition hover:text-[var(--color-primary)]">
                Politica de privacidad
              </Link>
              <a href="#" className="transition hover:text-[var(--color-primary)]">
                Terminos y condiciones
              </a>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase text-[var(--color-text-muted)]">Contacto</h2>
            <div className="grid gap-3 text-sm text-[var(--color-text-muted)]">
              <p className="flex gap-2"><Mail size={17} /> {siteConfig.contactEmail}</p>
              <p className="flex gap-2"><Mail size={17} /> {siteConfig.jobsEmail}</p>
              <p className="flex gap-2"><MapPin size={17} /> {siteConfig.address}</p>
            </div>
          </div>
        </div>
        <div className="container mt-10 border-t border-[var(--color-border)] pt-6 text-sm text-[var(--color-text-muted)]">
          © {new Date().getFullYear()} {siteConfig.name}. Todos los derechos reservados.
        </div>
      </footer>
    </>
  );
}
