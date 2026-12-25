# `estacionalidad`: «¿en qué mes gasto más?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 152 filas de dentro y 86 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (152) | 38 | 0 | 54 | 60 | — |
| **Manos delante, las dos lenguas** | 126 | 0 | 6 | 20 | 0 de 86 |
| El motor solo, español (76) | 20 | 0 | 30 | 26 | — |
| **Manos delante, español** | 64 | 0 | 4 | 8 | 0 de 43 |
| El motor solo, inglés (76) | 18 | 0 | 24 | 34 | — |
| **Manos delante, inglés** | 62 | 0 | 2 | 12 | 0 de 43 |

Detrás, solo donde el motor calla (58 de dentro y 25 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 16 de 24 | 22 de 34 | 0 | 0 | 0 | 38 |
| La grande | 2 de 24 | 4 de 34 | 0 | 0 | 0 | 6 |
| La pregunta fija | 4 de 24 | 10 de 34 | 7 | 37 | 25 | -69 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

La grande acierta 6 y la fija 14, con 7 falsos: la pregunta fija es de gasto total y pierde el concepto, el «menos» y el día.

## Terreno
El motor contesta bien cuatro cosas: el mes de más o de menos gasto, con o sin concepto; el mejor y el peor mes; y el día de la semana de más gasto. Con otras palabras calla o da un total.

**Lo que no sabe mirar**, y ahí las manos callan:

| Se le pide | Lo que hace |
|---|---|
| En qué mes me entró más, con o sin fuente | calla, o da el mes en que **quedó** más, que no es lo mismo |
| «In which month did I make the most money?» | el mes en que más **gasté**, sin decir que es gasto |
| En qué mes gasté más **este año** o el año pasado | el de toda la historia, sin avisar |
| Qué día gasto **menos** | el día de más gasto, o el resumen de la semana |

De las 26 filas que no quedan bien, 20 son de «en qué mes me entró más» y 2 de «este año».

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 26 / 24 | 20 / 18 |
| El motor calla | 24 / 30 | 24 / 34 |
| Manos delante, bien | 56 / 56 | 64 / 62 |
| Manos detrás, bien | 17 / 21 | 16 / 22 |
| Se meten | 1 / 1 | 0 / 0 |

Esperaba 3 falsos del motor y no hubo ninguno en el examen. En el piloto sí: «last year».

## Lo que salió mal
- **«with» no está en el vocabulario inglés:** «month with the most furniture spending» queda muda. Son 4 filas. Es un descuido tonto y no lo corregí, porque salió del examen.
- **Choque con `promedio`:** esas manos leen «¿qué día suelo gastar más?» como el gasto por día, 12 filas. **Estacionalidad tiene que ir antes que promedio.**

## No probado
App viva, teléfono, voz real, frases de personas reales, dos meses empatados, libros de menos de un año. 152 filas salen de 76 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿En qué mes gané más?» recibe hoy el mes en que más *quedó*. ¿Lo acepta la casa, o entra en los frentes del Constructor como pregunta aparte? Mientras tanto las manos callan y contesta el motor.

## Trabajo que sigue
Una versión 2 con «with». La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:25:54Z, subido antes de escribir las manos. Sello B: 09:26:17Z. Una sola corrida, después. El juez repite mi juicio a mano 31 de 31; 10 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
