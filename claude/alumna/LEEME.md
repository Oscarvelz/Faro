# `alumna`: la alumna de la mina, ahora reproducible

Medido contra main **1.3.1060**. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Cerrado lo único no reproducible de mis entregas.** Los pesos están subidos (`pesos/alumna.json`, 601 KB) y se rehacen byte a byte en 16 segundos, sin el modelo privado ni internet.

**No es la misma alumna.** La de `../mina-oido` copiaba los votos de la grande, así que sus pesos derivan del modelo privado; ésos siguen sin subir. Ésta aprende la familia de mis propias frases de construcción y de las canónicas del banco público.

**No reemplaza a la grande.** La primera familia es la buena:

| Examen sellado | alumna, es / en | la grande, es / en |
|---|---|---|
| mapa: 55 familias | 70 de 165 / 51 de 110 | **120 / 83** |
| segundos: 8 familias | 237 de 417 / 240 de 417 | **323 / 341** |
| historia-2 | 74 de 80 / 73 de 80 | **79 / 79** |

Cuando está segura (≥ 0.9), la alumna acierta 80 de cada 100 en `segundos` y todas en `historia-2`. La grande, 89 de cada 100 y todas.

## Lo que esto enseña
**La grande oye bien y contesta mal.** En `segundos` acierta la familia en 664 de 834 filas (80 %). Pero donde el motor calla solo da 23 respuestas buenas de 311, porque después hace la pregunta fija de esa familia y pierde el monto, el mes o el nombre. Lo que falta no es oído: son manos que saquen el dato una vez que se sabe la familia. Por ahí sigo.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Alumna, mapa es / en | 45 / 45 % | 42 / 46 % |
| Alumna, segundos es / en | 72 / 72 % | 57 / 58 % |
| Alumna, historia-2 es / en | 85 / 85 % | 93 / 91 % |
| La grande, mapa es / en | 73 / 73 % | 73 / 75 % |
| La grande, segundos es / en | 40 / 40 % | **77 / 82 %** |
| La grande, historia-2 es / en | 95 / 95 % | 99 / 99 % |
| Alumna segura, acierta | 90 % | 80 a 100 % |

Me equivoqué de lleno con la grande en `segundos`: juzgué su oído por sus respuestas.

## Cómo está hecha
2,955 frases, 56 familias. Unas 30 familias solo tienen las canónicas del banco, y ahí es donde menos acierta. Regresión logística sobre trozos de palabra, 2^13 casillas, un byte por peso, semilla fija. `entrena.ts` deja fuera toda frase que esté en un examen (ley 26).

## No probado
Que los pesos salgan iguales en otra arquitectura o en otra versión de Node: solo lo vi en Node 22 en esta máquina. Frases de personas reales. Las frases y los exámenes son de la misma mano.

## Aparcado para la casa
Nada.

## Sellos y reproducción
Sello A: 15:21:13Z, reglas y jueces. Sello B: 15:21:36Z, código, pesos y pronóstico, antes de medir. No hay examen nuevo: los tres jueces ya estaban sellados.
```
COMPARA=1 $R entrena.ts   # vuelve a entrenar y compara los pesos
REPITE=1 $R mide.ts       # la cuenta, y que se repite
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
