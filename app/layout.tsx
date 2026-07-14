import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollAnimations } from "@/components/layout/ScrollAnimations";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap"
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dominio.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Hilton Garden Inn San Lorenzo Chico | Salta",
    template: "%s | Hilton Garden Inn San Lorenzo Chico"
  },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Hilton Garden Inn San Lorenzo Chico | Salta",
    description: siteConfig.description,
    url: siteUrl,
    siteName: siteConfig.name,
    locale: "es_AR",
    type: "website",
    images: [{ url: "/images/hero-01.jpg", width: 1200, height: 675 }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Hilton Garden Inn San Lorenzo Chico | Salta",
    description: siteConfig.description,
    images: ["/images/hero-01.jpg"]
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: siteConfig.name,
    description: siteConfig.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: "San Lorenzo Chico",
      addressRegion: "Salta",
      addressCountry: "AR"
    },
    url: siteUrl
  };

  return (
    <html lang="es-AR">
      <body className={manrope.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ScrollAnimations />
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
