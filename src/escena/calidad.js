// Cuánto se le pide a la tarjeta gráfica. Se empieza por lo que parece aguantar el equipo y,
// si al dibujar se ve lento, se baja solo. Lo aprendido se recuerda unos días.
// `mueve` y `quieta`: puntos por píxel mientras algo se mueve y cuando todo está en reposo.
// `luces`: cuántas de las luces de relleno quedan. `suple`: luz general que compensa las que faltan.
export const NIVELES = [
  { mueve: 0.5, quieta: 1, sombra: 1024, luces: 2, suple: 0.3, vivo: 1 / 6, ambiente: false },
  { mueve: 0.75, quieta: 1, sombra: 1024, luces: 1, suple: 0.4, vivo: 1 / 10, ambiente: false },
  { mueve: 1, quieta: 1.5, sombra: 1024, luces: 2, suple: 0.1, vivo: 1 / 14, ambiente: true },
  { mueve: 2, quieta: 2, sombra: 2048, luces: 3, suple: 0, vivo: 1 / 14, ambiente: true },
];
const TOPE = NIVELES.length - 1;
const DIAS = 14 * 864e5;

function tarjeta() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    const d = gl.getExtension("WEBGL_debug_renderer_info");
    const nombre = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return nombre;
  } catch {
    return "";
  }
}

/** Nivel con que arranca: -1 es sin 3D. `?calidad=0` a `3` lo fija, para probar. */
export function nivelInicial() {
  const pide = new URLSearchParams(location.search).get("calidad");
  if (/^(-1|[0-3])$/.test(pide ?? "")) return { nivel: Number(pide), fijo: true };
  try {
    const g = JSON.parse(localStorage.getItem("calidad"));
    if (g && g.hasta > Date.now() && Number.isInteger(g.nivel) && g.nivel >= -1 && g.nivel <= TOPE) return { nivel: g.nivel, fijo: false };
  } catch {
    /* sin nada guardado */
  }
  const t = tarjeta();
  if (/swiftshader|llvmpipe|software|basic render/i.test(t)) return { nivel: 0, fijo: false };
  if (/intel.*(gma|hd graphics|uhd graphics 6)|mali-[4t]|adreno.*\b[345]\d\d\b|geforce (\d{3}m?|gt \d+m?)\b|radeon (hd|r[2-5])\b/i.test(t)) return { nivel: 1, fijo: false };
  if ((navigator.hardwareConcurrency ?? 8) <= 2 || (navigator.deviceMemory ?? 8) <= 2) return { nivel: 1, fijo: false };
  return { nivel: TOPE, fijo: false };
}

export function recordar(nivel) {
  try {
    localStorage.setItem("calidad", JSON.stringify({ nivel, hasta: Date.now() + DIAS }));
  } catch {
    /* navegación privada */
  }
}

/** Mira cuánto tarda cada cuadro dibujado y dice cuántos niveles bajar; -1 si ni el más bajo alcanza. */
export function vigia() {
  let m = [];
  let desde = performance.now() + 1500; // al entrar se compila y se carga: eso no cuenta
  const medio = (l) => l.sort((a, b) => a - b)[l.length >> 1];
  return {
    reiniciar: (espera = 700) => ((m = []), (desde = performance.now() + espera)),
    /** `ms`: lo que tardó el cuadro. `cpu`: la parte que se fue en preparar el dibujo. */
    anotar(ms, cpu, nivel) {
      if (ms > 2500) return 0; // la pestaña estuvo oculta
      if (performance.now() < desde) return 0;
      m.push([ms, cpu]);
      if (m.length > 30) m.shift();
      if (m.length < 6) return 0;
      const o = m.map((x) => x[0]);
      const normal = medio(o); // `o` queda ordenado
      if (nivel === 0) return m.length >= 20 && normal > 110 ? -1 : 0;
      // Si lo lento es el procesador, dibujar con menos detalle no ayuda: solo se quita lo que se mueve sin parar.
      if (medio(m.map((x) => x[1])) > normal * 0.5) return m.length >= 20 && normal > 34 && nivel > 1 ? nivel - 1 : 0;
      // El último escalón se nota: solo se baja si de verdad hace falta.
      if (nivel === 1) return m.length >= 20 && normal > 34 ? 1 : 0;
      if (normal > 60) return Math.min(2, nivel);
      // Algunos navegadores limitan a 30 por segundo para ahorrar batería: eso no es lentitud.
      if (m.length >= 20 && (normal > 38 || (normal > 25 && o[2] < 22))) return 1;
      return 0;
    },
  };
}
