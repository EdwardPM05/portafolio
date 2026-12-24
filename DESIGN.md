---
name: Edward Pittman, portafolio
description: Una mesa de trabajo en 3D. Los proyectos corren en el monitor y el celular, y se pueden usar ahí mismo. Azul oscuro, con tema de día y de noche.
colors:
  noche: { pared: "#0a1329", papel: "#121f40", papel-2: "#22356a", tinta: "#eef3fc", suave: "#a9bae0", azul: "#2b57ad", azul-2: "#3869cc", marca: "#a5c1ff" }
  dia: { pared: "#8fa5c6", papel: "#f0f4fb", papel-2: "#d3deef", tinta: "#0f1c38", suave: "#41527a", azul: "#18336f", azul-2: "#234a9c", marca: "#18336f" }
typography:
  familia: "Schibsted Grotesk, system-ui, sans-serif"
  nombre: { size: "clamp(3.4rem, 7.6vw, 6rem)", weight: 850, tracking: "-0.03em", leading: 0.93 }
  titulo: { size: "2.1rem", weight: 800 }
  cuerpo: { size: "1.0625rem", weight: 400, leading: 1.55 }
---

# Idea

El portafolio es la mesa donde se hizo el trabajo. No hay grilla de tarjetas: el scroll acerca la cámara al monitor (proyectos web) o al celular (apps) y una ficha explica lo que se ve. "Usar en la pantalla" pone la cámara de frente y monta la demo dentro del equipo.

# Reglas

- **Azul oscuro primero.** La noche es el tema inicial; el día se elige con el botón y queda guardado. La lámpara manda de noche y la ventana de día.
- **El color sale de los objetos.** Azul marino en taza, teclas y botones; nogal, metal claro y una planta. Sin degradados decorativos.
- **Una sola familia tipográfica**, con el peso y el tamaño como jerarquía. Nada de rótulos en mayúsculas sobre los títulos.
- **El scroll no mueve las fichas.** Cada `.zona` solo aporta altura; las fichas son fijas y se muestra la activa. Las capturas vecinas se precargan.
- **Cada objeto dice algo.** Teclas = stack, diplomas = certificados, libros = experiencia.
- **Todo texto vive en `src/datos`** con `{ es, en }`.
- **Las demos dicen qué son.** Sitio real, o versión de muestra con datos inventados.
- Sin WebGL queda una página normal con capturas. Con movimiento reducido no hay transiciones.
- La mesa se dibuja solo cuando algo cambia y baja sola su detalle en equipos lentos (`src/escena/calidad.js`, cuatro niveles; `?calidad=0` a `3` fija uno y `-1` quita el 3D). Lo que se agregue a la escena debe avisar que cambió, o no se verá.
- Nada de frases que expliquen la pantalla o digan cómo usarla: títulos, etiquetas y datos.

# Dónde está cada cosa

- `src/escena/`: Three.js. `equipos.js` (monitor, celular, pantallas) y `escena.js` (mesa, tomas de cámara, temas).
- `src/datos/`: proyectos, perfil y stack.
- `src/demos/`: versiones de muestra que se usan en las pantallas.
- `public/demos/`: sitios completos ya compilados.
- `public/images/tex/`: capturas livianas para las pantallas; los originales están en `public/images/projects/`.
