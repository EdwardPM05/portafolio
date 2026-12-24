export const ENLACES = {
  whatsapp: { es: "Hola Edward, vi tu portafolio y quiero conversar sobre un proyecto.", en: "Hi Edward, I saw your portfolio and would like to talk about a project." },
  linkedin: "https://www.linkedin.com/in/edward-pittman-medina-81b564274/",
  github: "https://github.com/EdwardPM05",
  cv: "/CV/Edward Pittman - CV.pdf",
};
export const wsp = (l) => `https://wa.me/51993964021?text=${encodeURIComponent(ENLACES.whatsapp[l])}`;

export const experiencia = [
  {
    empresa: "Nova Smart",
    libro: { logo: "/images/logos/nova.webp", tapa: "#15181f", tinta: "#ffffff", grosor: 0.29 },
    puesto: { es: "Desarrollador full stack", en: "Full stack developer" },
    fecha: { es: "Julio 2026 a la actualidad", en: "July 2026 to present" },
    puntos: {
      es: [
        "Fundé el área de Sistemas junto al equipo inicial y diseñé la arquitectura de la base de datos.",
        "Construí la app de la empresa, publicada en Google Play.",
        "Automaticé las tiendas con turnos, asistencia y pantalla de llamados.",
        "Hice el control de los celulares de los técnicos, y el bot y la bandeja de WhatsApp.",
        "Doy soporte técnico: diagnóstico, reparación y formateo de laptops y celulares.",
      ],
      en: [
        "Founded the Systems department with the initial team and designed the database architecture.",
        "Built the company app, published on Google Play.",
        "Automated the stores with queue tickets, attendance and a call screen.",
        "Built the technicians' phone management, plus the WhatsApp bot and inbox.",
        "Provide technical support: diagnosis, repair and reinstallation of laptops and phones.",
      ],
    },
    ids: ["novaapp", "tiendas", "mdm", "bandeja", "bot", "novaweb", "lineas"],
  },
  {
    empresa: "SIMA ISP",
    libro: { logo: "/images/logos/sima.webp", tapa: "#16284f", tinta: "#ffffff", grosor: 0.23 },
    puesto: { es: "Desarrollador full stack, freelance", en: "Full stack developer, freelance" },
    fecha: { es: "Marzo a junio de 2026", en: "March to June 2026" },
    puntos: {
      es: ["Co-desarrollé SIMATV, la app de televisión en vivo de la empresa, en Kotlin.", "Diseñé la gestión de listas de canales e integré la guía de programación.", "Optimicé la reproducción para televisores con hardware limitado.", "Terminó al entregar el proyecto."],
      en: ["Co-developed SIMATV, the company's live TV app, in Kotlin.", "Designed channel-list management and integrated the programme guide.", "Optimised playback for televisions with limited hardware.", "Ended when the project was delivered."],
    },
    ids: ["simatv"],
  },
  {
    empresa: "Goyo Motors",
    libro: { logo: "/images/logos/goyo.webp", tapa: "#eef1f5", tinta: "#04409a", grosor: 0.3 },
    puesto: { es: "Desarrollador full stack, freelance", en: "Full stack developer, freelance" },
    fecha: { es: "Julio 2025 a junio 2026", en: "July 2025 to June 2026" },
    puntos: {
      es: ["Lideré la digitalización de la empresa con un ERP multisucursal hecho desde cero.", "Desarrollé inventario por lotes, ventas, créditos, caja y auditoría.", "Agregué PDF, exportación a Excel y un panel analítico.", "Terminó al entregar el proyecto."],
      en: ["Led the company's digitalisation with a multi-branch ERP built from scratch.", "Developed batch inventory, sales, credit, cash register and auditing.", "Added PDFs, Excel export and an analytics dashboard.", "Ended when the project was delivered."],
    },
    ids: ["goyo"],
  },
];

const cr = (f) => `https://virtual.autonoma.edu.pe/ConstanciasRA/${f}.pdf`;
const img = (n, vertical = false) => ({ src: `/images/diplomas/${n}.webp`, vertical });
// Los mismos de LinkedIn. Los que llevan `img` están colgados en la pared.
export const certificados = [
  { t: { es: "Excelencia Autónoma", en: "Autónoma Excellence Award" }, f: { es: "Diciembre 2026", en: "December 2026" }, href: cr("W202612160131AEB2D"), img: img("excelencia") },
  { t: { es: "Finalista del Autónoma Challenge 2026", en: "Autónoma Challenge 2026 finalist" }, f: { es: "Julio 2026", en: "July 2026" }, href: cr("W20260719133149728"), img: img("challenge") },
  { t: { es: "Analista Programador", en: "Programmer Analyst" }, f: { es: "Noviembre 2025", en: "November 2025" }, href: cr("W20251112121CP4953"), img: img("analista", true) },
  { t: { es: "Microsoft Excel Profesional", en: "Microsoft Excel Professional" }, f: { es: "Junio 2025", en: "June 2025" }, href: cr("W20250622143169BE2"), img: img("excel", true) },
  { t: { es: "Congreso Internacional de Ingeniería y Arquitectura: IA aplicada", en: "International Engineering and Architecture Congress: applied AI" }, f: { es: "Junio 2023", en: "June 2023" }, href: cr("W20230621172181214"), img: img("congreso", true) },
  { t: { es: "Competencias digitales e inteligencia artificial", en: "Digital skills and artificial intelligence" }, f: { es: "Diciembre 2026", en: "December 2026" }, href: cr("W202612151941F8F43") },
  { t: { es: "Pensamiento crítico e innovación", en: "Critical thinking and innovation" }, f: { es: "Julio 2026", en: "July 2026" }, href: cr("W2026072310511DC1B") },
  { t: { es: "Autogestión y bienestar profesional", en: "Self-management and professional wellbeing" }, f: { es: "Julio 2026", en: "July 2026" }, href: cr("W20260722205181B6D") },
  { t: { es: "Habilidades digitales", en: "Digital skills certificate" }, f: { es: "Enero 2025", en: "January 2025" }, href: cr("W202501150701D078D") },
  { t: { es: "Webinar Internacional de Ingeniería de Sistemas e Ingeniería de Software", en: "International Systems and Software Engineering Webinar" }, f: { es: "Mayo 2023", en: "May 2023" }, href: cr("W202305301211CEFD4") },
];

export const ui = {
  titulo: { es: "Edward Pittman | Desarrollador mobile y full stack", en: "Edward Pittman | Mobile and full stack developer" },
  desc: { es: "Edward Pittman, desarrollador mobile y full stack en Lima. Entra a su mesa de trabajo y usa sus proyectos dentro de la pantalla.", en: "Edward Pittman, mobile and full stack developer in Lima. Step up to his desk and use his projects right on the screen." },
  navProy: { es: "Proyectos", en: "Projects" },
  navExp: { es: "Experiencia", en: "Experience" },
  navEst: { es: "Estudios", en: "Education" },
  navCon: { es: "Contacto", en: "Contact" },
  menu: { es: "Menú", en: "Menu" },
  aNoche: { es: "Cambiar a noche", en: "Switch to night" },
  aDia: { es: "Cambiar a día", en: "Switch to day" },
  rol: { es: "Construyo apps móviles y los sistemas que las sostienen.", en: "I build mobile apps and the systems behind them." },
  cv: { es: "Descargar CV", en: "Download CV (Spanish)" },
  wsp: { es: "Escribirme por WhatsApp", en: "Message me on WhatsApp" },
  enUso: { es: "En uso por una empresa", en: "In use by a company" },
  propio: { es: "Proyecto propio", en: "Personal project" },
  probar: { es: "Usar en la pantalla", en: "Use it on screen" },
  salir: { es: "Volver a la mesa", en: "Back to the desk" },
  pestana: { es: "Abrir en otra pestaña", en: "Open in a new tab" },
  prueba: { es: "Versión de muestra con datos inventados", en: "Sample version with made-up data" },
  real: { es: "Este es el sitio real", en: "This is the real site" },
  muestra: { es: "App completa, con datos de muestra", en: "Full app, with sample data (in Spanish)" },
  mas: { es: "Más detalles", en: "More details" },
  menos: { es: "Menos detalles", en: "Fewer details" },
  demo: { es: "Abrir demo", en: "Open demo" },
  codigo: { es: "Ver código", en: "View code" },
  npm: { es: "Ver en npm", en: "View on npm" },
  ant: { es: "Captura anterior", en: "Previous screenshot" },
  sig: { es: "Captura siguiente", en: "Next screenshot" },
  de: { es: "de", en: "of" },
  sinFotos: { es: "Sistema interno, sin capturas públicas", en: "Internal system, no public screenshots" },
  stackT: { es: "Mi teclado es mi stack", en: "My keyboard is my stack" },
  usadoEn: { es: "La usé en", en: "I used it in" },
  perfilT: { es: "De la idea a la tienda de apps", en: "From the idea to the app store" },
  perfilP: {
    es: [
      "Soy desarrollador mobile con experiencia full stack. Hago apps con React Native y Kotlin, junto con su backend y su base de datos.",
      "Llevo los proyectos de principio a fin: arquitectura, desarrollo, publicación y soporte a quienes los usan cada día.",
    ],
    en: [
      "I'm a mobile developer with full stack experience. I build apps with React Native and Kotlin, along with their backend and database.",
      "I take projects from start to finish: architecture, development, release and support for the people who use them every day.",
    ],
  },
  puedo: { es: "Puedo ayudarte con", en: "I can help you with" },
  servicios: {
    es: ["Apps para Android, tablets y Smart TV", "Sistemas de gestión y ERP a medida", "Bots de WhatsApp y automatización", "Sitios web y catálogos", "Control de equipos de una empresa", "Soporte técnico de laptops y celulares"],
    en: ["Apps for Android, tablets and Smart TVs", "Custom management systems and ERPs", "WhatsApp bots and automation", "Websites and catalogues", "Company device management", "Laptop and phone support"],
  },
  estT: { es: "Estudios y certificados", en: "Education and certificates" },
  uni: { es: "Ingeniería de Software", en: "Software Engineering" },
  uniD: { es: "Universidad Autónoma del Perú, desde marzo de 2023. También Inglés I y II.", en: "Universidad Autónoma del Perú, since March 2023. Also English I and II." },
  cierreT: { es: "Hay sitio en la mesa para tu proyecto.", en: "There's room on the desk for your project." },
  hora: { es: "En el reloj de mi pared son las", en: "The clock on my wall says" },
  cierreP: { es: "Estoy disponible para puestos y proyectos. Vivo en Lima y respondo por WhatsApp.", en: "I'm available for jobs and projects. I live in Lima and reply on WhatsApp." },
};
