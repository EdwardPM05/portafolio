import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { crearCelular, crearMonitor, crearRender, entorno, mate, metal, quieto, reloj, sombra, suave } from "./equipos.js";

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Posiciones de cámara. `ancho` es lo que debe caber a lo ancho en pantallas verticales;
// `titulo` deja libre la parte alta en celular; `corre` y `sube` desplazan la imagen (en fracciones de pantalla) para dejar sitio al texto.
const TOMAS = {
  ancha: { pos: v(2.1, 2.2, 9.7), ver: v(0.95, 1.2, 0), corre: 0.19, ancho: 5.7, titulo: true },
  monitor: { pos: v(0.25, 1.75, 6.1), ver: v(0, 1.52, 0), corre: 0.19, ancho: 3.7 },
  celular: { pos: v(2.35, 0.98, 3.6), ver: v(2.5, 0.72, 0.75), corre: 0.19, ancho: 1.15 },
  teclado: { pos: v(0.1, 3.7, 3.25), ver: v(0.1, 0, 1.4), corre: 0, sube: 0.13, ancho: 3.0 },
  libros: { pos: v(-0.7, 1.5, 4.9), ver: v(-1.9, 0.55, 0), corre: 0.2, ancho: 2.6 },
  diplomas: { pos: v(3.0, 2.5, 4.3), ver: v(3.35, 2.45, -1.5), corre: 0.2, ancho: 2.6 },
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

function tecla(texto, w, clara) {
  const c = document.createElement("canvas");
  c.width = Math.round(w * 560);
  c.height = 150;
  const g = c.getContext("2d");
  g.fillStyle = clara ? AZUL : "#e9ecf0";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = clara ? "#f4f7fc" : "#16203a";
  let px = 50;
  const f = () => (g.font = `600 ${px}px "Schibsted Grotesk", sans-serif`);
  f();
  while (g.measureText(texto).width > c.width - 34 && px > 18) {
    px -= 2;
    f();
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(texto, c.width / 2, c.height / 2 + 3);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const AZUL = "#1a3a7d";
const TEMAS = {
  dia: { fondo: "#8fa5c6", pared: "#8fa6ca", entorno: 0.4, sol: "#fff0d8", fuerza: 2.9, cielo: "#d5e1f4", hemi: 0.7, expone: 1.04, lampara: 0 },
  noche: { fondo: "#0a1329", pared: "#1b2b52", entorno: 0.1, sol: "#8fb2ff", fuerza: 0.45, cielo: "#5f7fc0", hemi: 0.2, expone: 1.12, lampara: 1 },
};

export function crearEscena(canvas, { tema: temaInicial, alPulsar, alTecla }) {
  const render = crearRender(canvas);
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
  escena.add(sol, sol.target, cielo);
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
  const ANCHO = 2.86;
  const FILAS = 5;
  const base = new THREE.Mesh(new RoundedBoxGeometry(ANCHO + 0.12, 0.07, FILAS * 0.215 + 0.12, 4, 0.03), metal("#c3cad6", 0.4));
  base.position.y = 0.04;
  teclado.add(sombra(base));
  const blanca = mate("#dfe3e8", 0.6);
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
    filas.forEach((nombres, f) => {
      const pesos = nombres.map((t) => Math.max(3.2, t.length * 0.62 + 1.6));
      const total = pesos.reduce((a, b) => a + b, 0);
      let x = -ANCHO / 2;
      nombres.forEach((t, k) => {
        const w = (pesos[k] / total) * ANCHO;
        const g = new THREE.Group();
        const cuerpo = new THREE.Mesh(new RoundedBoxGeometry(w - 0.018, 0.06, 0.197, 3, 0.018), k ? blanca : azul);
        const cara = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, 0.165), new THREE.MeshStandardMaterial({ map: tecla(t, w, !k), roughness: 0.95 }));
        cara.rotation.x = -Math.PI / 2;
        cara.position.y = 0.0312;
        // Zona de clic sin huecos entre teclas; no se dibuja.
        const toque = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.215), sinDibujo);
        toque.rotation.x = -Math.PI / 2;
        toque.position.y = 0.032;
        toque.userData.tecla = g;
        g.add(sombra(cuerpo), cara, toque);
        g.position.set(x + w / 2, 0.1, (f - (FILAS - 1) / 2) * 0.215);
        g.userData = { hunde: 0, f, k };
        teclado.add(g);
        teclas.push(g);
        x += w;
      });
    });
  };
  teclado.position.set(0.1, 0, 1.32);
  escena.add(teclado);

  // Objetos de la mesa
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.16, 40, 24), mate("#eef0ee", 0.35));
  mouse.scale.set(0.82, 0.42, 1.3);
  mouse.position.set(1.82, 0.055, 1.35);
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
  taza.position.set(-1.62, 0, 0.5);
  taza.rotation.y = 0.5;
  escena.add(sombra(taza));

  const libros = new THREE.Group();
  [["#16284f", 1.15, 0.15, 0.05], ["#8fa9cf", 1.05, 0.11, -0.09], ["#e6e8e3", 0.95, 0.09, 0.12]].reduce((y, [col, w, h, r]) => {
    const tapa = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.76, 2, 0.012), mate(col, 0.8));
    const hojas = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, h - 0.035, 0.752), mate("#f2efe6", 0.95));
    hojas.position.z = 0.012;
    const l = new THREE.Group();
    l.add(tapa, hojas);
    l.position.y = y + h / 2;
    l.rotation.y = r;
    libros.add(l);
    return y + h;
  }, 0);
  libros.position.set(-2.75, 0, -0.35);
  escena.add(sombra(libros));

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

  // Diplomas en la pared
  const diplomas = [];
  for (let i = 0; i < 4; i++) {
    const c = document.createElement("canvas");
    c.width = 760;
    c.height = 540;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const g = new THREE.Group();
    const borde = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.7, 0.04, 2, 0.01), mate("#1a2c55", 0.45));
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.62), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
    hoja.position.z = 0.021;
    g.add(sombra(borde), hoja);
    g.position.set(2.84 + (i % 2) * 1.08, 2.86 - Math.floor(i / 2) * 0.82, -1.52);
    escena.add(g);
    diplomas.push({ c, t });
  }
  const pintarDiplomas = (lista) =>
    diplomas.forEach(({ c, t }, i) => {
      const g = c.getContext("2d");
      g.fillStyle = "#f3f5f9";
      g.fillRect(0, 0, 760, 540);
      g.fillStyle = AZUL;
      g.fillRect(0, 0, 760, 26);
      g.fillStyle = "#15233f";
      g.font = '800 58px "Schibsted Grotesk", sans-serif';
      let y = 150;
      let linea = "";
      for (const p of `${lista[i][0]} `.split(" ")) {
        if (g.measureText(`${linea} ${p}`).width > 640 || !p) {
          g.fillText(linea.trim(), 56, y);
          y += 66;
          linea = "";
        }
        linea += ` ${p}`;
      }
      g.fillStyle = "#4b5c7e";
      g.font = '500 32px "Schibsted Grotesk", sans-serif';
      g.fillText("Universidad Autónoma del Perú", 56, 432);
      g.fillText(lista[i][1], 56, 478);
      t.needsUpdate = true;
    });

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
  escena.add(foco, calida, calida.target, brillo, relleno, rincon);

  // Tema: se mezcla entre día y noche con un solo número
  const col = {};
  for (const n of ["dia", "noche"]) col[n] = Object.fromEntries(["fondo", "pared", "sol", "cielo"].map((k) => [k, new THREE.Color(TEMAS[n][k])]));
  let metaTema = temaInicial === "noche" ? 1 : 0;
  let mezcla = -1;
  const apagado = new THREE.Color("#c9d3e2");
  const prendido = new THREE.Color("#ffe6b8");
  const aplicarTema = (f) => {
    mezcla = f;
    const c = (k, a) => a.lerpColors(col.dia[k], col.noche[k], f);
    const n = (k) => TEMAS.dia[k] + (TEMAS.noche[k] - TEMAS.dia[k]) * f;
    c("fondo", escena.background);
    c("pared", pared.material.color);
    c("sol", sol.color);
    c("cielo", cielo.color);
    sol.intensity = n("fuerza");
    cielo.intensity = n("hemi");
    escena.environmentIntensity = n("entorno");
    render.toneMappingExposure = n("expone");
    foco.material.color.lerpColors(apagado, prendido, f);
    calida.intensity = 50 * f;
    brillo.intensity = 5 * f;
    relleno.intensity = 7 * f;
    rincon.intensity = 5 * f;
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
  };
  medir();
  addEventListener("resize", medir);
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
  });

  const vidrios = [monitor.userData.vidrio, cel.userData.vidrio];
  const rayo = new THREE.Raycaster();
  const punto = new THREE.Vector2();
  const apunta = () => {
    rayo.setFromCamera(punto.set(mx, -my), cam);
    if (toma === TOMAS.teclado) return rayo.intersectObjects(teclas.map((k) => k.children[2]), false)[0]?.object.userData.tecla;
    return rayo.intersectObjects(vidrios, false)[0]?.object;
  };
  canvas.addEventListener("click", (e) => {
    mx = (e.clientX / innerWidth - 0.5) * 2;
    my = (e.clientY / innerHeight - 0.5) * 2;
    const x = apunta();
    if (!x) return;
    if (x.isGroup) alTecla(x.userData.f, x.userData.k);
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
  function cuadro() {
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
    est.raton = suave(est.raton, usando || quieto || vertical ? 0 : 1, 6, paso);
    est.listo = true;
    cam.position.copy(est.pos);
    cam.position.x += mx * 0.16 * est.raton;
    cam.position.y -= my * 0.08 * est.raton;
    cam.lookAt(est.ver);
    cam.setViewOffset(W, H, -W * est.corre, H * est.sube, W, H);
    cam.updateMatrixWorld();

    if (Math.abs(mezcla - metaTema) > 0.001) aplicarTema(mezcla < 0 || quieto ? metaTema : suave(mezcla, metaTema, 5, paso));

    monitor.userData.pantalla.avanzar(quieto ? 9 : dt);
    cel.userData.pantalla.avanzar(quieto ? 9 : dt);
    if (!quieto) hojas.forEach((h, i) => (h.rotation.x = h.userData.x + Math.sin(t * 0.9 + i) * 0.012));

    const bajo = usando || vertical ? null : apunta();
    canvas.style.cursor = bajo ? "pointer" : "";
    const enTeclado = toma === TOMAS.teclado;
    for (const k of teclas) {
      const u = k.userData;
      const meta = enTeclado ? (u.f === elegida[0] && u.k === elegida[1] ? 1 : bajo === k ? 0.55 : 0) : 0;
      u.hunde = suave(u.hunde, meta, 18, dt);
      k.position.y = 0.1 - u.hunde * 0.034;
    }

    if (enEsquinas && usando) {
      const cl = usando === "celular";
      const o = cl ? cel : monitor;
      const [w, h] = cl ? [0.435, 0.95] : [1.6, 1.0];
      const z = cl ? 0.0535 : 0.0485;
      [[-w, h], [w, h], [w, -h], [-w, -h]].forEach(([x, y], i) => o.localToWorld(esq[i].set(x, y, z)).project(cam));
      enEsquinas(esq.map((e) => [(e.x * 0.5 + 0.5) * W, (-e.y * 0.5 + 0.5) * H]));
    }
    render.render(escena, cam);
  }
  render.setAnimationLoop(cuadro);

  return {
    irA: (n) => (toma = TOMAS[n]),
    avanzar: (f) => (avance = f),
    tema: (n) => (metaTema = n === "noche" ? 1 : 0),
    teclado: armarTeclado,
    diplomas: pintarDiplomas,
    elegirTecla: (f, k) => (elegida = [f, k]),
    /** Pone la cámara de frente; `cb` recibe en cada cuadro las 4 esquinas de la pantalla en píxeles. */
    usar: (cual, cb) => {
      usando = cual;
      enEsquinas = cb;
    },
    soltar: () => {
      usando = null;
      enEsquinas = null;
    },
    monitor: monitor.userData.pantalla,
    celular: cel.userData.pantalla,
  };
}
