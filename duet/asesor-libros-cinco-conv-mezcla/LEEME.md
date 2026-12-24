# Tres libros a ciegas para el Asesor de Faro (hilo de testing, 2026-12-24)

Versión medida en los tres: **1.3.1044** (rama source, 5a0da66). Escala elegida por este hilo: 1.000 turnos por
libro (en conversaciones, 990 escritos y 739 enviados). Ninguno se escribió viendo libros anteriores ni curas.

| Libro | Falsos | Aciertos | Informe |
|---|---|---|---|
| Libro 5 (repostera, córdobas, remesa en dólares), rejuicio v2 | 451 | 147 | libro5/INFORME.md |
| Conversaciones (cadenas de dictado, corrección, pregunta partida), rejuicio v2 | 208 | 389 | conversaciones/INFORME.md |
| Mezclado (asientos en una lengua, preguntas en la otra, spanglish) | 271 | 226 | mezclado/INFORME.md |

- comun/: la base de líneas, el juez (claves.ts), las voces de los perfiles, la caja simulada de ask-box (caja.ts).
- Cada libro: libro.ts (o libros.ts), la verdad y las claves, las preguntas o cadenas, PRONOSTICO.md (registrado y
  commiteado antes de correr), correr.ts, corrida.csv (cada turno con clave, respuesta, clase y razón) y TABLAS.
- Para correr: `node --import ./tools/ts-hook.mjs --experimental-strip-types duet/asesor-libros-cinco-conv-mezcla/<libro>/correr.ts`.
- El juez es de este hilo; sus reglas están a la vista en comun/claves.ts y en cada informe.
