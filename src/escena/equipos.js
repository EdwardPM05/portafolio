import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const cache = new Map();
export function cargar(src) {
  if (!cache.has(src)) {
    cache.set(
      src,
      new Promise((ok, mal) => {
        const im = new Image();
        im.onload = () => im.decode().then(() => ok(im), () => ok(im));
        im.onerror = mal;
        im.src = src;
      }),
    );
  }
  return cache.get(src);
}

/** Pantalla encendida: un lienzo donde las capturas entran deslizándose. */
export class Pantalla {
  constructor(w, h, fondo = "#101418") {
    this.c = document.createElement("canvas");
    this.c.width = w;
    this.c.height = h;
    this.g = this.c.getContext("2d");
    this.fondo = fondo;
    this.tex = new THREE.CanvasTexture(this.c);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 8;
    this.actual = null;
    this.t = 1;
    this.pide = 0;
    this.cada = 1 / 14;
    this.pintar();
  }
  async mostrar(src, instantaneo = false) {
    const n = ++this.pide;
    if (!src) return this.poner(null, true);
    try {
      const im = await cargar(src);
      if (n === this.pide) this.poner(im, instantaneo);
    } catch {
      /* sin red: se queda la captura anterior */
    }
  }
  /** Contenido que se dibuja solo: `fn(g, lienzo, segundos)` unas veces por segundo, hasta que entre una captura.
   *  Si `fn` devuelve un número, son los segundos que puede esperar porque nada cambia. */
  vivo(fn) {
    this.pide++;
    Object.assign(this, { fn, actual: null, t: 1, seg: quieto ? 999 : 0, falta: 0 });
  }
  poner(im, instantaneo) {
    if (this.fn) {
      // La captura entra empujando lo que se estaba dibujando.
      const copia = document.createElement("canvas");
      copia.width = this.c.width;
      copia.height = this.c.height;
      copia.getContext("2d").drawImage(this.c, 0, 0);
      this.actual = copia;
      this.fn = null;
    }
    if (im === this.actual) return;
    this.antes = this.actual;
    this.actual = im;
    this.t = instantaneo || !this.antes ? 1 : 0;
    this.pintar();
  }
  /** Devuelve 2 mientras algo se mueve, 1 si solo cambió el dibujo y 0 si sigue igual. */
  avanzar(dt) {
    const nueva = this.nueva ? 1 : 0;
    this.nueva = false;
    if (this.fn) {
      this.seg += dt;
      this.falta -= dt;
      if (this.falta > 0) return nueva;
      const espera = this.fn(this.g, this.c, this.seg);
      this.falta = quieto ? 1e6 : (espera ?? this.cada);
      this.tex.needsUpdate = true;
      return espera === undefined ? 2 : 1;
    }
    if (this.t >= 1) return nueva;
    this.t = Math.min(1, this.t + dt / 0.55);
    this.pintar();
    return 2;
  }
  dibujar(im, dy) {
    const { g, c } = this;
    const r = im.width / im.height;
    const R = c.width / c.height;
    // Si la proporción se parece, llena; una captura rara se muestra entera.
    const llena = r / R > 0.72 && r / R < 1.45;
    const k = (llena ? Math.max : Math.min)(c.width / im.width, c.height / im.height) * (llena ? 1 : 0.9);
    const w = im.width * k;
    const h = im.height * k;
    g.drawImage(im, (c.width - w) / 2, (llena ? 0 : (c.height - h) / 2) + dy, w, h);
  }
  pintar() {
    const { g, c } = this;
    g.fillStyle = this.fondo;
    g.fillRect(0, 0, c.width, c.height);
    const e = 1 - Math.pow(1 - this.t, 4);
    if (this.t < 1 && this.antes) this.dibujar(this.antes, -c.height * e * 0.35);
    if (this.t < 1) {
      g.fillStyle = this.fondo;
      g.fillRect(0, c.height * (1 - e), c.width, c.height);
    }
    if (this.actual) this.dibujar(this.actual, c.height * (1 - e));
    else this.vacia?.(g, c);
    this.tex.needsUpdate = true;
    this.nueva = true;
  }
}

function rectRedondo(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

export function planoRedondo(w, h, r, mat) {
  const g = new THREE.ShapeGeometry(rectRedondo(w, h, r), 12);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new THREE.Mesh(g, mat);
}

export function placaRedonda(w, h, r, grosor, mat, bisel = 0.008) {
  const g = new THREE.ExtrudeGeometry(rectRedondo(w - bisel * 2, h - bisel * 2, r - bisel), {
    depth: grosor - bisel * 2,
    bevelEnabled: true,
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 4,
    curveSegments: 14,
  });
  g.translate(0, 0, -grosor / 2 + bisel);
  return new THREE.Mesh(g, mat);
}

export const metal = (color, rough = 0.32) => new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness: rough });
export const mate = (color, rough = 0.7) => new THREE.MeshStandardMaterial({ color, metalness: 0, roughness: rough });

const luz = (pantalla) => new THREE.MeshBasicMaterial({ map: pantalla.tex, toneMapped: false });

export const sombra = (o) => {
  o.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return o;
};

/** Monitor de 3.2 × 2.0 con el origen en el centro del panel. */
export function crearMonitor({ color = "#2b2f33", pie = true, res = 1280 } = {}) {
  const g = new THREE.Group();
  const pantalla = new Pantalla(res, res / 1.6);
  g.add(sombra(placaRedonda(3.3, 2.1, 0.07, 0.09, metal(color, 0.45))));
  const negro = planoRedondo(3.27, 2.07, 0.06, new THREE.MeshStandardMaterial({ color: "#07080a", roughness: 0.25 }));
  negro.position.z = 0.0465;
  const vidrio = planoRedondo(3.2, 2.0, 0.025, luz(pantalla));
  vidrio.position.z = 0.0485;
  g.add(negro, vidrio);
  if (pie) {
    const mt = metal("#b9bdc1", 0.3);
    const cuello = new THREE.Mesh(new RoundedBoxGeometry(0.34, 1.25, 0.05, 3, 0.02), mt);
    cuello.position.set(0, -0.93, -0.16);
    const union = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.34, 0.16, 3, 0.03), mt);
    union.position.set(0, -0.35, -0.1);
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.035, 0.8, 3, 0.015), mt);
    base.position.set(0, -1.54, 0);
    g.add(sombra(cuello), sombra(union), sombra(base));
  }
  g.userData = { pantalla, vidrio };
  return g;
}

/** Celular de 0.94 × 2.0 con el origen al centro. */
export function crearCelular({ color = "#34383d", res = 540 } = {}) {
  const g = new THREE.Group();
  const pantalla = new Pantalla(res, Math.round(res * 2.18));
  g.add(sombra(placaRedonda(0.95, 2.0, 0.15, 0.1, metal(color, 0.28), 0.018)));
  const negro = planoRedondo(0.915, 1.965, 0.135, new THREE.MeshStandardMaterial({ color: "#050607", roughness: 0.2 }));
  negro.position.z = 0.0515;
  const vidrio = planoRedondo(0.87, 1.9, 0.115, luz(pantalla));
  vidrio.position.z = 0.0535;
  const isla = planoRedondo(0.045, 0.045, 0.0225, new THREE.MeshBasicMaterial({ color: "#050607" }));
  isla.position.set(0, 0.905, 0.0555);
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.24, 0.036, 2, 0.006), metal(color, 0.25));
  b.position.set(0.479, 0.32, 0);
  g.add(negro, vidrio, isla, b);
  g.userData = { pantalla, vidrio };
  return g;
}

export function crearRender(canvas, { alpha = false, exposure = 1, antialias = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias, alpha, powerPreference: "high-performance" });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = exposure;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 820 ? 1.75 : 2));
  return r;
}

export function entorno(render, escena, fuerza = 0.5) {
  const pm = new THREE.PMREMGenerator(render);
  escena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = fuerza;
  pm.dispose();
}

export function reloj() {
  let antes = performance.now();
  let t = 0;
  return () => {
    const ahora = performance.now();
    const dt = Math.min((ahora - antes) / 1000, 0.05);
    antes = ahora;
    t += dt;
    return { dt, t };
  };
}

export const hayWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};
export const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const suave = (a, b, vel, dt) => a + (b - a) * (1 - Math.exp(-vel * dt));
