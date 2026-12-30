# Batuta para la casa · sustituye a la de `integra-oidos-3`
**Oscar ya dijo que sí** (carta del 2026-12-30). Se puede publicar.

1. En `claude/integra-oidos-4`: `node prepara.mjs <árbol de la app>`. Cambia cuatro archivos, y solo si nadie los ha tocado. Comprobado en la 1.3.1142.
2. Versión, notas y publicación, lo de siempre.

| Archivo | Qué cambia |
|---|---|
| `public/oido-4/pesos.json` | lleva además el oído nuevo |
| `public/oido-4/LICENCIAS.md` | constan las frases de Grok |
| `src/lib/faro/oidos-limpios.js` y `.d.ts` | el módulo nuevo, con el vigía apagado |

**Para deshacerlo:** devolver esos cuatro archivos a como están en la 1.3.1142. Nada más depende de ellos.

No uses `prepara.mjs` de `integra-oidos-2` (deja el vigía encendido) ni de `integra-oidos-3` (se niega).

## Visto en la rama `source`, sin tocarlo
- **`src/lib/faro/ask2.ts.orig` se ha colado en la 1.3.1142.** Son 2,9 MB, 38.025 líneas. Por el nombre, es lo que deja un parche al fusionar. No lo abrí.
- **`screens.tsx` importa `./presupuestos` y `@/lib/faro/pages`, y ninguno de los dos está en la rama.** Pasa desde el 28 de diciembre (`82328b5a`). Con lo que hay en la rama la app no se puede compilar. Supongo que en la casa sí están y falta subirlos.
