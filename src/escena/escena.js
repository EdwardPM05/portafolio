import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { NIVELES, recordar, vigia } from "./calidad.js";
import { cargar, crearCelular, crearMonitor, crearRender, entorno, mate, metal, quieto, reloj, sombra, suave } from "./equipos.js";

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Posiciones de cámara. `ancho` es lo que debe caber a lo ancho en pantallas verticales;
// `titulo` deja libre la parte alta en celular; `corre` y `sube` desplazan la imagen (en fracciones de pantalla) para dejar sitio al texto.
const TOMAS = {
  ancha: { pos: v(2.1, 2.2, 9.7), ver: v(0.95, 1.2, 0), corre: 0.19, ancho: 5.7, titulo: true },
  monitor: { pos: v(0.25, 1.75, 6.1), ver: v(0, 1.52, 0), corre: 0.19, ancho: 3.7 },
  celular: { pos: v(2.35, 0.98, 3.6), ver: v(2.5, 0.72, 0.75), corre: 0.19, ancho: 1.15 },
  teclado: { pos: v(0.1, 3.7, 3.25), ver: v(0.1, 0, 1.4), corre: 0, sube: 0.13, ancho: 3.0 },
  libros: { pos: v(-1.7, 1.75, 5.2), ver: v(-2.6, 1.02, 0), corre: 0.2, ancho: 2.3 },
  diplomas: { pos: v(3.1, 2.62, 2.9), ver: v(3.38, 2.58, -1.5), corre: 0.2, ancho: 2.3 },
  cierre: { pos: v(-0.4, 1.9, 9.4), ver: v(1.0, 1.25, 0), corre: 0.2, ancho: 5.8, titulo: true },
};

function madera() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const g = c.getContext("2d");
  g.fillStyle = "#6b4631";
  g.fillRect(0, 0, 2048, 1024);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 520; i++) {
    const y = rnd() * 1024;
    const f = 0.8 + rnd() * 2.2;
    const a = 3 + rnd() * 11;
    g.strokeStyle = rnd() > 0.55 ? `rgba(43,25,15,${0.05 + rnd() * 0.2})` : `rgba(176,125,88,${0.04 + rnd() * 0.12})`;
    g.lineWidth = 0.6 + rnd() * 3.2;
    g.beginPath();
    for (let x = 0; x <= 2048; x += 32) g.lineTo(x, y + Math.sin((x / 2048) * Math.PI * f + i) * a);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Lo que llega tarde (logos, diplomas) pide que se dibuje otra vez.
let repintar = () => {};

// Medida del rótulo de una tecla, en píxeles del lienzo.
const PX = 900;
const lapiz = document.createElement("canvas").getContext("2d");
const lado = (px) => Math.min(100, px * 2.1); // el logo crece con la letra
const letra = (px) => `650 ${px}px "Schibsted Grotesk", sans-serif`;
function largo({ n, logos }, px) {
  lapiz.font = letra(px);
  return lapiz.measureText(n).width + logos.length * lado(px) * 1.16 + px * 1.7 + 56;
}

function tecla({ n, logos }, w, h, px, azul) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * PX);
  c.height = Math.round(h * PX);
  const g = c.getContext("2d");
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  const LOGO = lado(px);
  const pinta = (ims) => {
    g.fillStyle = azul ? AZUL : "#eef1f5";
    g.fillRect(0, 0, c.width, c.height);
    g.font = letra(px);
    g.textBaseline = "middle";
    const ancho = g.measureText(n).width + ims.length * LOGO * 1.16;
    let x = (c.width - ancho) / 2;
    g.filter = "saturate(1.45) contrast(1.12)"; // la lámpara los aclara
    for (const im of ims) {
      g.drawImage(im, x, (c.height - LOGO) / 2, LOGO, LOGO);
      x += LOGO * 1.16;
    }
    g.filter = "none";
    g.fillStyle = azul ? "#f4f7fc" : "#16203a";
    g.fillText(n, x, c.height / 2 + 3);
    t.needsUpdate = true;
    repintar();
  };
  pinta([]);
  if (logos.length) Promise.all(logos.map(cargar)).then(pinta, () => {});
  return t;
}

/** Tecla más angosta arriba que abajo, como las de verdad. */
function cuerpoTecla(w, h, d) {
  const g = new RoundedBoxGeometry(w, h, d, 4, 0.022);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) - Math.sign(p.getX(i)) * 0.011, p.getY(i), p.getZ(i) - Math.sign(p.getZ(i)) * 0.011);
  g.computeVertexNormals();
  return g;
}

const AZUL = "#1a3a7d";
const TEMAS = {
  dia: { fondo: "#8fa5c6", pared: "#8fa6ca", entorno: 0.4, sol: "#fff0d8", fuerza: 2.9, cielo: "#d5e1f4", hemi: 0.7, expone: 1.04, lampara: 0 },
  noche: { fondo: "#0a1329", pared: "#1b2b52", entorno: 0.1, sol: "#8fb2ff", fuerza: 0.45, cielo: "#5f7fc0", hemi: 0.2, expone: 1.12, lampara: 1 },
};

export function crearEscena(canvas, { tema: temaInicial, nivel: nivelInicial, fijo, empresas, diplomas, alPulsar, alTecla, alTocar, alRendirse }) {
  let nivel = nivelInicial;
  let N = NIVELES[nivel];
  let sucio = true; // hay algo nuevo que dibujar
  repintar = () => (sucio = true);
  const render = crearRender(canvas);
  // Casi nada se mueve: las sombras se calculan solo cuando un objeto cambia de sitio.
  render.shadowMap.autoUpdate = false;
  const escena = new THREE.Scene();
  escena.background = new THREE.Color();
  entorno(render, escena, 0.4);
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  // Pared y mesa
  const pared = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), mate("#ffffff", 0.95));
  pared.position.set(0, 5, -1.55);
  pared.receiveShadow = true;
  const nogal = new THREE.MeshStandardMaterial({ map: madera(), roughness: 0.52 });
  const mesa = new THREE.Mesh(new RoundedBoxGeometry(11, 0.16, 3.7, 4, 0.05), nogal);
  mesa.position.set(0, -0.08, 0.3);
  mesa.receiveShadow = mesa.castShadow = true;
  escena.add(pared, mesa);
  for (const x of [-5, 5]) {
    const pata = new THREE.Mesh(new RoundedBoxGeometry(0.12, 4, 3, 2, 0.03), nogal);
    pata.position.set(x, -2.1, 0.3);
    escena.add(pata);
  }

  // Luz de ventana: un sol con el marco de la ventana proyectando su sombra
  const sol = new THREE.DirectionalLight("#ffffff", 1);
  sol.position.set(-6.5, 7.5, 7);
  sol.target.position.set(0.4, 0.8, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5, near: 1, far: 24 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.02;
  sol.shadow.radius = 5;
  const cielo = new THREE.HemisphereLight("#ffffff", "#7a5a45", 1);
  const general = new THREE.AmbientLight("#ffdcb8", 0); // reemplaza a las luces que se apagan en equipos lentos
  escena.add(sol, sol.target, cielo, general);
  const marco = new THREE.Group();
  const opaco = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const barra = (w, h, x, y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), opaco);
    m.position.set(x, y, 0);
    m.castShadow = true;
    marco.add(m);
  };
  for (const x of [-3.4, -0.7, 2.0, 4.7]) barra(0.16, 9, x, 0);
  for (const y of [-2.6, 0.5, 3.4]) barra(12, 0.12, 0, y);
  marco.position.copy(sol.position).lerp(sol.target.position, 0.32);
  marco.lookAt(sol.target.position);
  escena.add(marco);

  // Equipos
  const monitor = crearMonitor();
  monitor.position.set(0, 1.56, -0.35);
  escena.add(monitor);
  const cel = crearCelular();
  cel.scale.setScalar(0.62);
  cel.position.set(2.5, 0.72, 0.75);
  cel.rotation.order = "YXZ";
  cel.rotation.set(-0.2, -0.16, 0);
  const soporte = new THREE.Group();
  const respaldo = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.8, 0.035, 3, 0.015), metal("#b9bdc1", 0.3));
  respaldo.position.set(0, 0.42, -0.1);
  respaldo.rotation.x = -0.2;
  const labio = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.05, 0.2, 3, 0.02), metal("#b9bdc1", 0.3));
  labio.position.set(0, 0.075, 0.12);
  const pie = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.03, 0.55, 3, 0.012), metal("#b9bdc1", 0.3));
  pie.position.set(0, 0.015, -0.02);
  soporte.add(sombra(respaldo), sombra(labio), sombra(pie));
  soporte.position.set(2.5, 0, 0.72);
  soporte.rotation.y = -0.16;
  escena.add(cel, soporte);

  // Teclado: cada tecla es una herramienta del stack, una fila por capa
  const teclado = new THREE.Group();
  let teclas = [];
  const ANCHO = 3.14;
  const PASO = 0.236;
  const FILAS = 5;
  const base = new THREE.Mesh(new RoundedBoxGeometry(ANCHO + 0.12, 0.07, FILAS * PASO + 0.12, 4, 0.03), metal("#c3cad6", 0.4));
  base.position.y = 0.04;
  teclado.add(sombra(base));
  const blanca = mate("#e6eaef", 0.55);
  const azul = mate("#142f68", 0.6);
  const sinDibujo = new THREE.MeshBasicMaterial({ visible: false });
  // Se vuelve a armar al cambiar de idioma, porque los rótulos cambian.
  const armarTeclado = (filas) => {
    for (const k of teclas) {
      teclado.remove(k);
      k.children.forEach((m) => m.geometry.dispose());
      k.children[1].material.map.dispose();
      k.children[1].material.dispose();
    }
    teclas = [];
    sucio = render.shadowMap.needsUpdate = true;
    filas.forEach((fila, f) => {
      // Toda la fila usa el mismo tamaño de letra: el mayor que entra.
      let px = 56;
      const util = ANCHO * PX;
      const suma = () => fila.reduce((s, x) => s + largo(x, px), 0);
      while (suma() > util && px > 20) px -= 0.5;
      const total = suma();
      let x = -ANCHO / 2;
      fila.forEach((t, k) => {
        const w = (largo(t, px) / total) * ANCHO;
        const g = new THREE.Group();
        const cuerpo = new THREE.Mesh(cuerpoTecla(w - 0.014, 0.085, PASO - 0.014), k ? blanca : azul);
        const [cw, ch] = [w - 0.062, PASO - 0.062];
        const cara = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshStandardMaterial({ map: tecla(t, cw, ch, px, !k), roughness: 0.9 }));
        cara.rotation.x = -Math.PI / 2;
        cara.position.y = 0.0432;
        // Zona de clic sin huecos entre teclas; no se dibuja.
        const toque = new THREE.Mesh(new THREE.PlaneGeometry(w, PASO), sinDibujo);
        toque.rotation.x = -Math.PI / 2;
        toque.position.y = 0.044;
        toque.userData.tecla = g;
        g.add(sombra(cuerpo), cara, toque);
        g.position.set(x + w / 2, 0.11, (f - (FILAS - 1) / 2) * PASO);
        g.userData = { hunde: 0, f, k };
        teclado.add(g);
        teclas.push(g);
        x += w;
      });
    });
    if (nivel === 0) aligerar(teclado);
  };
  teclado.position.set(0.16, 0, 1.3);
  escena.add(teclado);

  // Objetos de la mesa
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.16, 40, 24), mate("#eef0ee", 0.35));
  mouse.scale.set(0.82, 0.42, 1.3);
  mouse.position.set(2.0, 0.055, 1.42);
  escena.add(sombra(mouse));
  const perfil = [[0, 0], [0.2, 0], [0.225, 0.03], [0.235, 0.48], [0.215, 0.48], [0.205, 0.05], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y));
  const taza = new THREE.Group();
  const loza = mate(AZUL, 0.35);
  loza.side = THREE.DoubleSide;
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 14, 32, Math.PI), loza);
  asa.position.set(0.225, 0.25, 0);
  asa.rotation.z = -Math.PI / 2;
  const cafe = new THREE.Mesh(new THREE.CircleGeometry(0.208, 40), mate("#2a1710", 0.15));
  cafe.rotation.x = -Math.PI / 2;
  cafe.position.y = 0.41;
  taza.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 56), loza), asa, cafe);
  taza.position.set(-1.8, 0, 0.42);
  taza.rotation.y = 0.5;
  escena.add(sombra(taza));

  // Vapor del café
  const nube = document.createElement("canvas");
  nube.width = nube.height = 64;
  {
    const g = nube.getContext("2d");
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, "rgba(255,255,255,1)");
    d.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = d;
    g.fillRect(0, 0, 64, 64);
  }
  const vapor = [];
  const nubeT = new THREE.CanvasTexture(nube);
  for (let i = 0; i < 6 && !quieto; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: nubeT, transparent: true, opacity: 0, depthWrite: false }));
    vapor.push(s);
    escena.add(s);
  }

  // Un libro por empresa, con su logo en el lomo y en la tapa. Al leer una experiencia, su libro sale de la pila.
  const pila = new THREE.Group();
  const LW = 1.24;
  const LD = 0.92;
  const libros = empresas.map(({ nombre, logo, tapa, tinta, grosor }, i) => {
    const l = new THREE.Group();
    const forro = mate(tapa, 0.62);
    const caja = (w, h, d, y, z, m, r = 0.008) => {
      const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
      o.position.set(0, y, z);
      l.add(sombra(o));
    };
    caja(LW, 0.022, LD, grosor / 2 - 0.011, 0, forro);
    caja(LW, 0.022, LD, -grosor / 2 + 0.011, 0, forro);
    caja(LW, grosor, 0.05, 0, LD / 2 - 0.02, forro, 0.02);
    caja(LW - 0.06, grosor - 0.04, LD - 0.07, 0, -0.005, mate("#efeade", 0.95));
    const cara = (w, h, dibuja) => {
      const c = document.createElement("canvas");
      c.width = 1024;
      c.height = Math.round((1024 * h) / w);
      const g = c.getContext("2d");
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 16;
      const pinta = (im) => {
        g.fillStyle = tapa;
        g.fillRect(0, 0, c.width, c.height);
        if (im) dibuja(g, c, im);
        t.needsUpdate = true;
        repintar();
      };
      pinta();
      cargar(logo).then(pinta, () => {});
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 }));
      m.receiveShadow = true;
      l.add(m);
      return m;
    };
    const lomo = cara(LW - 0.05, grosor - 0.045, (g, c, im) => {
      const r = im.width / im.height;
      // Un logo casi cuadrado queda chico en el lomo: se acompaña con el nombre.
      const alto = c.height * (r < 1.5 ? 0.92 : 0.72);
      const ancho = Math.min(alto * r, c.width * 0.8);
      g.font = `800 ${c.height * 0.44}px "Schibsted Grotesk", sans-serif`;
      const texto = r < 1.5 ? g.measureText(nombre).width + 34 : 0;
      const x = (c.width - ancho - texto) / 2;
      g.drawImage(im, x, (c.height - ancho / r) / 2, ancho, ancho / r);
      g.fillStyle = tinta;
      g.textBaseline = "middle";
      if (texto) g.fillText(nombre, x + ancho + 34, c.height * 0.53);
    });
    lomo.position.z = LD / 2 + 0.0055;
    const frente = cara(LW - 0.05, LD - 0.09, (g, c, im) => {
      const r = im.width / im.height;
      const ancho = Math.min(c.width * 0.72, c.height * 0.76 * r);
      g.drawImage(im, (c.width - ancho) / 2, (c.height - ancho / r) / 2, ancho, ancho / r);
    });
    frente.rotation.x = -Math.PI / 2;
    frente.position.set(0, grosor / 2 + 0.0008, -0.02);
    const toque = new THREE.Mesh(new THREE.BoxGeometry(LW, grosor, LD), sinDibujo);
    toque.userData.toca = ["libro", i];
    l.add(toque);
    l.rotation.order = "YXZ";
    l.userData = { grosor, giro: [0.05, -0.07, 0.1][i % 3], sale: 0, toque };
    pila.add(l);
    return l;
  });
  pila.position.set(-2.75, 0, -0.35);
  escena.add(pila);
  let libroFuera = -1;
  let librosListos = false;
  /** Devuelve true si algún libro se movió. */
  const moverLibros = (dt) => {
    if (librosListos && libros.every((l, i) => l.userData.sale === (i === libroFuera ? 1 : 0))) return false;
    librosListos = true;
    let y = 0;
    libros.forEach((l, i) => {
      const u = l.userData;
      const meta = i === libroFuera ? 1 : 0;
      u.sale = suave(u.sale, meta, quieto ? 1e4 : 5, dt);
      if (Math.abs(u.sale - meta) < 0.0008) u.sale = meta;
      const e = u.sale * u.sale * (3 - 2 * u.sale);
      const enPila = y + u.grosor / 2;
      l.position.set(0.05 * e, enPila + (1.62 - enPila) * e, 0.75 * e + Math.sin(Math.PI * e) * 0.35);
      l.rotation.set(1.42 * e, u.giro + (0.2 - u.giro) * e, 0);
      // Los de arriba bajan a ocupar el sitio del que salió.
      y += u.grosor * (1 - e);
    });
    return true;
  };

  // Reloj de pared: marca la hora de Lima
  const relojPared = new THREE.Group();
  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 64), mate(AZUL, 0.4));
  aro.rotation.x = Math.PI / 2;
  const esfera = new THREE.Mesh(new THREE.CircleGeometry(0.325, 64), mate("#f3f5f9", 0.7));
  esfera.position.z = 0.031;
  esfera.receiveShadow = true;
  relojPared.add(sombra(aro), esfera);
  const aguja = (w, h, color, z, atras = 0.04) => {
    const giro = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h + atras, 0.006), mate(color, 0.5));
    m.position.y = (h - atras) / 2;
    giro.add(m);
    giro.position.z = z;
    relojPared.add(giro);
    return giro;
  };
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(i % 3 ? 0.008 : 0.018, i % 3 ? 0.03 : 0.05, 0.004), mate("#16203a", 0.6));
    const a = (i * Math.PI) / 6;
    m.position.set(Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.033);
    m.rotation.z = -a;
    relojPared.add(m);
  }
  const horas = aguja(0.024, 0.16, "#16203a", 0.038);
  const minutos = aguja(0.017, 0.24, "#16203a", 0.045);
  const segundos = aguja(0.007, 0.26, "#2b57ad", 0.052, 0.07);
  relojPared.position.set(-2.45, 3.02, -1.52);
  escena.add(relojPared);
  let marcado = -1;
  /** Devuelve true si las agujas se movieron. En el nivel más bajo no hay segundero. */
  const ponerHora = () => {
    const s = (Date.now() / 1000 - 5 * 3600) % 43200; // Perú es UTC-5 todo el año
    const marca = Math.floor(nivel ? s : s / 60);
    if (marca === marcado) return false;
    marcado = marca;
    segundos.visible = nivel > 0;
    horas.rotation.z = (-s / 43200) * Math.PI * 2;
    minutos.rotation.z = (-(s % 3600) / 3600) * Math.PI * 2;
    segundos.rotation.z = (-Math.floor(s % 60) / 60) * Math.PI * 2;
    return true;
  };

  const planta = new THREE.Group();
  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.23, 0.46, 48), mate("#d9dbd4", 0.85));
  maceta.position.y = 0.23;
  const tierra = new THREE.Mesh(new THREE.CircleGeometry(0.275, 32), mate("#33231a", 1));
  tierra.rotation.x = -Math.PI / 2;
  tierra.position.y = 0.462;
  planta.add(maceta, tierra);
  const hojaG = new THREE.PlaneGeometry(0.17, 1, 6, 14);
  {
    const p = hojaG.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5;
      const ancho = Math.sin(Math.PI * Math.pow(y, 0.7)) * 0.95 + 0.06 * (1 - y);
      const x = p.getX(i) * ancho;
      p.setXYZ(i, x, y, -Math.abs(x) * 0.5 - y * y * 0.42);
    }
    hojaG.computeVertexNormals();
  }
  const verde = ["#2f6b47", "#3b7d54", "#27593c"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, side: THREE.DoubleSide }));
  const hojas = [];
  for (let i = 0; i < 17; i++) {
    const h = new THREE.Mesh(hojaG, verde[i % 3]);
    const a = i * 2.399;
    h.position.set(Math.sin(a) * 0.09, 0.45, Math.cos(a) * 0.09);
    h.rotation.order = "YXZ";
    h.rotation.y = a + Math.PI;
    h.rotation.x = -0.12 - (i / 17) * 0.62;
    h.scale.setScalar(1.12 - (i / 17) * 0.42);
    h.userData.x = h.rotation.x;
    hojas.push(h);
    planta.add(h);
  }
  planta.position.set(3.85, 0, -0.45);
  planta.scale.setScalar(1.15);
  escena.add(sombra(planta));

  // Diplomas en la pared: los documentos originales. Arriba los horizontales, abajo los verticales.
  const cuadros = [];
  // Se cargan de a uno y después de lo principal, para no trabar la entrada.
  let turno = new Promise((ok) => setTimeout(ok, 900));
  for (const vertical of [false, true]) {
    const fila = diplomas.map((d, i) => ({ ...d, i })).filter((d) => Boolean(d.vertical) === vertical);
    const [w, h] = vertical ? [0.6, 0.849] : [0.95, 0.672];
    fila.forEach(({ src, i }, k) => {
      const g = new THREE.Group();
      const borde = new THREE.Mesh(new RoundedBoxGeometry(w + 0.07, h + 0.07, 0.045, 2, 0.01), mate("#1a2c55", 0.4));
      const papel = new THREE.MeshStandardMaterial({ color: "#f3f5f9", roughness: 0.6 });
      const hoja = new THREE.Mesh(new THREE.PlaneGeometry(w, h), papel);
      hoja.position.z = 0.0235;
      hoja.receiveShadow = true;
      hoja.userData.toca = ["diploma", i];
      turno = turno.then(() => cargar(src)).then((im) => {
        const t = new THREE.Texture(im);
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 16;
        t.needsUpdate = true;
        hoja.material.map = t;
        hoja.material.needsUpdate = true;
        repintar();
      }, () => {});
      g.add(sombra(borde), hoja);
      g.position.set(3.38 + (k - (fila.length - 1) / 2) * (w + 0.13), vertical ? 2.17 : 3.04, -1.52);
      g.userData = { i, sale: 0 };
      escena.add(g);
      cuadros.push(g);
    });
  }
  let diplomaVisto = -1;

  // Lámpara: de día está apagada, de noche manda ella
  const lampara = new THREE.Group();
  const mt = metal("#c3ccd8", 0.35);
  const tubo = (a, b) => {
    const d = b.clone().sub(a);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, d.length(), 20), mt);
    c.position.copy(a).addScaledVector(d, 0.5);
    c.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize());
    lampara.add(c);
  };
  const pieL = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.05, 48), mt);
  pieL.position.y = 0.025;
  lampara.add(pieL);
  tubo(v(0, 0.04, 0), v(0.3, 1.2, 0));
  tubo(v(0.3, 1.2, 0), v(-0.28, 1.98, 0.3));
  const campana = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.32, 0.34, 48, 1, true),
    new THREE.MeshStandardMaterial({ color: "#2b57ad", roughness: 0.4, side: THREE.DoubleSide }),
  );
  campana.position.set(-0.34, 1.9, 0.34);
  campana.rotation.set(0.3, 0, -0.42);
  lampara.add(campana);
  lampara.position.set(2.3, 0, -0.8);
  escena.add(sombra(lampara));
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshBasicMaterial());
  foco.position.set(1.92, 1.8, -0.42);
  const calida = new THREE.SpotLight("#ffd49a", 0, 14, 1.12, 0.8, 2);
  calida.position.set(1.88, 1.98, -0.35);
  calida.target.position.set(0.55, 0, 1.0);
  calida.castShadow = true;
  calida.shadow.mapSize.set(1024, 1024);
  calida.shadow.bias = -0.0006;
  calida.shadow.normalBias = 0.02;
  // Resplandor de las pantallas y luz cálida que rebota en el cuarto
  const brillo = new THREE.PointLight("#a9c6ff", 0, 5, 2);
  brillo.position.set(0, 1.3, 0.9);
  const relleno = new THREE.PointLight("#ffcf9a", 0, 9, 2);
  relleno.position.set(1.7, 2.5, 0.9);
  const rincon = new THREE.PointLight("#b9ccff", 0, 6, 2);
  rincon.position.set(-1.9, 2.1, 1.9);
  // Luz de cuadro: de noche deja leer los diplomas
  const galeria = new THREE.SpotLight("#fff1dc", 0, 6, 0.75, 0.9, 1.4);
  galeria.position.set(3.38, 4.5, 0.9);
  galeria.target.position.set(3.38, 2.5, -1.52);
  escena.add(foco, calida, calida.target, brillo, relleno, rincon, galeria, galeria.target);

  // Tema: se mezcla entre día y noche con un solo número
  const col = {};
  for (const n of ["dia", "noche"]) col[n] = Object.fromEntries(["fondo", "pared", "sol", "cielo"].map((k) => [k, new THREE.Color(TEMAS[n][k])]));
  let metaTema = temaInicial === "noche" ? 1 : 0;
  let mezcla = -1;
  const apagado = new THREE.Color("#c9d3e2");
  const prendido = new THREE.Color("#ffe6b8");
  const aplicarTema = (f) => {
    mezcla = f;
    // Una luz en cero igual se calcula en cada punto: la que no alumbra se apaga de verdad.
    calida.visible = brillo.visible = f > 0;
    galeria.visible = f > 0 && N.luces > 0;
    relleno.visible = f > 0 && N.luces > 1;
    rincon.visible = f > 0 && N.luces > 2;
    const conSol = nivel > 1 || f < 0.5;
    if (sol.castShadow !== conSol) {
      sol.castShadow = conSol;
      render.shadowMap.needsUpdate = true;
    }
    const c = (k, a) => a.lerpColors(col.dia[k], col.noche[k], f);
    const n = (k) => TEMAS.dia[k] + (TEMAS.noche[k] - TEMAS.dia[k]) * f;
    c("fondo", escena.background);
    c("pared", pared.material.color);
    c("sol", sol.color);
    c("cielo", cielo.color);
    sol.intensity = n("fuerza");
    cielo.intensity = n("hemi");
    general.intensity = N.suple * f;
    escena.environmentIntensity = n("entorno");
    render.toneMappingExposure = n("expone");
    foco.material.color.lerpColors(apagado, prendido, f);
    calida.intensity = 50 * f;
    brillo.intensity = 5 * f;
    relleno.intensity = 7 * f;
    rincon.intensity = 5 * f;
    galeria.intensity = 9 * f;
  };

  // Cámara
  const est = { pos: TOMAS.ancha.pos.clone(), ver: TOMAS.ancha.ver.clone(), corre: 0, sube: 0, raton: 1, listo: false };
  let toma = TOMAS.ancha;
  let mx = 0;
  let my = 0;
  let W = 1;
  let H = 1;
  const medir = () => {
    W = innerWidth;
    H = innerHeight;
    render.setSize(W, H, false);
    cam.aspect = W / H;
    sucio = true;
  };
  // Mientras algo se mueve se dibuja con menos puntos; al quedar quieto, una vez y nítido.
  let nitida = false;
  const puntos = (q) => Math.min(devicePixelRatio, q ? N.quieta : N.mueve, innerWidth < 820 ? 1.75 : 2);
  const enfocar = (q) => {
    nitida = q;
    if (render.getPixelRatio() === puntos(q)) return;
    render.setPixelRatio(puntos(q));
    sucio = true;
  };
  const ojo = vigia();
  // En el nivel más bajo los materiales se cambian por otros sin reflejos, mucho más baratos de calcular.
  const ligeros = new Map();
  const aligerar = (o) =>
    o.traverse((m) => {
      const a = m.material;
      if (!a?.isMeshStandardMaterial) return;
      if (!ligeros.has(a)) ligeros.set(a, new THREE.MeshLambertMaterial({ color: a.color, map: a.map, side: a.side }));
      m.material = ligeros.get(a);
    });
  const ponerNivel = (n) => {
    nivel = n;
    N = NIVELES[n];
    for (const l of [sol, calida]) {
      l.shadow.mapSize.setScalar(l === sol ? N.sombra : Math.min(1024, N.sombra));
      l.shadow.radius = n ? (l === sol ? 5 : 1) : 1; // el borde muy suave deja un punteado a baja resolución
      l.shadow.map?.dispose();
      l.shadow.map = null;
    }
    render.shadowMap.needsUpdate = true;
    if (n === 0) {
      escena.environment = null;
      aligerar(escena);
    }
    for (const e of [monitor, cel]) e.userData.pantalla.cada = N.vivo;
    for (const s of vapor) s.visible = N.ambiente;
    mezcla = mezcla < 0 ? -1 : mezcla;
    if (mezcla >= 0) aplicarTema(mezcla);
    enfocar(nitida);
    ojo.reiniciar(1500);
    sucio = true;
  };
  ponerNivel(nivel);
  medir();
  addEventListener("resize", medir);
  let senala = true; // el puntero se movió desde el último cuadro
  addEventListener("pointermove", (e) => {
    senala = true;
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });

  const vidrios = [monitor.userData.vidrio, cel.userData.vidrio];
  const tocables = [...vidrios, ...libros.map((l) => l.userData.toque), ...cuadros.map((g) => g.children[1])];
  const rayo = new THREE.Raycaster();
  const punto = new THREE.Vector2();
  const apunta = () => {
    rayo.setFromCamera(punto.set(mx, -my), cam);
    if (toma === TOMAS.teclado) return rayo.intersectObjects(teclas.map((k) => k.children[2]), false)[0]?.object.userData.tecla;
    return rayo.intersectObjects(tocables, false)[0]?.object;
  };
  canvas.addEventListener("click", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
    const x = apunta();
    if (!x) return;
    if (x.isGroup) alTecla(x.userData.f, x.userData.k);
    else if (x.userData.toca) alTocar(...x.userData.toca);
    else alPulsar(x === vidrios[1] ? "celular" : "monitor");
  });

  const pulso = reloj();
  let avance = 0;
  let elegida = [0, 0];
  let usando = null; // "monitor" | "celular" cuando la pantalla se está usando
  let enEsquinas = null;
  const p = v(0, 0, 0);
  const centro = v(0, 0, 0);
  const normal = v(0, 0, 0);
  const cuat = new THREE.Quaternion();
  const esq = [v(0, 0, 0), v(0, 0, 0), v(0, 0, 0), v(0, 0, 0)];
  const huella = new Float32Array(8);
  const nueva = new Float32Array(8);
  let bajo = null;
  let previo = 0;
  let dibujo = false; // si el cuadro anterior se dibujó
  let ultimo = 0;
  let movio = 0;
  let costo = 0;
  function cuadro() {
    const ahora = performance.now();
    if (dibujo && !usando && !fijo) {
      const baja = ojo.anotar(ahora - previo, costo, nivel);
      if (baja < 0) {
        recordar(-1);
        render.setAnimationLoop(null);
        render.dispose();
        return alRendirse();
      }
      if (baja) {
        ponerNivel(nivel - baja);
        recordar(nivel);
      }
    }
    previo = ahora;
    dibujo = false;
    let mueve = false;
    const { dt, t } = pulso();
    const paso = dt || 0.016;
    const vertical = W < 821;
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const vel = quieto || !est.listo ? 1e4 : usando ? 5.2 : 4.2;
    const dir = p;
    let ver = toma.ver;
    let corre = vertical ? 0 : toma.corre;
    let sube = vertical ? (toma.titulo ? 0.09 : 0.21) : (toma.sube ?? 0);
    if (usando) {
      // De frente a la pantalla, para usarla sin deformación.
      const o = usando === "celular" ? cel : monitor;
      o.getWorldPosition(centro);
      o.getWorldQuaternion(cuat);
      normal.set(0, 0, 1).applyQuaternion(cuat);
      const [w, h] = usando === "celular" ? [0.62, 1.3] : [3.4, 2.2];
      const d = Math.max(h / (2 * tan * 0.88), w / (2 * tan * cam.aspect * 0.97));
      dir.copy(centro).addScaledVector(normal, d);
      ver = centro;
      corre = 0;
      sube = 0.035;
    } else {
      // En vertical se aleja hasta que el equipo quepa a lo ancho.
      dir.copy(toma.pos).sub(toma.ver);
      let d = dir.length();
      if (vertical) d = Math.max(d * 0.8, toma.ancho / (2 * tan * cam.aspect));
      dir.setLength(d).add(toma.ver);
      // La cámara responde a cada giro de la rueda, no solo al cambiar de proyecto.
      if (!quieto && toma !== TOMAS.teclado) dir.x += (avance - 0.5) * (toma === TOMAS.celular ? 0.45 : 0.9);
    }
    for (const k of ["x", "y", "z"]) {
      est.pos[k] = suave(est.pos[k], dir[k], vel, paso);
      est.ver[k] = suave(est.ver[k], ver[k], vel, paso);
    }
    est.corre = suave(est.corre, corre, vel, paso);
    est.sube = suave(est.sube, sube, vel, paso);
    est.raton = suave(est.raton, usando || quieto || vertical || nivel < 2 ? 0 : 1, 6, paso);
    est.listo = true;
    cam.position.copy(est.pos);
    cam.position.x += mx * 0.16 * est.raton;
    cam.position.y -= my * 0.08 * est.raton;
    cam.lookAt(est.ver);
    cam.setViewOffset(W, H, -W * est.corre, H * est.sube, W, H);
    cam.updateMatrixWorld();
    nueva.set([cam.position.x, cam.position.y, cam.position.z, est.ver.x, est.ver.y, est.ver.z, est.corre, est.sube]);
    if (nueva.some((x, i) => Math.abs(x - huella[i]) > 0.0004)) {
      huella.set(nueva);
      mueve = true;
    }

    if (mezcla !== metaTema) {
      const f = mezcla < 0 || quieto ? metaTema : suave(mezcla, metaTema, 5, paso);
      aplicarTema(Math.abs(f - metaTema) < 0.002 ? metaTema : f);
      mueve = true;
    }

    for (const e of [monitor, cel]) {
      const c = e.userData.pantalla.avanzar(quieto ? 9 : dt);
      if (c) sucio = true;
      if (c > 1) mueve = true;
    }

    if (senala || mueve) {
      bajo = usando || vertical ? null : apunta();
      canvas.style.cursor = bajo ? "pointer" : "";
      senala = false;
    }
    if (ponerHora()) sucio = true;
    if (moverLibros(paso)) mueve = render.shadowMap.needsUpdate = true;
    // Vapor y hojas: 30 veces por segundo bastan, y ninguna si el proyecto se está usando.
    const ambiente = N.ambiente && !quieto && !usando;
    if (ambiente && ahora - ultimo > 30) sucio = true;
    if (ambiente) hojas.forEach((h, i) => (h.rotation.x = h.userData.x + Math.sin(t * 0.9 + i) * 0.012));
    if (ambiente) vapor.forEach((s, i) => {
      const f = (t * 0.16 + i / vapor.length) % 1;
      s.position.set(-1.8 + Math.sin(t * 0.7 + i * 2.1) * 0.05 * f, 0.46 + f * 0.62, 0.42);
      s.scale.set(0.16 + f * 0.2, 0.24 + f * 0.24, 1);
      s.material.opacity = Math.sin(Math.PI * f) * 0.13;
    });
    const mirado = bajo?.userData.toca?.[0] === "diploma" ? bajo.userData.toca[1] : diplomaVisto;
    for (const g of cuadros) {
      const u = g.userData;
      const meta = u.i === mirado ? 1 : 0;
      if (u.sale === meta) continue;
      u.sale = suave(u.sale, meta, quieto ? 1e4 : 9, paso);
      if (Math.abs(u.sale - meta) < 0.002) u.sale = meta;
      mueve = render.shadowMap.needsUpdate = true;
      g.position.z = -1.52 + u.sale * 0.16;
      g.scale.setScalar(1 + u.sale * 0.05);
    }
    const enTeclado = toma === TOMAS.teclado;
    for (const k of teclas) {
      const u = k.userData;
      const meta = enTeclado ? (u.f === elegida[0] && u.k === elegida[1] ? 1 : bajo === k ? 0.55 : 0) : 0;
      if (u.hunde === meta) continue;
      u.hunde = suave(u.hunde, meta, 18, dt);
      if (Math.abs(u.hunde - meta) < 0.004) u.hunde = meta;
      mueve = true;
      k.position.y = 0.11 - u.hunde * 0.038;
    }

    if (enEsquinas && usando && (mueve || sucio)) {
      const cl = usando === "celular";
      const o = cl ? cel : monitor;
      const [w, h] = cl ? [0.435, 0.95] : [1.6, 1.0];
      const z = cl ? 0.0535 : 0.0485;
      [[-w, h], [w, h], [w, -h], [-w, -h]].forEach(([x, y], i) => o.localToWorld(esq[i].set(x, y, z)).project(cam));
      enEsquinas(esq.map((e) => [(e.x * 0.5 + 0.5) * W, (-e.y * 0.5 + 0.5) * H]));
    }
    if (mueve) movio = ahora;
    if (nitida !== ahora - movio > 350) enfocar(!nitida);
    if (!mueve && !sucio) return;
    render.render(escena, cam);
    sucio = false;
    dibujo = true;
    ultimo = ahora;
    costo = performance.now() - ahora;
  }
  document.addEventListener("visibilitychange", () => {
    ojo.reiniciar();
    sucio = true;
  });
  render.setAnimationLoop(cuadro);

  return {
    irA: (n) => (toma = TOMAS[n]),
    avanzar: (f) => (avance = f),
    tema: (n) => (metaTema = n === "noche" ? 1 : 0),
    teclado: armarTeclado,
    /** Saca de la pila el libro `i`; con -1 vuelven todos. */
    libro: (i) => (libroFuera = i),
    /** Adelanta el diploma `i` de la pared; con -1, ninguno. */
    diploma: (i) => (diplomaVisto = i),
    elegirTecla: (f, k) => (elegida = [f, k]),
    /** Pone la cámara de frente; `cb` recibe en cada cuadro las 4 esquinas de la pantalla en píxeles. */
    usar: (cual, cb) => {
      usando = cual;
      enEsquinas = cb;
      sucio = senala = true;
    },
    soltar: () => {
      usando = null;
      enEsquinas = null;
      sucio = senala = true;
      ojo.reiniciar();
    },
    nivel: () => nivel,
    dibujos: () => render.info.render,
    monitor: monitor.userData.pantalla,
    celular: cel.userData.pantalla,
  };
}
