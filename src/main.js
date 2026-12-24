import "./estilos.css";
import { proyectos } from "./datos/proyectos.js";
import { certificados, ENLACES, experiencia, ui, wsp } from "./datos/perfil.js";
import { capas } from "./datos/stack.js";
import { nivelInicial } from "./escena/calidad.js";
import { cargar, hayWebGL } from "./escena/equipos.js";
import { bloqueo, codigo } from "./escena/portada.js";

const $ = (s, r = document) => r.querySelector(s);
const guardar = (k, x) => {
  try {
    localStorage.setItem(k, x);
  } catch {
    /* navegación privada */
  }
};
const raiz = document.documentElement;
let idioma = raiz.lang === "en" ? "en" : "es";
let tema = raiz.dataset.tema;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const tx = (x) => (typeof x === "string" ? x : x[idioma]);
const t = (x) => esc(tx(x));
const u = (k) => t(ui[k]);
const ext = 'target="_blank" rel="noreferrer"';

const colgados = certificados.filter((c) => c.img); // van primero en la lista: el índice es el mismo
const orden = [...proyectos.filter((p) => p.uso), ...proyectos.filter((p) => !p.uso)];
const porId = Object.fromEntries(proyectos.map((p) => [p.id, p]));

const ICO = {
  izq: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 4 6 10l6 6"/></svg>',
  der: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m8 4 6 6-6 6"/></svg>',
  luna: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z"/></svg>',
  sol: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.4"/><path d="M10 2.2v1.6M10 16.2v1.6M2.2 10h1.6M16.2 10h1.6M4.5 4.5l1.1 1.1M14.4 14.4l1.1 1.1M15.5 4.5l-1.1 1.1M5.6 14.4l-1.1 1.1"/></svg>',
};

// ---------- estado que sobrevive al cambio de idioma ----------
const indice = new Map(); // captura visible de cada proyecto
const abiertas = new Set();
let tecla = [0, 0];

const fichaProyecto = (p, id) => {
  const n = p.fotos.length;
  const i = indice.get(p.id) ?? 0;
  return `<section class="zona paso${abiertas.has(p.id) ? " abierta" : ""}"${id ? ` id="${id}"` : ""} data-p="${p.id}" aria-label="${t(p.nombre)}"><div class="vista"><article class="papel">
    <p class="estado">${p.uso ? u("enUso") : u("propio")}</p>
    <h2>${t(p.nombre)}</h2>
    <p class="detalle">${t(p.tipo)}</p>
    ${n ? `<img class="respaldo" src="${p.fotos[i].src}" alt="${esc(p.fotos[i].alt)}" loading="lazy">` : ""}
    <p class="texto">${t(p.texto)}</p>
    <ul class="puntos">${p.puntos[idioma].map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <button type="button" class="mas" data-mas aria-expanded="${abiertas.has(p.id)}">${abiertas.has(p.id) ? u("menos") : u("mas")}</button>
    <p class="tech">${p.tech.map(esc).join(", ")}</p>
    ${p.nota ? `<p class="nota">${t(p.nota)}</p>` : ""}
    <div class="pie">
      ${p.probar ? `<button type="button" class="boton probar" data-probar>${u("probar")}</button>` : ""}
      ${n > 1 ? `<div class="vistas"><button type="button" data-paso="-1" aria-label="${u("ant")}">${ICO.izq}</button><span>${i + 1} ${u("de")} ${n}</span><button type="button" data-paso="1" aria-label="${u("sig")}">${ICO.der}</button></div>` : ""}
      ${p.links.map((l) => `<a class="enlace" href="${l.href}" ${ext}>${u(l.t)}</a>`).join("")}
    </div></article></div></section>`;
};

const infoTecla = () => {
  const c = capas[tecla[0]];
  const k = tecla[1] ? c.teclas[tecla[1] - 1] : null;
  const ids = k ? k.ids : [];
  return `<h3>${t(k ? k.n : c.capa)}</h3><p>${t(k ? k.d : c.d)}</p>${
    ids.length ? `<p class="usado">${u("usadoEn")} ${ids.map((id) => `<button type="button" data-ir="${id}">${t(porId[id].nombre)}</button>`).join("")}</p>` : ""
  }`;
};

function plantilla() {
  const w = wsp(idioma);
  const primeroPropio = orden.findIndex((p) => !p.uso);
  return `
<header class="barra">
  <a href="#inicio" class="marca">Edward Pittman</a>
  <div class="lado">
    <button type="button" class="abre-menu" data-menu aria-expanded="false" aria-controls="menu">${u("menu")}</button>
    <nav id="menu"><a href="#proyectos">${u("navProy")}</a><a href="#stack">Stack</a><a href="#experiencia">${u("navExp")}</a><a href="#estudios">${u("navEst")}</a><a href="#contacto">${u("navCon")}</a></nav>
    <div class="ajustes"><button type="button" data-idioma aria-label="${idioma === "es" ? "Switch to English" : "Cambiar a español"}" lang="${idioma === "es" ? "en" : "es"}">${idioma === "es" ? "EN" : "ES"}</button><button type="button" data-tema aria-label="${tema === "noche" ? u("aDia") : u("aNoche")}">${tema === "noche" ? ICO.sol : ICO.luna}</button></div>
  </div>
</header>
<main>
  <section id="inicio" class="zona" data-toma="ancha"><div class="vista"><div class="libre">
    <h1>Edward Pittman</h1><p class="rol">${u("rol")}</p>
    <div class="acciones"><a class="boton" href="${ENLACES.cv}" download>${u("cv")}</a><a class="boton claro" href="${w}" ${ext}>${u("wsp")}</a></div>
  </div></div></section>
  ${orden.map((p, i) => fichaProyecto(p, i === 0 ? "proyectos" : i === primeroPropio ? "propios" : "")).join("")}
  <section id="stack" class="zona" data-toma="teclado"><div class="vista alto">
    <div class="papel franja"><h2>${u("stackT")}</h2></div>
    <div class="teclas">${capas.map((c, f) => `<div><button type="button" class="capa" data-f="${f}" data-k="0">${t(c.capa)}</button>${c.teclas.map((k, i) => `<button type="button" data-f="${f}" data-k="${i + 1}">${t(k.n)}</button>`).join("")}</div>`).join("")}</div>
    <div class="papel info" id="info" aria-live="polite">${infoTecla()}</div></div></section>
  <section id="perfil" class="zona" data-toma="cierre"><div class="vista"><div class="papel ancho"><h2>${u("perfilT")}</h2>${ui.perfilP[idioma].map((x) => `<p>${esc(x)}</p>`).join("")}
    <h3>${u("puedo")}</h3><ul class="servicios">${ui.servicios[idioma].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div></section>
  ${experiencia
    .map(
      (e, i) => `<section class="zona"${i ? "" : ' id="experiencia"'} data-toma="libros" data-libro="${i}" aria-label="${esc(e.empresa)}"><div class="vista"><article class="papel ancho"><p class="estado">${t(e.fecha)}</p><h2>${esc(e.empresa)}</h2><p class="detalle">${t(e.puesto)}</p>
    <ul class="lista">${e.puntos[idioma].map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="usado">${e.ids.map((id) => `<button type="button" data-ir="${id}">${t(porId[id].nombre)}</button>`).join("")}</p></article></div></section>`,
    )
    .join("")}
  <section id="estudios" class="zona" data-toma="diplomas"><div class="vista"><div class="papel ancho"><h2>${u("estT")}</h2><p class="detalle">${u("uni")}</p><p>${u("uniD")}</p>
    <ul class="certs">${certificados.map((c, i) => `<li data-cert="${i}"><a href="${c.href}" ${ext}>${t(c.t)}</a><span>${t(c.f)}</span></li>`).join("")}</ul></div></div></section>
  <section id="contacto" class="zona" data-toma="cierre"><div class="vista"><div class="libre"><h2>${u("cierreT")}</h2><p class="rol">${u("cierreP")} <span class="hora">${u("hora")} <time></time>.</span></p>
    <div class="acciones"><a class="boton" href="${w}" ${ext}>${u("wsp")}</a><a class="boton claro" href="${ENLACES.linkedin}" ${ext}>LinkedIn</a><a class="boton claro" href="${ENLACES.github}" ${ext}>GitHub</a><a class="boton claro" href="${ENLACES.cv}" download>${u("cv")}</a></div></div></div></section>
</main>
<nav class="tira" aria-label="${u("navProy")}">${orden.map((p) => `<button type="button" data-ir="${p.id}">${t(p.nombre)}</button>`).join("")}</nav>
<div class="barra-uso" hidden><button type="button" class="boton" data-salir>${u("salir")}</button><span></span><a class="enlace" ${ext} hidden>${u("pestana")}</a></div>`;
}

// ---------- mesa 3D ----------
let mesa = null;
let zonas = [];
let activa = null;
const pantallaDe = (p) => (p.movil ? mesa.celular : mesa.monitor);
const fotoDe = (p) => p.fotos[indice.get(p.id) ?? 0];

// Las capturas vecinas se bajan antes de llegar a ellas.
function precargar(i) {
  for (const d of [1, 2, -1, 3]) {
    const id = zonas[i + d]?.dataset.p;
    const f = id && fotoDe(porId[id]);
    if (f) cargar(f.src).catch(() => {});
  }
  const p = porId[zonas[i]?.dataset.p];
  if (p?.fotos.length > 1) cargar(p.fotos[((indice.get(p.id) ?? 0) + 1) % p.fotos.length].src).catch(() => {});
}

// Al ver la mesa completa las pantallas me presentan; los proyectos aparecen recién al bajar.
const ENTRADA = new Set(["ancha", "cierre"]);
function portada() {
  mesa?.monitor.vivo(codigo(idioma));
  mesa?.celular.vivo(bloqueo(idioma));
}

const ponerHora = () => {
  const e = $(".hora time");
  if (e) e.textContent = new Intl.DateTimeFormat(idioma === "es" ? "es-PE" : "en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/Lima" }).format(new Date());
};
setInterval(ponerHora, 5000);

function activar(z) {
  activa?.classList.remove("activa");
  activa = z;
  z.classList.add("activa");
  document.body.dataset.zona = z.dataset.p ? "proyecto" : z.dataset.toma;
  const p = porId[z.dataset.p];
  if (p) {
    mesa?.irA(p.movil ? "celular" : "monitor");
    if (mesa) {
      vacio = p;
      pantallaDe(p).mostrar(fotoDe(p)?.src ?? null);
    }
    const tira = $(".tira");
    for (const b of tira.children) {
      const si = b.dataset.ir === p.id;
      b.setAttribute("aria-current", String(si));
      if (si) tira.scrollLeft = b.offsetLeft - tira.clientWidth / 2 + b.offsetWidth / 2;
    }
  } else {
    mesa?.irA(z.dataset.toma);
    if (ENTRADA.has(z.dataset.toma)) portada();
  }
  mesa?.libro(Number(z.dataset.libro ?? -1));
  mesa?.diploma(-1);
  if (mesa) precargar(zonas.indexOf(z));
}

function alScroll() {
  const y = innerHeight * 0.35;
  let z = zonas[0];
  let r = z.getBoundingClientRect();
  for (const x of zonas) {
    const q = x.getBoundingClientRect();
    if (q.top > y) break;
    z = x;
    r = q;
  }
  mesa?.avanzar(Math.max(0, Math.min(1, (y - r.top) / r.height)));
  if (z !== activa) activar(z);
}
const irA = (z) => {
  scrollTo({ top: z.getBoundingClientRect().top + scrollY + 2, behavior: "instant" });
  alScroll();
};

function elegirTecla(f, k) {
  tecla = [f, k];
  $("#info").innerHTML = infoTecla();
  document.querySelectorAll(".teclas button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.f) === f && Number(b.dataset.k) === k)));
  mesa?.elegirTecla(f, k);
}

function pasar(p, d) {
  const n = p.fotos.length;
  if (n < 2) return;
  const i = ((indice.get(p.id) ?? 0) + d + n) % n;
  indice.set(p.id, i);
  const z = $(`.zona[data-p="${p.id}"]`);
  $(".vistas span", z).textContent = `${i + 1} ${tx(ui.de)} ${n}`;
  Object.assign($(".respaldo", z), p.fotos[i]);
  if (mesa) {
    pantallaDe(p).mostrar(p.fotos[i].src);
    precargar(zonas.indexOf(z));
  }
}

// ---------- usar un proyecto dentro de su pantalla ----------
// La demo es HTML normal; una transformación de perspectiva la calza en las 4 esquinas del equipo.
const uso = document.createElement("div");
uso.className = "uso";
uso.hidden = true;
let cerrarDemo = null;
let usando = null;

function calzar(w, h, [a, b, c, d]) {
  const dx1 = b[0] - c[0];
  const dy1 = b[1] - c[1];
  const dx2 = d[0] - c[0];
  const dy2 = d[1] - c[1];
  const sx = a[0] - b[0] + c[0] - d[0];
  const sy = a[1] - b[1] + c[1] - d[1];
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const k = (dx1 * sy - sx * dy1) / den;
  const m = [b[0] - a[0] + g * b[0], b[1] - a[1] + g * b[1], 0, g, d[0] - a[0] + k * d[0], d[1] - a[1] + k * d[1], 0, k, 0, 0, 1, 0, a[0], a[1], 0, 1];
  [0, 1, 3].forEach((i) => (m[i] /= w));
  [4, 5, 7].forEach((i) => (m[i] /= h));
  return `matrix3d(${m.map((x) => x.toFixed(8)).join()})`;
}

async function probar(p) {
  const web = p.probar.url;
  const angosta = innerWidth < 821 || !mesa;
  usando = p;
  const [w, h] = p.movil ? [430, 939] : [1280, 800];
  uso.className = `uso${angosta ? " hoja" : ""}${p.movil ? " movil" : ""}`;
  uso.style.cssText = angosta ? "" : `width:${w}px;height:${h}px`;
  uso.hidden = false;
  raiz.classList.add("usando");
  const barra = $(".barra-uso");
  barra.hidden = false;
  $("span", barra).textContent = tx(p.probar.app ? ui.prueba : p.probar.muestra ? ui.muestra : ui.real);
  const a = $("a", barra);
  a.hidden = !web;
  if (web) a.href = web;
  if (!angosta) mesa.usar(p.movil ? "celular" : "monitor", (q) => (uso.style.transform = calzar(w, h, q)));
  if (web) {
    uso.innerHTML = `<iframe src="${web}" title="${t(p.nombre)}" allow="clipboard-write"></iframe>`;
    cerrarDemo = () => (uso.textContent = "");
  } else {
    const { montar } = await import("./demos/index.js");
    if (usando === p) cerrarDemo = montar(p.probar.app, uso, idioma);
  }
  $("[data-salir]", barra).focus({ preventScroll: true });
}

function salir() {
  if (!usando) return;
  const p = usando;
  usando = null;
  cerrarDemo?.();
  cerrarDemo = null;
  uso.textContent = "";
  uso.hidden = true;
  mesa?.soltar();
  raiz.classList.remove("usando");
  $(".barra-uso").hidden = true;
  $(`.zona[data-p="${p.id}"] [data-probar]`)?.focus({ preventScroll: true });
}

// ---------- montaje, idioma y tema ----------
const app = $("#app");
let vacio = null;
function pintar() {
  raiz.lang = idioma;
  document.title = tx(ui.titulo);
  $('meta[name="description"]').content = tx(ui.desc);
  app.innerHTML = plantilla();
  zonas = [...document.querySelectorAll(".zona")];
  activa = null;
  mesa?.teclado(capas.map((c) => [{ n: tx(c.capa), logos: [] }, ...c.teclas.map((k) => ({ n: tx(k.n), logos: k.logos }))]));
  ponerHora();
  elegirTecla(...tecla);
  alScroll();
}
function ponerTema(n) {
  tema = n;
  raiz.dataset.tema = n;
  guardar("tema", n);
  $('meta[name="theme-color"]').content = n === "noche" ? "#0a1329" : "#8fa5c6";
  mesa?.tema(n);
  const b = $("[data-tema]", app);
  b.innerHTML = n === "noche" ? ICO.sol : ICO.luna;
  b.setAttribute("aria-label", tx(n === "noche" ? ui.aDia : ui.aNoche));
}

document.addEventListener("click", (e) => {
  const menu = $("[data-menu]");
  const enMenu = e.target.closest("[data-menu]");
  if (!enMenu && menu.getAttribute("aria-expanded") === "true") menu.setAttribute("aria-expanded", "false");
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    e.preventDefault();
    history.replaceState(null, "", a.hash);
    return irA($(a.hash));
  }
  const b = e.target.closest("button");
  if (!b || uso.contains(b)) return;
  const d = b.dataset;
  const z = b.closest(".zona");
  const p = porId[z?.dataset.p];
  if ("menu" in d) menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  else if ("idioma" in d) {
    idioma = idioma === "es" ? "en" : "es";
    guardar("idioma", idioma);
    pintar();
    $("[data-idioma]").focus({ preventScroll: true });
  } else if ("tema" in d) ponerTema(tema === "noche" ? "dia" : "noche");
  else if (d.ir) irA($(`.zona[data-p="${d.ir}"]`));
  else if ("probar" in d) probar(p);
  else if ("salir" in d) salir();
  else if (d.paso) pasar(p, Number(d.paso));
  else if (d.f) elegirTecla(Number(d.f), Number(d.k));
  else if ("mas" in d) {
    const si = z.classList.toggle("abierta");
    si ? abiertas.add(p.id) : abiertas.delete(p.id);
    b.setAttribute("aria-expanded", String(si));
    b.textContent = tx(si ? ui.menos : ui.mas);
  }
});
// Señalar un certificado de la lista adelanta su diploma en la pared.
for (const [ev, si] of [["pointerover", 1], ["focusin", 1], ["pointerout", 0], ["focusout", 0]])
  document.addEventListener(ev, (e) => {
    const li = e.target.closest?.("[data-cert]");
    if (li) mesa?.diploma(si ? Number(li.dataset.cert) : -1);
  });
addEventListener("keydown", (e) => e.key === "Escape" && salir());
// Las fichas ocultas no reciben foco: al salir de la última (o primera) con Tab, se pasa a la zona vecina.
document.addEventListener("keydown", (e) => {
  if (!mesa || usando || e.key !== "Tab" || !activa.contains(document.activeElement)) return;
  const f = [...activa.querySelectorAll("a[href], button:not(:disabled)")];
  if (document.activeElement !== f.at(e.shiftKey ? 0 : -1)) return;
  const z = zonas[zonas.indexOf(activa) + (e.shiftKey ? -1 : 1)];
  if (!z) return;
  e.preventDefault();
  irA(z);
  [...z.querySelectorAll("a[href], button:not(:disabled)")].at(e.shiftKey ? -1 : 0)?.focus({ preventScroll: true });
});

document.body.append(uso);
const { nivel, fijo } = nivelInicial();
if (nivel >= 0 && hayWebGL()) {
  raiz.classList.add("con-3d");
  pintar();
  try {
    const { crearEscena } = await import("./escena/escena.js");
    await document.fonts?.load('600 40px "Schibsted Grotesk"').catch(() => {});
    mesa = crearEscena($("#escena"), {
      tema,
      nivel,
      fijo,
      // Ni con lo mínimo va fluido: se queda la versión sin 3D, en el mismo sitio de la página.
      alRendirse() {
        const i = zonas.indexOf(activa);
        salir();
        mesa = null;
        raiz.classList.remove("con-3d");
        pintar();
        irA(zonas[i] ?? zonas[0]);
      },
      alTecla: elegirTecla,
      empresas: experiencia.map((e) => ({ nombre: e.empresa, ...e.libro })),
      diplomas: colgados.map((c) => c.img),
      alTocar(tipo, i) {
        if (tipo === "libro") irA($(`[data-libro="${i}"]`));
        else if (activa?.id === "estudios") open(colgados[i].href, "_blank", "noopener");
        else irA($("#estudios"));
      },
      alPulsar(equipo) {
        const p = porId[activa?.dataset.p];
        if (!p) return activa?.id === "inicio" && irA($(equipo === "celular" ? '[data-p="novaapp"]' : "#proyectos"));
        if ((equipo === "celular") !== Boolean(p.movil)) return;
        if (p.probar) probar(p);
        else pasar(p, 1);
      },
    });
    mesa.monitor.vacia = (g, c) => {
      g.fillStyle = "#101f43";
      g.fillRect(0, 0, c.width, c.height);
      if (!vacio) return;
      g.fillStyle = "#eef3fc";
      g.textAlign = "center";
      g.font = `850 ${c.width * 0.07}px "Schibsted Grotesk", sans-serif`;
      g.fillText(tx(vacio.nombre), c.width / 2, c.height * 0.48);
      g.fillStyle = "#b4c5ec";
      g.font = `500 ${c.width * 0.03}px "Schibsted Grotesk", sans-serif`;
      g.fillText(tx(ui.sinFotos), c.width / 2, c.height * 0.57);
    };
    window.mesa = import.meta.env.DEV ? mesa : undefined;
  } catch (err) {
    console.error(err);
    raiz.classList.remove("con-3d");
    mesa = null;
  }
}
pintar();
addEventListener("scroll", alScroll, { passive: true });
addEventListener("resize", () => {
  if (usando) salir();
  alScroll();
});
if (location.hash && $(location.hash)) irA($(location.hash));
