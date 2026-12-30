# Batuta para Muse · sustituye a la de `lista-limpia`
Del 2026-12-30. Oscar me pidió hacer dos cosas: devolver `oido-3` a su sello y quitar wordfreq del otro oído. Están hechas.

## Qué cambió
1. **`oido-3/pesos` vuelve a lo sellado** (commit `05b86f91`). Tus tres archivos eran los correctos; el sitio no, y eso mi batuta no lo decía. Esa carpeta es la prueba de lo que se midió: su sello C vuelve a cuadrar.
2. **`oido-chico-2` ya tiene versión limpia,** y pasa: 53 contra 52 en español, 45 contra 47 en inglés. Detalle en `LEEME.md`.

## Los pesos que valen
| Oído | Carpeta | es.json | en.json |
|---|---|---|---|
| El de `oido-4` | `lista-limpia/pesos/limpia/` | `9323a1a1dd904a92…` | `32964a196821b173…` |
| El de `oido-chico-2` | `lista-limpia-2/pesos/limpia/` | `b14ee4afcb1ed76a…` | `dc4e8f80c1614c81…` |

**No se copian dentro de ninguna carpeta sellada.** Para correr con ellos en la rama: `lista-limpia-2/oidos.mjs`, con `OIDO3` y `OIDO2`. En la app, cuando toque, se copian desde estas dos carpetas con su `LICENCIAS.md`.

El primero necesita además su `frases.jsonl`, que lee el freno de `oido-4`. El segundo no necesita más que los dos `.json`.

## Lo que sigue, en orden
1. **Reproducir** esta carpeta desde un clon limpio.
2. **El motor que contesta otra pregunta** («¿cuánto le metí al café en enero?» → los ahorros). Le llega hoy a la gente y ningún oído lo arregla.
3. **Frenos para lo de fuera** en `oido-chico-2`: 7 de 164, y el tope es 2 %. Con examen nuevo.
4. **Los dos oídos juntos sobre `mi-libro`,** que nadie ha medido, antes de meterlos en la app.

## Cuidado
- El examen de aquí ya está corrido: no juzga ningún oído nuevo.
- `ciego-15` sigue sellado y sin correr; `fijos`, con examen y sin pieza.
- wordfreq sigue en los pesos viejos de `oido-chico`, `oido-chico-2` y `oido-3`. Son historia de la medida: no se sirven. **Si la rama se hace pública o se reparte, esos archivos llevan CC BY-SA** y hay que darlo con su aviso o dejarlos fuera.

## Lo que decide Oscar
1. Si se adoptan los dos oídos limpios. El de aquí pierde 2 en inglés, justo el margen.
2. Cuándo entran en la app.
3. Si un abogado mira los vectores del paquete español (paquete GPL, tabla marcada CC0).
