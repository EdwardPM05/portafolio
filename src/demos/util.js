export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Reloj de una demo: todo lo programado se cancela al cerrarla. */
export function tiempos() {
  const ids = new Set();
  return {
    luego(fn, ms) {
      const id = setTimeout(() => (ids.delete(id), fn()), ms);
      ids.add(id);
      return id;
    },
    cada(fn, ms) {
      const id = setInterval(fn, ms);
      ids.add(id);
      return id;
    },
    limpiar() {
      for (const id of ids) clearTimeout(id), clearInterval(id);
      ids.clear();
    },
  };
}
export const azar = (l) => l[Math.floor(Math.random() * l.length)];
export const soles = (n) => `S/ ${n.toFixed(2)}`;
