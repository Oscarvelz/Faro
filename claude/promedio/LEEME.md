# `promedio`: «¿cuánto gasto normalmente?» y «¿qué parte se va en esto?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 160 filas de dentro y 100 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (160) | 47 | 0 | 77 | 36 | — |
| **Manos delante, las dos lenguas** | 145 | 0 | 13 | 2 | 2 de 100 |
| El motor solo, español (80) | 28 | 0 | 38 | 14 | — |
| **Manos delante, español** | 72 | 0 | 7 | 1 | 1 de 50 |
| El motor solo, inglés (80) | 19 | 0 | 39 | 22 | — |
| **Manos delante, inglés** | 73 | 0 | 6 | 1 | 1 de 50 |

Detrás, solo donde el motor calla (35 de dentro y 18 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 13 de 14 | 20 de 21 | 0 | 0 | 2 | 31 |
| La grande | 1 de 14 | 4 de 21 | 0 | 9 | 2 | -6 |
| La pregunta fija | 0 de 14 | 2 de 21 | 0 | 33 | 18 | -49 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

La grande vota bien, pero su pregunta es siempre el gasto mensual: pierde el ingreso, el día, la semana, el concepto y el porcentaje.

## Terreno
| Se le pide | Lo que hace el motor solo |
|---|---|
| Ingreso medio al mes, en español | da el **gasto** medio |
| Ingreso medio al mes, en inglés | da una sola fuente, y la nombra |
| Gasto por día de la semana pasada o de un rango | da el de este mes, y lo dice |
| Qué parte del gasto fue X el mes pasado | da la de este mes, y lo dice |
| Qué parte del gasto es luz, pan o gym | «Este mes no veo ese gasto, así que su parte es **cero**» |
| Lo mismo, en un libro con «Gastos hormiga» | la parte de los gastos hormiga, sea cual sea el concepto |

- **El cero es falso:** el motor solo busca palabras de cuatro letras o más. Las manos callan con los nombres de tres.
- **Lo de «Gastos hormiga»** ocurre porque el motor encuentra «gasto» en la propia pregunta. Las manos lo esquivan poniendo el concepto delante: «Taxi: ¿qué porcentaje de mi gasto es?».
- **Para el ingreso medio** la única forma que da el total es «¿Cuánto gano por día?»: contesta el día, la hora y el mes. Las manos usan esa.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 24 / 28 | 28 / 19 |
| El motor calla | 24 / 24 | 14 / 21 |
| Manos delante, bien | 54 / 54 | 72 / 73 |
| Manos detrás, bien | 14 / 14 | 13 / 20 |
| Se meten | 1 / 2 | 1 / 1 |

Dije 3 o 4 falsos del motor solo, y hubo 0. Las luces y panes que cayeron en el examen venían dichos de otra manera y el motor calló.

## Lo que salió mal
- **Se meten 2 veces:** «¿cuánto gasta una familia normal al mes?» se lee como el gasto en la categoría Familia. Falta un veto a quien gasta sin ser yo.
- **En el examen de extremos** contestan «¿qué día gasto más?» con el gasto por día. Es la misma falta: no miran «más».
- No corregí ninguna de las dos: salieron de exámenes sellados.
- Las 15 filas que no quedan bien son límites del motor, donde las manos callan y contesta él: 14 por el periodo y 1 por «luz».

## No probado
App viva, teléfono, voz real, frases de personas reales, libros con un solo mes, monedas mezcladas. 160 filas salen de 80 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** A «¿cuánto gano al mes en promedio?» las manos hacen contestar «Ganas unos $73.06 por día y $9.13 por hora, medido de tu ingreso promedio ($2,191.93 al mes)». La cifra pedida está, pero al final. ¿Vale como respuesta, o espera a que el Constructor le dé al motor una frase propia para el ingreso medio?

> **Pregunta 2.** «Su parte es cero» para luz, pan o gym es una cifra falsa del motor de hoy. ¿Entra en los frentes del Constructor?

## Trabajo que sigue
Una versión 2 con los dos vetos y su propio examen. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:21:50Z, subido antes de escribir las manos. Sello B: 09:23:13Z. Una sola corrida, después. El juez repite mi juicio a mano 35 de 35; 12 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
