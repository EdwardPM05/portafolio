// Muestras de los sistemas internos: misma idea, datos inventados.
import { azar, esc, tiempos } from "./util.js";

export function turnos(root, L) {
  const T = tiempos();
  const areas = [
    ["V", L("Ventas", "Sales")],
    ["A", L("Atención al cliente", "Customer care")],
    ["R", L("Recojo de equipos", "Device pickup")],
  ];
  const num = { V: 12, A: 7, R: 3 };
  const fila = ["V-11", "A-07"];
  num.V = 11;
  let actual = "V-10";
  let modulo = 1;
  let aviso = "";
  const pintar = (nuevo) => {
    root.innerHTML = `<div class="d d-turnos">
      <section class="tele" aria-live="polite"><p>${L("Turno", "Now serving")}</p><strong class="${nuevo ? "salta" : ""}">${actual}</strong><p>${L("Módulo", "Desk")} ${modulo}</p>
        <div class="espera"><h3>${L("En espera", "Waiting")}</h3><ol>${fila.slice(0, 6).map((f) => `<li>${f}</li>`).join("") || `<li class="nada">${L("Nadie en espera", "No one waiting")}</li>`}</ol></div></section>
      <section class="tablet"><h2>${L("¿En qué te ayudamos?", "How can we help?")}</h2>
        ${areas.map(([k, n]) => `<button data-area="${k}">${n}</button>`).join("")}
        <p class="ticket">${aviso || L("Toca una opción para sacar tu turno.", "Tap an option to get your ticket.")}</p>
        <button class="llamar" data-llamar ${fila.length ? "" : "disabled"}>${L("Personal: llamar al siguiente", "Staff: call next")}</button></section></div>`;
  };
  root.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.area) {
      const k = b.dataset.area;
      const c = `${k}-${String(++num[k]).padStart(2, "0")}`;
      fila.push(c);
      aviso = L(`Tu turno es <b>${c}</b>. Hay ${fila.length - 1} antes que tú.`, `Your ticket is <b>${c}</b>. ${fila.length - 1} ahead of you.`);
      pintar();
    } else if (fila.length) {
      actual = fila.shift();
      modulo = 1 + Math.floor(Math.random() * 3);
      aviso = "";
      pintar(true);
    }
  };
  pintar();
  return T.limpiar;
}

export function flota(root, L) {
  const T = tiempos();
  const equipos = ["Rosa M.", "Julio C.", "Diana P.", "Marco T.", "Elena V."].map((n, i) => ({
    n: `${L("Técnico", "Technician")} ${i + 1}: ${n}`,
    x: 14 + ((i * 37) % 72),
    y: 18 + ((i * 23) % 60),
    bat: 92 - i * 14,
    pol: { camara: false, apps: true, ajustes: true },
  }));
  const pol = [
    ["camara", L("Bloquear la cámara", "Block the camera")],
    ["apps", L("Solo apps autorizadas", "Approved apps only")],
    ["ajustes", L("Proteger los ajustes", "Protect settings")],
  ];
  let sel = 0;
  const log = [L("Flota conectada", "Fleet connected")];
  const hora = () => new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
  const anotar = (t) => {
    log.unshift(`${hora()} · ${t}`);
    log.length = Math.min(log.length, 7);
  };
  root.innerHTML = `<div class="d d-flota"><div class="mapa"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22H100M0 48H100M0 74H100M18 0V100M42 0V100M66 0V100M86 0V100M0 95 60 0" /><path class="rio" d="M0 60C25 52 40 66 60 58S90 50 100 56"/></svg><div class="puntos"></div></div><aside></aside></div>`;
  const pts = root.querySelector(".puntos");
  const as = root.querySelector("aside");
  pts.innerHTML = equipos.map((e, i) => `<button data-i="${i}" aria-label="${esc(e.n)}"><span>${i + 1}</span></button>`).join("");
  const mover = () => [...pts.children].forEach((b, i) => ((b.style.left = `${equipos[i].x}%`), (b.style.top = `${equipos[i].y}%`), b.classList.toggle("sel", i === sel)));
  const panel = () => {
    const e = equipos[sel];
    as.innerHTML = `<h2>${esc(e.n)}</h2><p>${L("Batería", "Battery")} ${e.bat}%</p>${pol.map(([k, t]) => `<label><input type="checkbox" data-p="${k}" ${e.pol[k] ? "checked" : ""}> ${t}</label>`).join("")}
      <button data-chip>${L("Simular cambio de chip", "Simulate SIM swap")}</button><h3>${L("Eventos", "Events")}</h3><ul>${log.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  };
  root.onclick = (ev) => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.i) sel = Number(b.dataset.i);
    else anotar(L(`Alerta: chip distinto en el equipo ${sel + 1}`, `Alert: different SIM in device ${sel + 1}`));
    mover();
    panel();
  };
  root.onchange = (ev) => {
    const k = ev.target.dataset.p;
    if (!k) return;
    equipos[sel].pol[k] = ev.target.checked;
    anotar(`${pol.find((x) => x[0] === k)[1]}: ${ev.target.checked ? L("activado", "on") : L("desactivado", "off")} (${sel + 1})`);
    panel();
  };
  T.cada(() => {
    for (const e of equipos) {
      e.x = Math.max(6, Math.min(94, e.x + (Math.random() - 0.5) * 7));
      e.y = Math.max(8, Math.min(90, e.y + (Math.random() - 0.5) * 7));
    }
    mover();
  }, 1600);
  mover();
  panel();
  return T.limpiar;
}

export function bot(root, L) {
  const T = tiempos();
  const lead = { nombre: "", dni: "", distrito: "", plan: "", asesor: "" };
  const campos = [
    ["nombre", L("Nombre", "Name")],
    ["dni", L("DNI", "ID number")],
    ["distrito", L("Distrito", "District")],
    ["plan", "Plan"],
    ["asesor", L("Asesor", "Agent")],
  ];
  const pasos = {
    nombre: [L("Hola, soy el asistente de la tienda. ¿Cómo te llamas?", "Hi, I'm the store assistant. What's your name?"), []],
    dni: [L("Mucho gusto. Escríbeme tu DNI, son 8 dígitos. Puedes inventarlo.", "Nice to meet you. Type your ID, 8 digits. You can make it up."), ["12345678"]],
    distrito: [L("¿En qué distrito vives?", "Which district do you live in?"), ["Surco", "Los Olivos", "Comas"]],
    plan: [L("¿Qué velocidad buscas?", "What speed are you looking for?"), ["200 Mbps", "400 Mbps", "600 Mbps"]],
  };
  const orden = ["nombre", "dni", "distrito", "plan"];
  let i = 0;
  const msgs = [];
  let escribe = false;
  root.innerHTML = `<div class="d d-bot"><section class="chat"><header>${L("Asistente de la tienda", "Store assistant")}</header><div class="msgs" aria-live="polite"></div><div class="rapidas"></div><form><input autocomplete="off" aria-label="${L("Mensaje", "Message")}" placeholder="${L("Escribe un mensaje", "Type a message")}"><button>${L("Enviar", "Send")}</button></form></section>
    <aside><h2>${L("Lo que ve el asesor", "What the agent sees")}</h2><dl></dl></aside></div>`;
  const $ = (s) => root.querySelector(s);
  const pintar = () => {
    const m = $(".msgs");
    m.innerHTML = msgs.map(([q, t]) => `<p class="${q}">${esc(t)}</p>`).join("") + (escribe ? `<p class="bot escribe"><i></i><i></i><i></i></p>` : "");
    m.scrollTop = 1e5;
    const op = escribe || i >= orden.length ? [] : pasos[orden[i]][1];
    $(".rapidas").innerHTML = (i >= orden.length && !escribe ? [L("Empezar de nuevo", "Start over")] : op).map((o) => `<button type="button">${esc(o)}</button>`).join("");
    $("dl").innerHTML = campos.map(([k, t]) => `<div><dt>${t}</dt><dd>${esc(lead[k]) || `<span>${L("pendiente", "pending")}</span>`}</dd></div>`).join("");
  };
  const decir = (t, ms = 900) => {
    escribe = true;
    pintar();
    T.luego(() => {
      escribe = false;
      msgs.push(["bot", t]);
      pintar();
    }, ms);
  };
  const recibir = (t) => {
    if (!t || escribe) return;
    if (i >= orden.length) {
      Object.keys(lead).forEach((k) => (lead[k] = ""));
      msgs.length = 0;
      i = 0;
      return decir(pasos.nombre[0], 500);
    }
    msgs.push(["yo", t]);
    const k = orden[i];
    if (k === "dni" && !/^\d{8}$/.test(t.replace(/\s/g, ""))) return decir(L("Ese DNI no es válido: deben ser 8 dígitos. ¿Lo escribes otra vez?", "That ID isn't valid: it must be 8 digits. Could you type it again?"));
    lead[k] = k === "nombre" ? t.slice(0, 40) : t.slice(0, 24);
    i++;
    if (i < orden.length) return decir(pasos[orden[i]][0]);
    lead.asesor = azar(["Carla", "Renzo", "Milagros"]);
    decir(L(`Listo, ${lead.nombre}. Te paso con ${lead.asesor}, que atiende ${lead.distrito}.`, `Done, ${lead.nombre}. I'm handing you to ${lead.asesor}, who covers ${lead.distrito}.`));
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    const inp = $("input");
    recibir(inp.value.trim());
    inp.value = "";
  };
  root.onclick = (e) => e.target.closest(".rapidas button") && recibir(e.target.textContent);
  decir(pasos.nombre[0], 600);
  return T.limpiar;
}

export function tv(root, L) {
  const T = tiempos();
  const canales = [
    [L("Andes Noticias", "Andes News"), L("Titulares de la noche", "Evening headlines"), L("El tiempo", "Weather"), "#2459b8"],
    [L("Cancha Viva", "Live Pitch"), L("Fútbol de barrio", "Street football"), L("Resumen del día", "Daily recap"), "#1f7a4d"],
    [L("Cine Ventana", "Window Cinema"), L("La última función", "The last screening"), L("Cortos peruanos", "Peruvian shorts"), "#8a2f4a"],
    [L("Kids Llama", "Llama Kids"), L("Aventuras en la puna", "Highland adventures"), L("Canciones", "Songs"), "#c26a12"],
    [L("Cocina 24", "Kitchen 24"), L("Ají de gallina fácil", "Easy ají de gallina"), L("Postres", "Desserts"), "#7a5a1c"],
    [L("Ruta Verde", "Green Route"), L("Bosques de neblina", "Cloud forests"), L("Caminos", "Trails"), "#256b6b"],
  ];
  let sel = 0;
  let on = 0;
  let guia = true;
  root.innerHTML = `<div class="d d-tv" tabindex="0"><canvas width="640" height="400"></canvas><div class="capa"></div><div class="mando" aria-label="${L("Control remoto", "Remote control")}"><button data-k="ArrowUp" aria-label="${L("Arriba", "Up")}">▲</button><button data-k="ArrowLeft" aria-label="${L("Ocultar guía", "Hide guide")}">◀</button><button data-k="Enter">OK</button><button data-k="ArrowRight" aria-label="${L("Mostrar guía", "Show guide")}">▶</button><button data-k="ArrowDown" aria-label="${L("Abajo", "Down")}">▼</button></div></div>`;
  const caja = root.firstChild;
  const g = root.querySelector("canvas").getContext("2d");
  const capa = root.querySelector(".capa");
  const pintar = () => {
    const c = canales[on];
    capa.innerHTML = guia
      ? `<div class="guia"><h2>${L("Canales", "Channels")}</h2><ul>${canales.map((x, i) => `<li class="${i === sel ? "sel" : ""}"><b>${101 + i}</b><span>${x[0]}<small>${x[1]}</small></span>${i === on ? `<em>${L("Viendo", "Watching")}</em>` : ""}</li>`).join("")}</ul></div>`
      : `<div class="franja"><b>${101 + on}</b><div><strong>${c[0]}</strong><p>${L("Ahora", "Now")}: ${c[1]} · ${L("Después", "Next")}: ${c[2]}</p></div></div>`;
  };
  // El "canal": un paisaje animado con el color de cada uno.
  let t = 0;
  T.cada(() => {
    t += 0.03;
    g.fillStyle = canales[on][3];
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = "rgba(255,244,214,.85)";
    g.beginPath();
    g.arc(440 + Math.sin(t * 0.3) * 60, 130, 46, 0, 7);
    g.fill();
    for (let k = 0; k < 4; k++) {
      g.fillStyle = `rgba(8,16,36,${0.2 + k * 0.17})`;
      g.beginPath();
      g.moveTo(0, 400);
      for (let x = 0; x <= 640; x += 16) g.lineTo(x, 210 + k * 42 + Math.sin(x * 0.011 * (k + 1) + t * (0.3 + k * 0.35) + on) * 26);
      g.lineTo(640, 400);
      g.fill();
    }
  }, 33);
  const tecla = (k) => {
    if (k === "ArrowUp" || k === "ArrowDown") {
      sel = (sel + (k === "ArrowUp" ? -1 : 1) + canales.length) % canales.length;
      if (!guia) on = sel;
    } else if (k === "Enter") {
      if (guia) on = sel;
      guia = !guia;
    } else if (k === "ArrowRight") guia = true;
    else if (k === "ArrowLeft") guia = false;
    else return false;
    pintar();
    return true;
  };
  root.onkeydown = (e) => tecla(e.key) && e.preventDefault();
  root.onclick = (e) => {
    const k = e.target.closest("[data-k]")?.dataset.k;
    if (k) tecla(k);
    caja.focus({ preventScroll: true });
  };
  pintar();
  T.luego(() => caja.focus({ preventScroll: true }), 50);
  return T.limpiar;
}
