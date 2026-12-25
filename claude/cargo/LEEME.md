# `cargo`: «¿qué es este cobro de 64?», «¿me cobraron doble?»

Junta dos familias del mapa, **identidad** y **cargo**. Medido contra main **1.3.1060**, con frases y libros sintéticos; en cuatro de los seis libros hay un cobro repetido este mes. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor **y detrás de las de factibilidad** (ver «Lo que salió mal»). Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 96 filas de dentro y 88 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (96) | 39 | 4 | 11 | 42 | — |
| **Manos delante, las dos lenguas** | 91 | 1 | 0 | 4 | 0 de 88 |
| El motor solo, español (48) | 17 | 1 | 6 | 24 | — |
| **Manos delante, español** | 46 | 0 | 0 | 2 | 0 de 44 |
| El motor solo, inglés (48) | 22 | 3 | 5 | 18 | — |
| **Manos delante, inglés** | 45 | 1 | 0 | 2 | 0 de 44 |

Detrás, solo donde el motor calla (40 de dentro y 12 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 20 de 22 | 16 de 18 | 0 | 0 | 0 | 36 |
| La grande | 3 de 22 | 2 de 18 | 0 | 0 | 4 | 1 |
| La pregunta fija | 1 de 22 | 0 de 18 | 25 | 14 | 12 | -100 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

El falso que queda es del motor, en una frase donde las manos callan.

## Terreno
El motor reconoce una línea por su monto exacto, en todo el libro, sea gasto o ingreso: «Luz es un gasto de Casa · Servicios: 1 vez anotada, el 7 de noviembre». Si el monto no está, lo dice. Solo necesita que se lo pidan con sus palabras.

**Con los cobros repetidos da un «sí» falso.** En un libro donde lo repetido es el pan:

| Se le pide | Lo que contesta el motor solo |
|---|---|
| «¿Me cobraron dos veces luz?» | «**Sí**: «Pan» es un gasto de Alimentos…» |
| «Was I charged twice for gym?» | «**Yes**: "Movies"…» |

Pasa con los nombres de tres letras, que el motor no llega a buscar. Ahí las manos piden «¿Tengo cargos duplicados?», que da la lista del mes y siempre dice de qué es.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 14 / 14 | 17 / 22 |
| El motor calla | 20 / 20 | 24 / 18 |
| Manos delante, bien | 38 / 37 | 46 / 45 |
| Manos detrás, bien | 15 / 15 | 20 / 16 |
| Falsos del motor solo | 3 o 4 | 4 |
| Falsos de las manos | 1 | 0 |
| Se meten | 1 / 1 | 0 / 0 |

## Lo que salió mal
- **Pisa a factibilidad.** «¿Tengo con qué pagar C$4,900?» se vuelve «¿Qué es este cargo de C$4900?», porque basta un «qué» para tomarlo por pregunta de identidad. Son 4 filas de los exámenes viejos de factibilidad, y mi examen no traía esa forma. **Hasta que se cure, factibilidad va delante.**
- Quedan 5 filas por palabras: «revisa si», «I think» y «go through».

## No probado
App viva, teléfono, voz real, frases de personas reales, el mismo monto en dos conceptos distintos, repetidos de meses anteriores, montos en la otra moneda. Los montos del examen casi nunca se repiten en el libro, y en uno real sí. 96 filas salen de 48 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Me cobraron dos veces luz?» con otro concepto repetido recibe un «Sí» falso. ¿Entra en los frentes del Constructor, junto al cero de los nombres de tres letras que salió en `promedio`? Parecen la misma causa.

## Trabajo que sigue
Una versión 2 que calle con «con qué» y «de dónde» seguidos de pagar. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:48:11Z, subido antes de escribir las manos. Sello B: 09:48:29Z. Una sola corrida, después. El juez repite mi juicio a mano 28 de 28; 13 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
