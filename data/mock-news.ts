export type NewsPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  category: string;
  image: string;
};

export const mockNews: NewsPost[] = [
  {
    id: 1,
    slug: "hilton-garden-inn-llega-a-san-lorenzo-chico",
    title: "Hilton Garden Inn llega a San Lorenzo Chico",
    excerpt:
      "Una propuesta pensada para sumar alojamiento, gastronomia y encuentros en un entorno en crecimiento.",
    content:
      "<p>El proyecto buscara combinar estandares internacionales de hospitalidad con la identidad local de Salta y San Lorenzo Chico.</p><p>La web reunira informacion institucional, novedades y canales de contacto actualizados.</p>",
    date: "2026-07-01",
    category: "Institucional",
    image: "/images/hero-02.jpg"
  },
  {
    id: 2,
    slug: "comenzamos-una-nueva-etapa-del-proyecto",
    title: "Comenzamos una nueva etapa del proyecto",
    excerpt:
      "El desarrollo avanza con nuevas instancias de planificacion, obra y coordinacion operativa.",
    content:
      "<p>Hilton Garden Inn San Lorenzo Chico continua avanzando como una nueva propuesta de hospitalidad para Salta. Esta etapa permite ordenar prioridades, preparar futuras comunicaciones y acercar informacion clara a la comunidad.</p><p>El sitio funcionara como canal oficial para novedades del proyecto, avances y oportunidades laborales.</p>",
    date: "2026-06-24",
    category: "Avances de obra",
    image: "/images/hero-01.jpg"
  },
  {
    id: 3,
    slug: "avances-de-obra",
    title: "Avances de obra",
    excerpt:
      "Compartiremos actualizaciones visuales y novedades del desarrollo a medida que esten disponibles.",
    content:
      "<p>Este espacio reunira imagenes, comunicados y novedades vinculadas al avance del hotel.</p>",
    date: "2026-06-12",
    category: "Avances de obra",
    image: "/images/hero-03.jpg"
  },
  {
    id: 4,
    slug: "proximamente-abriremos-busquedas-laborales",
    title: "Proximamente abriremos busquedas laborales",
    excerpt:
      "Las oportunidades se iran habilitando de acuerdo con las diferentes etapas del proyecto.",
    content:
      "<p>Quienes deseen formar parte del futuro equipo podran enviar su perfil desde el formulario de postulacion.</p><p>Las busquedas especificas seran comunicadas oportunamente desde este sitio.</p>",
    date: "2026-05-30",
    category: "Busquedas laborales",
    image: "/images/hero-04.jpg"
  },
  {
    id: 5,
    slug: "un-nuevo-espacio-de-hospitalidad-para-salta",
    title: "Un nuevo espacio de hospitalidad para Salta",
    excerpt:
      "El hotel sumara una propuesta moderna, calida y conectada con el crecimiento de San Lorenzo Chico.",
    content:
      "<p>El proyecto esta pensado como un nuevo punto de encuentro para huespedes, visitantes y la comunidad local.</p>",
    date: "2026-05-18",
    category: "Novedades",
    image: "/images/hero-05.jpg"
  }
];
