import { esc, soles, tiempos } from "./util.js";

export function semana(root, L) {
  const platos = [
    ["Lentejas con arroz", 6.5, 0, ["lentejas", "arroz", "cebolla"]],
    ["Tallarín verde", 9.8, 1, ["fideos", "espinaca", "queso fresco"]],
    ["Arroz a la cubana", 7.2, 0, ["arroz", "huevo", "plátano"]],
    ["Ají de gallina", 12.4, 2, ["pollo", "ají amarillo", "pan"]],
    ["Causa de verduras", 7.9, 0, ["papa amarilla", "limón", "palta"]],
    ["Estofado de pollo", 11.6, 2, ["pollo", "papa", "zanahoria"]],
    ["Tacu tacu", 6.9, 0, ["frejoles", "arroz", "huevo"]],
    ["Lomo saltado", 15.8, 2, ["carne", "tomate", "papa"]],
    ["Quinua atamalada", 8.6, 1, ["quinua", "queso fresco", "ají amarillo"]],
    ["Escabeche de pescado", 13.2, 2, ["pescado", "cebolla", "vinagre"]],
    ["Locro de zapallo", 7.8, 1, ["zapallo", "queso fresco", "choclo"]],
    ["Saltado de verduras", 8.1, 0, ["brócoli", "tomate", "cebolla"]],
  ];
  const dias = L("Lun Mar Mié Jue Vie Sáb Dom", "Mon Tue Wed Thu Fri Sat Sun").split(" ");
  let tope = 70;
  let sinCarne = false;
  let plan = [];
  let vista = "plan";
  const hechos = new Set();
  const validos = () => platos.filter((p) => !sinCarne || p[2] < 2);
  const total = () => plan.reduce((s, p) => s + p[1], 0);
  const armar = () => {
    // Al azar dentro del presupuesto; si no alcanza, cambia lo más caro por lo más barato que falte.
    const v = [...validos()].sort(() => Math.random() - 0.5);
    plan = v.slice(0, 7);
    const libres = v.slice(7).sort((a, b) => a[1] - b[1]);
    while (total() > tope && libres.length) {
      const i = plan.indexOf(plan.reduce((a, b) => (b[1] > a[1] ? b : a)));
      const n = libres.shift();
      if (n[1] >= plan[i][1]) break;
      plan[i] = n;
    }
    hechos.clear();
  };
  const pintar = () => {
    const t = total();
    const lista = [...new Set(plan.flatMap((p) => p[3]))].sort();
    root.innerHTML = `<div class="d d-semana"><header><h2>${vista === "plan" ? L("Tu semana", "Your week") : L("Lista de compras", "Shopping list")}</h2><p class="${t > tope ? "pasa" : ""}"><b>${soles(t)}</b> ${L("de", "of")} ${soles(tope)}</p></header>
      <div class="cuerpo">${
        vista === "plan"
          ? `<label class="tope">${L("Presupuesto", "Budget")}<input type="range" min="55" max="100" step="5" value="${tope}"></label>
        <label class="sin"><input type="checkbox" ${sinCarne ? "checked" : ""}> ${L("Sin carnes", "No meat or fish")}</label>
        <ul>${plan.map((p, i) => `<li><b>${dias[i]}</b><span>${p[0]}<small>${soles(p[1])}</small></span><button data-c="${i}" aria-label="${L("Cambiar", "Swap")} ${p[0]}">${L("Cambiar", "Swap")}</button></li>`).join("")}</ul>${t > tope ? `<p class="ojo">${L("Con ese presupuesto no alcanza para siete platos distintos.", "That budget doesn't cover seven different dishes.")}</p>` : ""}`
          : `<ul class="compras">${lista.map((x) => `<li><label><input type="checkbox" data-x="${x}" ${hechos.has(x) ? "checked" : ""}> ${x}</label></li>`).join("")}</ul><p>${hechos.size} ${L("de", "of")} ${lista.length} ${L("en la bolsa", "in the bag")}</p>`
      }</div>
      <footer><button data-v="${vista === "plan" ? "lista" : "plan"}">${vista === "plan" ? L("Ver compras", "See shopping") : L("Volver al plan", "Back to plan")}</button><button class="fuerte" data-armar>${L("Armar otra semana", "Plan another week")}</button></footer></div>`;
  };
  root.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.c) {
      const i = Number(b.dataset.c);
      const libres = validos().filter((p) => !plan.includes(p));
      if (libres.length) plan[i] = libres[Math.floor(Math.random() * libres.length)];
    } else if (b.dataset.v) vista = b.dataset.v;
    else {
      vista = "plan";
      armar();
    }
    pintar();
  };
  root.onchange = (e) => {
    const t = e.target;
    if (t.type === "range") {
      tope = Number(t.value);
      armar();
    } else if (t.dataset.x) t.checked ? hechos.add(t.dataset.x) : hechos.delete(t.dataset.x);
    else {
      sinCarne = t.checked;
      armar();
    }
    pintar();
  };
  armar();
  pintar();
}

export function nota(root, L) {
  const c = [
    ["HTTPS", 20, L("Todo el tráfico va cifrado", "All traffic is encrypted")],
    ["Strict-Transport-Security", 12, L("El navegador nunca vuelve a HTTP", "The browser never goes back to HTTP")],
    ["Content-Security-Policy", 16, L("Limita de dónde se carga código", "Limits where code can load from")],
    ["X-Frame-Options", 8, L("Nadie puede meter la web en otra", "No one can embed the site in another")],
    ["X-Content-Type-Options", 7, L("El navegador no adivina el tipo de archivo", "The browser doesn't guess file types")],
    ["Referrer-Policy", 6, L("No filtra la dirección visitada", "Doesn't leak the visited address")],
    ["Permissions-Policy", 6, L("Cámara y micrófono bajo control", "Camera and microphone under control")],
    [L("Cookies seguras", "Secure cookies"), 12, L("La sesión no se puede leer desde un script", "The session can't be read by a script")],
    ["SPF + DKIM + DMARC", 13, L("Nadie envía correos en tu nombre", "No one sends email in your name")],
  ].map((x, i) => ({ n: x[0], p: x[1], t: x[2], on: i === 0 || i === 4 || i === 7 }));
  const letra = (p) => (p >= 97 ? "A+" : p >= 85 ? "A" : p >= 70 ? "B" : p >= 55 ? "C" : p >= 40 ? "D" : "F");
  const pintar = () => {
    const p = c.filter((x) => x.on).reduce((s, x) => s + x.p, 0);
    root.innerHTML = `<div class="d d-nota"><section><h2>${L("Una web de ejemplo", "A sample website")}</h2><strong data-l="${letra(p)[0]}">${letra(p)}</strong><p>${p} ${L("de 100 puntos", "of 100 points")}</p><p>${L("Activa cada protección y mira cómo sube la nota. Son 9 de los 19 controles que revisa Qhawana.", "Turn on each protection and watch the grade climb. These are 9 of the 19 checks Qhawana runs.")}</p></section>
    <ul>${c.map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${x.on ? "checked" : ""}><span><b>${x.n}</b>${x.t}</span></label></li>`).join("")}</ul></div>`;
  };
  root.onchange = (e) => {
    const i = e.target.dataset.i;
    c[i].on = e.target.checked;
    pintar();
    root.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true });
  };
  pintar();
}

export function limpieza(root, L) {
  const T = tiempos();
  let items = [
    ["v", L("Archivos temporales de Windows", "Windows temporary files"), 2.4, L("Restos que Windows ya no usa.", "Leftovers Windows no longer uses.")],
    ["v", L("Caché del navegador", "Browser cache"), 1.8, L("Copias de páginas; se vuelven a crear solas.", "Page copies; they rebuild themselves.")],
    ["v", L("Papelera de reciclaje", "Recycle Bin"), 3.1, L("Lo que ya habías borrado.", "Things you had already deleted.")],
    ["a", L("Descargas de más de 6 meses", "Downloads older than 6 months"), 7.6, L("Puede haber algo tuyo: revísalo antes.", "There may be something of yours: check first.")],
    ["a", L("Caché de un juego", "Game cache"), 5.2, L("Se borra sin perder partidas, pero tardará más al abrir.", "Safe for your saves, but it will open more slowly.")],
    ["r", "pagefile.sys", 8.0, L("Memoria virtual de Windows. No se toca.", "Windows virtual memory. Do not touch.")],
  ].map((x) => ({ c: x[0], n: x[1], g: x[2], d: x[3], on: x[0] === "v" }));
  const nom = { v: L("Borrar sin miedo", "Safe to delete"), a: L("Revisar antes", "Check first"), r: L("No tocar", "Do not touch") };
  let paso = "lista";
  let libre = 0;
  const pintar = () => {
    const sel = items.filter((x) => x.on);
    const t = sel.reduce((s, x) => s + x.g, 0);
    root.innerHTML = `<div class="d d-limpieza"><header><h2>Limpiador PC</h2><p>${libre ? L(`Ya liberaste ${libre.toFixed(1)} GB`, `You freed ${libre.toFixed(1)} GB`) : L("Análisis terminado", "Scan finished")}</p></header>
      <ul>${items.map((x, i) => `<li class="${x.c}"><label><input type="checkbox" data-i="${i}" ${x.on ? "checked" : ""} ${x.c === "r" || paso === "borra" ? "disabled" : ""}><span><b>${esc(x.n)}</b>${x.d}</span></label><em>${nom[x.c]}</em><strong>${x.g.toFixed(1)} GB</strong></li>`).join("")}</ul>
      <footer>${
        paso === "confirma"
          ? `<p>${L(`¿Borrar ${sel.length} elementos? Liberas ${t.toFixed(1)} GB.`, `Delete ${sel.length} items? You free ${t.toFixed(1)} GB.`)}</p><button data-no>${L("Cancelar", "Cancel")}</button><button class="peligro" data-si>${L("Sí, borrar", "Yes, delete")}</button>`
          : paso === "borra"
            ? `<div class="barra-p"><i></i></div>`
            : `<p>${sel.length} ${L("marcados", "selected")}, ${t.toFixed(1)} GB</p><button class="fuerte" data-borrar ${sel.length ? "" : "disabled"}>${L("Borrar lo marcado", "Delete selected")}</button>`
      }</footer></div>`;
  };
  root.onchange = (e) => {
    items[e.target.dataset.i].on = e.target.checked;
    paso = "lista";
    pintar();
  };
  root.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("borrar" in b.dataset) paso = "confirma";
    if ("no" in b.dataset) paso = "lista";
    if ("si" in b.dataset) {
      paso = "borra";
      T.luego(() => {
        libre += items.filter((x) => x.on).reduce((s, x) => s + x.g, 0);
        items = items.filter((x) => !x.on);
        paso = "lista";
        pintar();
      }, 1500);
    }
    pintar();
  };
  pintar();
  return T.limpiar;
}

function terminal(root, L, { titulo, inicio, ejecutar, sugeridos }) {
  const T = tiempos();
  root.innerHTML = `<div class="d d-term"><header>${titulo}</header><div class="sal" aria-live="polite"></div><div class="sug">${sugeridos.map((s) => `<button type="button">${esc(s)}</button>`).join("")}</div><form><label>C:\\&gt;<input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${L("Comando", "Command")}"></label></form></div>`;
  const sal = root.querySelector(".sal");
  const inp = root.querySelector("input");
  const hist = [];
  let h = 0;
  const decir = (t, c = "") => {
    const p = document.createElement("pre");
    p.className = c;
    p.textContent = t;
    sal.append(p);
    sal.scrollTop = 1e6;
  };
  const correr = (x) => {
    const c = x.trim();
    if (!c) return;
    hist.push(c);
    h = hist.length;
    decir(`C:\\> ${c}`, "cmd");
    if (c === "cls" || c === "clear") sal.textContent = "";
    else ejecutar(c, decir, T);
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    correr(inp.value);
    inp.value = "";
  };
  root.onclick = (e) => {
    if (e.target.closest(".sug button")) correr(e.target.textContent);
    if (!getSelection().toString()) inp.focus({ preventScroll: true });
  };
  root.onkeydown = (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    h = Math.max(0, Math.min(hist.length, h + (e.key === "ArrowUp" ? -1 : 1)));
    inp.value = hist[h] ?? "";
  };
  inicio(decir);
  T.luego(() => inp.focus({ preventScroll: true }), 50);
  return T.limpiar;
}

export function puertos(root, L) {
  let ps = [
    [3000, 8124, "node.exe"],
    [5173, 9012, "node.exe"],
    [5432, 4410, "postgres.exe"],
    [6379, 3388, "redis-server.exe"],
    [8080, 7756, "java.exe"],
  ];
  const tabla = (l) => [L("Puerto   PID     Proceso", "Port     PID     Process"), ...l.map(([a, b, c]) => `${String(a).padEnd(9)}${String(b).padEnd(8)}${c}`)].join("\n");
  const ayuda = L(
    "controlports list                  Listar todos los puertos\ncontrolports find <nombre>         Buscar un proceso\ncontrolports info <puerto>         Ver un puerto\ncontrolports kill --port <puerto>  Cerrar por puerto\ncontrolports kill --pid <pid>      Cerrar por PID",
    "controlports list                  List every port\ncontrolports find <name>           Find a process\ncontrolports info <port>           Inspect a port\ncontrolports kill --port <port>    Close by port\ncontrolports kill --pid <pid>      Close by PID",
  );
  return terminal(root, L, {
    titulo: "ControlPorts",
    sugeridos: ["controlports list", "controlports find node", "controlports kill --port 3000", "controlports"],
    inicio: (d) => d(L("El puerto 3000 está ocupado y no sabes por qué. Averígualo.", "Port 3000 is busy and you don't know why. Find out."), "ok"),
    ejecutar(c, d) {
      const [p, sub, a, b] = c.split(/\s+/);
      if (p !== "controlports") return d(L(`"${p}" no se reconoce. Prueba con controlports.`, `"${p}" is not recognised. Try controlports.`), "mal");
      if (!sub) return d(ayuda);
      if (sub === "list") return d(ps.length ? tabla(ps) : L("No hay puertos en uso.", "No ports in use."));
      if (sub === "find") {
        const l = ps.filter((x) => x[2].includes((a ?? "").toLowerCase()));
        return d(l.length ? tabla(l) : L("Sin resultados.", "No results."));
      }
      if (sub === "info") {
        const x = ps.find((y) => y[0] === Number(a));
        return d(x ? tabla([x]) : L(`El puerto ${a ?? "?"} está libre.`, `Port ${a ?? "?"} is free.`));
      }
      if (sub === "kill") {
        const k = a === "--pid" ? 1 : a === "--port" ? 0 : -1;
        const x = k >= 0 && ps.find((y) => y[k] === Number(b));
        if (!x) return d(L("No encontré ese proceso.", "I couldn't find that process."), "mal");
        ps = ps.filter((y) => y !== x);
        return d(L(`${x[2]} terminado. El puerto ${x[0]} quedó libre.`, `${x[2]} closed. Port ${x[0]} is now free.`), "ok");
      }
      d(ayuda);
    },
  });
}

export function git(root, L) {
  let paso = 0;
  let nombre = "";
  return terminal(root, L, {
    titulo: "Gracias-Edward",
    sugeridos: ["gracias-edward", L("Agrega el carrito", "Add the cart"), L("privado", "private")],
    inicio: (d) => d(L("Escribe gracias-edward para subir tu proyecto a GitHub.", "Type gracias-edward to push your project to GitHub."), "ok"),
    ejecutar(c, d, T) {
      if (c === "gracias-edward") {
        paso = 1;
        d(L("Git no estaba iniciado: listo, ya lo inicié.\n¿Qué hiciste en esta tarea?", "Git wasn't initialised: done.\nWhat did you do in this task?"));
      } else if (paso === 1) {
        nombre = c;
        paso = 2;
        d(L(`Commit creado: "${c}"\n¿El repositorio será publico o privado?`, `Commit created: "${c}"\nWill the repository be public or private?`));
      } else if (paso === 2) {
        const priv = /^pri/i.test(c);
        paso = 0;
        d(L("Creando el repositorio en GitHub...", "Creating the repository on GitHub..."));
        T.luego(() => d(L(`Listo. Subí "${nombre}" a un repositorio ${priv ? "privado" : "público"}.\nGracias, Edward.`, `Done. Pushed "${nombre}" to a ${priv ? "private" : "public"} repository.\nThanks, Edward.`), "ok"), 900);
      } else d(L("Empieza con gracias-edward.", "Start with gracias-edward."), "mal");
    },
  });
}

/** Pocas opciones: a la vista y con un toque, en vez de una lista desplegable. */
const elige = (titulo, nombre, opciones) => `<fieldset class="elige"><legend>${titulo}</legend>${opciones.map((o, i) => `<label><input type="radio" name="${nombre}" value="${o}" ${i ? "" : "checked"}>${o}</label>`).join("")}</fieldset>`;

export function formulario(root, L) {
  const paises = {
    [L("Perú", "Peru")]: ["DNI", () => num(8), () => `9${num(8)}`, ["Quispe", "Huamán", "Rojas"], ["Lima", "Cusco", "Trujillo"], ["BCP", "Interbank", "BBVA"]],
    [L("México", "Mexico")]: ["RFC", () => `${let4()}${num(6)}${let4().slice(1)}`, () => `55${num(8)}`, ["Hernández", "López", "Ramírez"], ["Puebla", "Mérida", "Toluca"], ["Banorte", "BBVA", "Banamex"]],
    Chile: ["RUT", () => `${num(8)}-${num(1)}`, () => `9${num(8)}`, ["Muñoz", "Soto", "Contreras"], ["Santiago", "Temuco", "Arica"], ["Banco de Chile", "Santander", "BCI"]],
    Argentina: ["CUIT", () => `20-${num(8)}-${num(1)}`, () => `11${num(8)}`, ["Fernández", "Gómez", "Acosta"], ["Córdoba", "Rosario", "Salta"], ["Galicia", "Macro", "Nación"]],
  };
  const num = (n) => Array.from({ length: n }, (_, i) => Math.floor(Math.random() * (i ? 10 : 9)) + (i ? 0 : 1)).join("");
  const let4 = () => Array.from({ length: 4 }, () => String.fromCharCode(65 + Math.floor(Math.random() * 26))).join("");
  const uno = (l) => l[Math.floor(Math.random() * l.length)];
  const T = tiempos();
  const campos = [L("Nombre", "First name"), L("Apellido", "Last name"), "DNI", L("Celular", "Phone"), L("Correo", "Email"), L("Ciudad", "City"), L("Banco", "Bank")];
  root.innerHTML = `<div class="d d-form"><form><h2>${L("Registro de cliente", "Customer registration")}</h2>${campos.map((c, i) => `<label><span>${c}</span><input data-i="${i}" autocomplete="off"></label>`).join("")}</form><aside><h3>FastData</h3>${elige(L("País", "Country"), "pais", Object.keys(paises))}<button class="fuerte" data-ll>${L("Llenar formulario", "Fill form")}</button><button data-li>${L("Limpiar", "Clear")}</button><p aria-live="polite"></p></aside></div>`;
  const inputs = [...root.querySelectorAll("form input")];
  const pais = () => paises[root.querySelector("[name=pais]:checked").value];
  root.querySelector(".elige").onchange = () => (inputs[2].previousElementSibling.textContent = pais()[0]);
  root.onsubmit = (e) => e.preventDefault();
  root.onclick = (e) => {
    const b = e.target.closest("aside button");
    if (!b) return;
    T.limpiar();
    if ("li" in b.dataset) {
      inputs.forEach((i) => (i.value = ""));
      root.querySelector("aside p").textContent = "";
      return;
    }
    const [, id, tel, ap, ciu, ban] = pais();
    const n = uno(["Lucía", "Andrés", "Camila", "Diego", "Valeria"]);
    const a = uno(ap);
    const plano = (s) => s.normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase();
    [n, a, id(), tel(), `${plano(n)}.${plano(a)}@example.com`, uno(ciu), uno(ban)].forEach((v, i) =>
      T.luego(() => {
        inputs[i].value = v;
        inputs[i].classList.remove("lleno");
        void inputs[i].offsetWidth;
        inputs[i].classList.add("lleno");
        if (i === 6) root.querySelector("aside p").textContent = L("7 campos llenados", "7 fields filled");
      }, i * 70),
    );
  };
  return T.limpiar;
}

export function ocr(root, L) {
  const T = tiempos();
  const hist = [];
  let n = "";
  let lee = false;
  const nuevo = () => (n = `9${Math.random().toString().slice(2, 10)}`);
  const bonito = (x) => x.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");
  const pintar = () => {
    root.innerHTML = `<div class="d d-ocr"><section><div class="foto ${lee ? "lee" : ""}"><h3>${L("Contrato de servicio", "Service contract")}</h3><p>${L("Cliente", "Customer")}: ${L("Persona de prueba", "Test person")}</p><p>${L("Línea", "Line")}: <mark>${bonito(n)}</mark></p><p>Plan: Max 55.90</p><i></i></div><button class="fuerte" data-leer ${lee ? "disabled" : ""}>${lee ? L("Leyendo la foto", "Reading the photo") : L("Leer la línea", "Read the line")}</button><button data-otra>${L("Otra foto", "Another photo")}</button></section>
      <aside><h2>${L("Historial", "History")}</h2><ol>${hist.map((h) => `<li>${bonito(h)}</li>`).join("") || `<li class="nada">${L("Aún no lees ninguna foto.", "You haven't read any photo yet.")}</li>`}</ol></aside></div>`;
  };
  root.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if ("otra" in b.dataset) {
      T.limpiar();
      lee = false;
      nuevo();
    } else {
      lee = true;
      T.luego(() => {
        lee = false;
        if (hist[0] !== n) hist.unshift(n);
        hist.length = Math.min(hist.length, 8);
        pintar();
      }, 1300);
    }
    pintar();
  };
  nuevo();
  pintar();
  return T.limpiar;
}

export function consulta(root, L) {
  const T = tiempos();
  const cache = new Map();
  let api = 0;
  let deCache = 0;
  root.innerHTML = `<div class="d d-consulta"><form><label>DNI<input inputmode="numeric" maxlength="8" placeholder="12345678"></label><button class="fuerte">${L("Consultar", "Look up")}</button></form><div class="res" aria-live="polite"><p>${L("Escribe 8 dígitos inventados. Repite el mismo número y mira de dónde sale la respuesta.", "Type 8 made-up digits. Repeat the same number and see where the answer comes from.")}</p></div><dl><div><dt>${L("Consultas a la API", "API lookups")}</dt><dd>0</dd></div><div><dt>${L("Desde el caché", "From cache")}</dt><dd>0</dd></div></dl></div>`;
  const res = root.querySelector(".res");
  const dd = root.querySelectorAll("dd");
  const ver = (d, c) => {
    res.innerHTML = `<h2>${d}</h2><p>${c ? L("Respuesta inmediata desde el caché: no costó nada.", "Instant answer from cache: it cost nothing.") : L("Consultado en la API y guardado en el caché.", "Fetched from the API and saved to cache.")}</p>`;
    dd[0].textContent = api;
    dd[1].textContent = deCache;
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    const v = root.querySelector("input").value.trim();
    if (!/^\d{8}$/.test(v)) return void (res.innerHTML = `<p class="mal">${L("El DNI debe tener 8 dígitos.", "The ID must have 8 digits.")}</p>`);
    if (cache.has(v)) {
      deCache++;
      return ver(cache.get(v), true);
    }
    res.innerHTML = `<p>${L("Consultando", "Looking up")}</p>`;
    T.luego(() => {
      api++;
      const s = [...v].reduce((a, c) => a * 7 + Number(c), 3);
      cache.set(v, `${["Ana", "Luis", "Rosa", "Pedro", "Inés"][s % 5]} ${["Prueba", "Ejemplo", "Ficticio"][s % 3]} ${["Uno", "Dos", "Tres", "Cuatro"][s % 4]}`);
      ver(cache.get(v), false);
    }, 900);
  };
  return T.limpiar;
}

export function citas(root, L) {
  const horas = ["09:00", "10:00", "11:00", "12:00", "15:00", "16:00", "17:00"];
  const agenda = { "09:00": ["Toby", L("Vacuna", "Vaccine")], "11:00": ["Michi", L("Control", "Check-up")], "15:00": ["Kira", L("Baño", "Bath")] };
  const mot = [L("Control", "Check-up"), L("Vacuna", "Vaccine"), L("Baño", "Bath"), L("Emergencia", "Emergency")];
  let sel = "10:00";
  const pintar = () => {
    root.innerHTML = `<div class="d d-citas"><section><h2>${L("Agenda de hoy", "Today's schedule")}</h2><ul>${horas.map((h) => `<li class="${agenda[h] ? "" : "libre"} ${h === sel ? "sel" : ""}"><b>${h}</b>${agenda[h] ? `<span>${esc(agenda[h][0])}<small>${agenda[h][1]}</small></span><button data-x="${h}">${L("Cancelar", "Cancel")}</button>` : `<button data-h="${h}">${L("Libre: agendar aquí", "Free: book here")}</button>`}</li>`).join("")}</ul></section>
      <form><h2>${L("Nueva cita", "New appointment")}</h2><p>${sel ? `${L("Hora", "Time")}: <b>${sel}</b>` : L("Elige una hora libre.", "Choose a free time.")}</p><label>${L("Mascota", "Pet")}<input required maxlength="24" placeholder="Rocky"></label>${elige(L("Motivo", "Reason"), "motivo", mot)}<button class="fuerte" ${sel ? "" : "disabled"}>${L("Agendar", "Book")}</button></form></div>`;
  };
  root.onclick = (e) => {
    const { h, x } = e.target.dataset;
    if (h) sel = h;
    else if (x) delete agenda[x];
    else return;
    pintar();
  };
  root.onsubmit = (e) => {
    e.preventDefault();
    agenda[sel] = [root.querySelector("input").value.trim() || "Rocky", root.querySelector("[name=motivo]:checked").value];
    sel = horas.find((h) => !agenda[h]) ?? "";
    pintar();
  };
  pintar();
}
