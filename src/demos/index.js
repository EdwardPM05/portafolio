import "./demos.css";
import { bot, flota, turnos, tv } from "./empresa.js";
import { citas, consulta, formulario, git, limpieza, nota, ocr, puertos, semana } from "./propias.js";

const demos = { bot, flota, turnos, tv, citas, consulta, formulario, git, limpieza, nota, ocr, puertos, semana };

/** Monta la demo en `root` y devuelve la función que la cierra. */
export function montar(nombre, root, idioma) {
  const cerrar = demos[nombre](root, (es, en) => (idioma === "en" ? en : es));
  return () => {
    cerrar?.();
    root.onclick = root.onchange = root.onsubmit = root.onkeydown = null;
    root.textContent = "";
  };
}
