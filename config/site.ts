export const siteConfig = {
  name: "Hilton Garden Inn San Lorenzo Chico",
  shortName: "HGI San Lorenzo Chico",
  eyebrow: "Próxima apertura",
  description:
    "Conoce el proyecto Hilton Garden Inn San Lorenzo Chico, sus novedades y las oportunidades para formar parte de su futuro equipo.",
  projectStatus: "Sitio informativo del proyecto actualmente en desarrollo.",
  locationLabel: "San Lorenzo Chico · Salta, Argentina",
  address: "[UBICACION DEL HOTEL]",
  mapUrl: "https://www.google.com/maps/search/?api=1&query=-24.795772575457832,-65.48405290674759",
  mapEmbedUrl: "https://www.google.com/maps?q=-24.795772575457832,-65.48405290674759&z=16&output=embed",
  phone: "[TELEFONO]",
  contactEmail: "[EMAIL INSTITUCIONAL]",
  jobsEmail: "[EMAIL DE RECURSOS HUMANOS]",
  social: {
    instagram: "[INSTAGRAM]",
    linkedin: "[LINKEDIN]"
  },
  nav: [
    { label: "Home", href: "#inicio" },
    { label: "El Hotel", href: "#hotel" },
    { label: "Trabajá con nosotros", href: "#trabaja" },
    { label: "Novedades", href: "#noticias" },
    { label: "Contacto", href: "#contacto" }
  ],
  heroImages: [
    {
      src: "/images/hero-01.jpg",
      alt: "Render del proyecto Hilton Garden Inn San Lorenzo Chico"
    },
    {
      src: "/images/hero-02.jpg",
      alt: "Render arquitectonico del hotel"
    },
    {
      src: "/images/hero-03.jpg",
      alt: "Render de instalaciones del hotel"
    },
    {
      src: "/images/hero-04.jpg",
      alt: "Render de espacios del proyecto hotelero"
    },
    {
      src: "/images/hero-05.jpg",
      alt: "Render de avance visual del futuro hotel"
    }
  ],
  galleryImages: [
    {
      src: "/images/gallery/render-01.jpg",
      alt: "Vista exterior del proyecto",
      category: "Exterior"
    },
    {
      src: "/images/gallery/render-02.jpg",
      alt: "Lobby e instalaciones comunes",
      category: "Espacios comunes"
    },
    {
      src: "/images/gallery/render-03.jpg",
      alt: "Gastronomia y eventos",
      category: "Gastronomia"
    },
    {
      src: "/images/gallery/render-04.jpg",
      alt: "Render de instalaciones del hotel",
      category: "Instalaciones"
    },
    {
      src: "/images/gallery/render-05.jpg",
      alt: "Render del proyecto y avances",
      category: "Avances"
    }
  ],
  jobAreas: [
    "Recepcion",
    "Gastronomia",
    "Cocina",
    "Housekeeping",
    "Mantenimiento",
    "Administracion",
    "Comercial y eventos",
    "Recursos Humanos",
    "Seguridad",
    "Otras areas"
  ],
  maxCvSizeMb: 5,
  newsPerPage: 9
};

export type SiteConfig = typeof siteConfig;
