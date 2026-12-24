// Cada tecla: [nombre, { es, en }, proyectos donde se usó]
const k = (n, es, en, ids = []) => {
  const nombre = typeof n === "string" ? { es: n, en: n } : n;
  return { n: nombre, d: { es, en }, ids, logos: (LOGOS[nombre.en] ?? []).map((l) => `/images/stack/${l}.svg`) };
};
// Logos de cada tecnología, en public/images/stack.
const LOGOS = {
  React: ["react"], TypeScript: ["typescript"], JavaScript: ["javascript"], "Next.js": ["nextjs"], Astro: ["astro"], Tailwind: ["tailwind"], HTML: ["html"], CSS: ["css"],
  "WhatsApp bots": ["whatsapp"], "Edge Functions": ["supabase"], "Gemini, Groq, Ollama": ["gemini", "ollama"], "Chrome extensions": ["chrome"], "Node CLIs": ["node"], OCR: ["ocr"],
  "Node.js": ["node"], Supabase: ["supabase"], PostgreSQL: ["postgresql"], Firebase: ["firebase"], "SQL Server": ["sqlserver"], MySQL: ["mysql"], Python: ["python"], "C# / .NET": ["csharp"],
  Kotlin: ["kotlin"], Java: ["java"], "Expo / React Native": ["expo", "react"], "Android SDK": ["android"], "Device Owner (MDM)": ["mdm"], "Google Play": ["googleplay"], ExoPlayer: ["video"], Unity: ["unity"],
  Git: ["git"], GitHub: ["github"], npm: ["npm"], Vercel: ["vercel"], Figma: ["figma"], "VS Code": ["vscode"], "Visual Studio": ["visualstudio"], IntelliJ: ["intellij"],
};

export const capas = [
  {
    capa: { es: "Frontend", en: "Frontend" },
    d: { es: "Lo que la gente ve y toca en el navegador: paneles, catálogos y sitios que se adaptan a cualquier pantalla.", en: "What people see and touch in the browser: panels, catalogues and sites that adapt to any screen." },
    teclas: [
      k("React", "Mi base para paneles y sistemas con mucha interacción: componentes, estado y datos en tiempo real.", "My base for panels and highly interactive systems: components, state and real-time data.", ["goyo", "bandeja", "qhawana", "elixir", "formblaster", "hornada", "alpase"]),
      k("TypeScript", "Lo uso en casi todo lo nuevo: los tipos atrapan errores antes de que lleguen a quien usa la app.", "I use it in almost everything new: types catch mistakes before they reach the person using the app.", ["novaapp", "novaweb", "mikhuna", "qhawana", "ayni", "formblaster", "hornada", "alpase", "luz", "anden"]),
      k("JavaScript", "Extensiones de Chrome, herramientas de terminal y sitios sin framework.", "Chrome extensions, command-line tools and framework-free sites.", ["fastdata", "lineas", "consulta", "vetpage"]),
      k("Next.js", "Rutas, servidor y despliegue en un solo proyecto. Con él hice un ERP completo.", "Routing, server and deployment in one project. I built a full ERP with it.", ["goyo", "formblaster"]),
      k("Astro", "Para sitios que deben cargar al instante y aparecer bien en buscadores.", "For sites that must load instantly and do well in search engines.", ["novaweb", "elixir", "luz"]),
      k("Tailwind", "Estilos rápidos y consistentes cuando el proyecto tiene muchas vistas.", "Fast, consistent styling when a project has many views.", ["elixir"]),
      k("HTML", "Estructura con sentido: formularios que se entienden y funcionan con teclado.", "Meaningful structure: forms that make sense and work with a keyboard.", ["vetpage", "novaweb"]),
      k("CSS", "Diseño adaptable, animación y detalle fino. Este sitio no usa ninguna librería de estilos.", "Responsive layout, animation and fine detail. This site uses no styling library.", ["novaweb", "vetpage", "luz"]),
    ],
  },
  {
    capa: { es: "Automatización", en: "Automation" },
    d: { es: "Quitar trabajo repetido: que un programa responda, lea, clasifique o llene lo que antes hacía una persona.", en: "Removing repetitive work: letting a program reply, read, sort or fill in what a person used to do." },
    teclas: [
      k({ es: "Bots de WhatsApp", en: "WhatsApp bots" }, "Con la API oficial de Meta: captan clientes, validan sus datos y los pasan a un asesor.", "On Meta's official API: they capture leads, validate their details and hand them to an agent.", ["bot", "bandeja"]),
      k("Edge Functions", "Funciones pequeñas junto a la base de datos, para mensajes, avisos y tareas del MDM.", "Small functions next to the database, for messages, alerts and MDM tasks.", ["mdm", "bandeja"]),
      k("Gemini, Groq, Ollama", "IA con límites claros: elige entre datos reales y nunca inventa el resultado.", "AI with clear limits: it chooses among real data and never makes up the result.", ["mikhuna", "limpiador"]),
      k({ es: "Extensiones de Chrome", en: "Chrome extensions" }, "Con Manifest V3, para acelerar el trabajo dentro de páginas que ya se usan.", "With Manifest V3, to speed up work inside pages people already use.", ["fastdata", "lineas"]),
      k({ es: "CLIs con Node", en: "Node CLIs" }, "Herramientas de terminal que publiqué en npm y que yo mismo uso a diario.", "Command-line tools I published on npm and use every day myself.", ["gracias", "controlports"]),
      k("OCR", "Tesseract.js en el navegador: lee el número de línea de una foto sin enviarla a ningún servidor.", "Tesseract.js in the browser: it reads a line number from a photo without sending it to any server.", ["lineas"]),
    ],
  },
  {
    capa: { es: "Backend y datos", en: "Backend and data" },
    d: { es: "Lo que no se ve pero sostiene todo: bases de datos, permisos, reglas de negocio e integraciones.", en: "What you don't see but holds everything up: databases, permissions, business rules and integrations." },
    teclas: [
      k("Node.js", "APIs con Express, funciones serverless y herramientas de terminal.", "APIs with Express, serverless functions and command-line tools.", ["qhawana", "gracias", "controlports", "alpase"]),
      k("Supabase", "Autenticación, archivos, tiempo real y permisos por fila sobre PostgreSQL.", "Authentication, files, real time and row-level permissions on PostgreSQL.", ["novaapp", "mdm", "bandeja", "bot", "mikhuna"]),
      k("PostgreSQL", "Diseño de tablas, relaciones y permisos para sistemas con varias áreas.", "Table design, relations and permissions for systems with several departments.", ["tiendas", "novaapp"]),
      k("Firebase", "Firestore para datos en vivo; en Goyo Motors, una base independiente por sede.", "Firestore for live data; at Goyo Motors, a separate database per branch.", ["goyo", "ayni", "rescuemal", "consulta"]),
      k("SQL Server", "Modelo de datos y procedimientos para sistemas de escritorio y web en .NET.", "Data modelling and procedures for .NET desktop and web systems.", ["vetsistema"]),
      k("MySQL", "Bases relacionales para proyectos web.", "Relational databases for web projects."),
      k("Python", "Bots, automatización y programas de escritorio para Windows.", "Bots, automation and Windows desktop programs.", ["bot", "limpiador"]),
      k("C# / .NET", "Aplicaciones web con ASP.NET y la base de mis juegos en Unity.", "Web applications with ASP.NET, and the base of my Unity games.", ["vetsistema"]),
    ],
  },
  {
    capa: { es: "Mobile y TV", en: "Mobile and TV" },
    d: { es: "Apps para celulares, tablets y televisores, desde la primera pantalla hasta su publicación.", en: "Apps for phones, tablets and televisions, from the first screen to release." },
    teclas: [
      k("Kotlin", "Android nativo: televisión en vivo, control de equipos y modo quiosco.", "Native Android: live TV, device management and kiosk mode.", ["simatv", "mdm", "tiendas", "rescuemal"]),
      k("Java", "Android y lógica de aplicación.", "Android and application logic.", ["rescuemal"]),
      k("Expo / React Native", "Una sola base de código para la app, con compilaciones en EAS y actualizaciones a distancia.", "A single codebase for the app, with EAS builds and remote updates.", ["novaapp", "mikhuna", "ayni", "tiendas"]),
      k("Android SDK", "Servicios en segundo plano, ubicación, cámara y permisos del sistema.", "Background services, location, camera and system permissions.", ["mdm", "tiendas", "rescuemal"]),
      k("Device Owner (MDM)", "El nivel más alto de control en Android: bloquear ajustes, fijar apps y aplicar políticas.", "Android's highest level of control: locking settings, pinning apps and enforcing policy.", ["mdm", "tiendas"]),
      k("Google Play", "Publicación, versiones de prueba y actualizaciones de una app real.", "Release, test tracks and updates of a real app.", ["novaapp"]),
      k("ExoPlayer", "Video en vivo HLS y DASH, estable incluso en televisores modestos.", "Live HLS and DASH video, stable even on modest televisions.", ["simatv"]),
      k("Unity", "Juegos 2D y 3D y escenas de realidad virtual.", "2D and 3D games and virtual reality scenes."),
    ],
  },
  {
    capa: { es: "Herramientas y despliegue", en: "Tools and deployment" },
    d: { es: "Con lo que ordeno el trabajo, diseño las pantallas y pongo los proyectos en línea.", en: "What I use to organise work, design screens and put projects online." },
    teclas: [
      k("Git", "Historial limpio y cambios pequeños. Hasta hice una herramienta para agilizarlo.", "Clean history and small changes. I even built a tool to speed it up.", ["gracias"]),
      k("GitHub", "Repositorios, versiones publicadas y descargas de mis programas.", "Repositories, releases and downloads for my programs.", ["gracias", "limpiador", "hornada", "alpase", "luz"]),
      k("npm", "Dos paquetes propios publicados y listos para instalar.", "Two of my own packages published and ready to install.", ["gracias", "controlports"]),
      k("Vercel", "Despliegue de sitios, paneles y funciones serverless.", "Deployment of sites, panels and serverless functions.", ["qhawana", "goyo", "mdm", "consulta"]),
      k("Figma", "Pantallas y flujos antes de escribir código.", "Screens and flows before writing code."),
      k("VS Code", "Mi editor de todos los días.", "My everyday editor."),
      k("Visual Studio", "Para proyectos de C# y .NET.", "For C# and .NET projects.", ["vetsistema"]),
      k("IntelliJ", "Para Java y Kotlin.", "For Java and Kotlin.", ["rescuemal"]),
    ],
  },
];
