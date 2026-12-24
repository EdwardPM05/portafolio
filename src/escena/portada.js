// Lo que se ve en los equipos mientras la mesa está completa: un editor que escribe quién soy y un celular bloqueado.
const MONO = '"Cascadia Code", "JetBrains Mono", Consolas, Menlo, monospace';
const TIPO = '"Schibsted Grotesk", sans-serif';
const C = { fondo: "#0e1a38", barra: "#0a1329", gris: "#6c80b3", linea: "#3a4d82", clave: "#8fb4ff", texto: "#ffcf8c", palabra: "#ff9d85", base: "#e6edfb", ok: "#7fdcab" };

const TEXTO = {
  es: {
    codigo: [
      [["// quién está detrás de esta mesa", C.gris]],
      [["const ", C.palabra], ["edward", C.base], [" = {", C.gris]],
      ["rol", '"mobile y full stack"'],
      ["ciudad", '"Lima, Perú"'],
      ["hago", '["apps", "ERP", "bots", "Smart TV"]'],
      ["stack", '["Kotlin", "React Native", "Next.js"]'],
      ["empresas", '["Nova Smart", "SIMA", "Goyo Motors"]'],
      ["disponible", "true"],
      [["};", C.gris]],
      [],
      [["await ", C.palabra], ["edward", C.base], [".construir(", C.clave], ["tuIdea", C.texto], [");", C.gris]],
    ],
    pasos: ["diseño", "base de datos", "app", "publicada"],
    avisos: [["Disponible", "Puestos y proyectos"], ["GitHub", "EdwardPM05"]],
    lugar: "Lima, Perú",
    local: "es-PE",
  },
  en: {
    codigo: [
      [["// who is behind this desk", C.gris]],
      [["const ", C.palabra], ["edward", C.base], [" = {", C.gris]],
      ["role", '"mobile and full stack"'],
      ["city", '"Lima, Peru"'],
      ["builds", '["apps", "ERPs", "bots", "Smart TV"]'],
      ["stack", '["Kotlin", "React Native", "Next.js"]'],
      ["companies", '["Nova Smart", "SIMA", "Goyo Motors"]'],
      ["available", "true"],
      [["};", C.gris]],
      [],
      [["await ", C.palabra], ["edward", C.base], [".build(", C.clave], ["yourIdea", C.texto], [");", C.gris]],
    ],
    pasos: ["design", "database", "app", "released"],
    avisos: [["Available", "Jobs and projects"], ["GitHub", "EdwardPM05"]],
    lugar: "Lima, Peru",
    local: "en-US",
  },
};
// Las propiedades se escriben cortas arriba y aquí se les pone color.
const trozos = (l) => (typeof l[0] === "string" ? [["  " + l[0], C.clave], [": ", C.gris], [l[1], l[1] === "true" ? C.palabra : C.texto], [",", C.gris]] : l);

export function codigo(idioma) {
  const { codigo: fuente, pasos } = TEXTO[idioma];
  const lineas = fuente.map(trozos);
  const total = lineas.reduce((s, l) => s + l.reduce((n, [x]) => n + x.length, 0) + 4, 0);
  const VEL = 46; // letras por segundo
  return (g, c, t) => {
    const { width: W, height: H } = c;
    g.textAlign = "left";
    g.textBaseline = "alphabetic";
    g.fillStyle = C.fondo;
    g.fillRect(0, 0, W, H);
    g.fillStyle = C.barra;
    g.fillRect(0, 0, W, 62);
    g.fillStyle = C.fondo;
    g.fillRect(0, 0, 268, 62);
    g.fillStyle = "#2b57ad";
    g.fillRect(0, 0, 268, 5);
    g.font = `500 28px ${MONO}`;
    g.fillStyle = C.base;
    g.fillText("edward.ts", 52, 42);

    let quedan = Math.floor(t * VEL);
    const lista = quedan >= total;
    let cx = 100;
    let cy = 0;
    lineas.forEach((l, i) => {
      const y = 122 + i * 47;
      if (quedan <= 0 && i) return;
      g.font = `500 26px ${MONO}`;
      g.fillStyle = C.linea;
      g.textAlign = "right";
      g.fillText(i + 1, 66, y);
      g.textAlign = "left";
      g.font = `500 33px ${MONO}`;
      let x = 100;
      for (const [s, color] of l) {
        const ver = s.slice(0, Math.max(0, quedan));
        g.fillStyle = color;
        g.fillText(ver, x, y);
        x += g.measureText(ver).width;
        quedan -= s.length;
      }
      cx = x;
      cy = y;
      quedan -= 4; // pausa al final de cada línea
    });
    if (!lista || t % 1.1 < 0.6) {
      g.fillStyle = C.clave;
      g.fillRect(cx + 4, cy - 28, 4, 36);
    }
    // Terminal: aparece cuando se termina de escribir
    const T = t - total / VEL - 0.4;
    g.fillStyle = C.barra;
    g.fillRect(0, H - 134, W, 134);
    g.font = `500 28px ${MONO}`;
    g.fillStyle = C.gris;
    g.fillText("$ npm run idea", 32, H - 84);
    let x = 32;
    pasos.forEach((p, i) => {
      if (T < 0.3 + i * 0.7) return;
      g.fillStyle = C.ok;
      g.fillText("✓", x, H - 34);
      g.fillStyle = C.base;
      g.fillText(p, x + 32, H - 34);
      x += 32 + g.measureText(p).width + 46;
    });
    // Con todo escrito solo parpadea el cursor.
    if (T > 0.4 + pasos.length * 0.7) return t % 1.1 < 0.6 ? 0.601 - (t % 1.1) : 1.101 - (t % 1.1);
  };
}

export function bloqueo(idioma) {
  const { avisos, lugar, local } = TEXTO[idioma];
  const hora = new Intl.DateTimeFormat(local, { hour: "numeric", minute: "2-digit", hour12: false, timeZone: "America/Lima" });
  const dia = new Intl.DateTimeFormat(local, { weekday: "long", day: "numeric", month: "long", timeZone: "America/Lima" });
  return (g, c, t) => {
    const { width: W, height: H } = c;
    const ahora = new Date();
    g.fillStyle = "#16306b";
    g.fillRect(0, 0, W, H);
    // Monograma enorme, como fondo de pantalla
    g.fillStyle = "#1d3c82";
    g.textAlign = "center";
    g.textBaseline = "alphabetic";
    g.font = `850 620px ${TIPO}`;
    g.fillText("EP", W / 2, H * 0.74);
    g.fillStyle = "#ffffff";
    g.font = `850 176px ${TIPO}`;
    g.fillText(hora.format(ahora), W / 2, H * 0.27);
    g.font = `600 34px ${TIPO}`;
    g.fillStyle = "#c6d6fb";
    g.fillText(dia.format(ahora), W / 2, H * 0.15);
    g.fillText(lugar, W / 2, H * 0.315);
    avisos.forEach(([a, b], i) => {
      const f = Math.max(0, Math.min(1, (t - 0.8 - i * 0.9) / 0.5));
      if (!f) return;
      const e = 1 - (1 - f) ** 4;
      const y = H * 0.66 + i * 142 + (1 - e) * 60;
      g.globalAlpha = e;
      g.fillStyle = "#f0f4fb";
      g.beginPath();
      g.roundRect(28, y, W - 56, 124, 30);
      g.fill();
      g.textAlign = "left";
      g.fillStyle = i ? "#2b57ad" : "#1f9d5b";
      g.beginPath();
      g.arc(82, y + 62, 22, 0, 7);
      g.fill();
      g.fillStyle = "#0f1c38";
      g.font = `750 35px ${TIPO}`;
      g.fillText(a, 126, y + 54);
      g.fillStyle = "#41527a";
      g.font = `500 30px ${TIPO}`;
      g.fillText(b, 126, y + 94);
      g.textAlign = "center";
      g.globalAlpha = 1;
    });
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.roundRect(W / 2 - 80, H - 30, 160, 8, 4);
    g.fill();
    if (t > 1.4 + avisos.length * 0.9) return 5; // ya entraron los avisos: solo falta que cambie el minuto
  };
}
