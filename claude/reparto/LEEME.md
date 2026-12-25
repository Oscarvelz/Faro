# `reparto`: «la cena salió 96, ¿cuánto pone cada uno si somos cuatro?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 82 filas de dentro y 48 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (82) | 13 | 6 | 12 | 51 | — |
| **Manos delante, las dos lenguas** | 74 | 1 | 0 | 7 | 0 de 48 |
| El motor solo, español (41) | 6 | 4 | 7 | 24 | — |
| **Manos delante, español** | 40 | 1 | 0 | 0 | 0 de 24 |
| El motor solo, inglés (41) | 7 | 2 | 5 | 27 | — |
| **Manos delante, inglés** | 34 | 0 | 0 | 7 | 0 de 24 |

Detrás, solo donde el motor calla (48 de dentro y 10 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 22 de 22 | 20 de 26 | 0 | 0 | 0 | 42 |
| La grande | 1 de 22 | 1 de 26 | 0 | 3 | 1 | -2 |
| La pregunta fija | 2 de 22 | 2 de 26 | 0 | 0 | 10 | -6 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

El único falso que queda es del motor, en una frase donde las manos callan. La pieza quita 5 de los 6 que da el motor solo.

## Terreno: el motor reparte mal en tres casos
| Se le pide | Lo que contesta el motor solo | Lo correcto |
|---|---|---|
| «Divide 96 más 10% de propina entre 4» | $24 cada una | $26.40 |
| «Divide 60 entre 2 amigos y yo» | $30 cada una, en 2 partes | $20, somos 3 |
| «Divídeme 210 entre tres por favor» | «por C$105 · favor C$105» | $70 |

En los tres la respuesta suena segura. El tercero toma «por favor» por dos personas.

Las manos leen el monto, suman la propina, cuentan a quien pregunta y piden «Divide 105.60 entre 4». **La cuenta de la propina y la suma de dos montos la hacen ellas**, no el motor.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 14 / 12 | 6 / 7 |
| El motor calla | 14 / 18 | 24 / 27 |
| Manos delante, bien | 34 / 33 | 40 / 34 |
| Manos detrás, bien | 11 / 13 | 22 / 20 |
| Falsos del motor solo | 5 / 5 | 4 / 2 |
| Falsos de las manos | 1 en total | 0 |
| Se meten | 1 / 1 | 0 / 0 |

## Lo que salió mal
- **El inglés es aquí el lado flojo:** 34 de 41 contra 40 de 41. Le faltan «cut», «chipping», «paid» y «going»: 6 filas.
- **Un error de código:** «split 1260 between my six friends and me» queda muda porque la regla que deja pasar lo ya bien dicho no distingue mayúsculas y toma «my six friends» por nombres. Una fila.
- «Divídeme … por favor» se queda con el falso del motor: las manos no conocen «por favor» al final de la frase.
- Mi material tenía mal una expectativa y la corregí antes del sello B; no es frase del examen.

## No probado
- App viva, teléfono, voz real, frases de personas reales.
- **Nombres en minúscula.** Las manos cuentan los nombres por la mayúscula. Si el dictado no la pone, callan.
- Con nombres, la respuesta dice «Repartido en 3 partes» y pierde quién es quién.
- Repartos desiguales: callan. 82 filas de 54 formas. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** Las manos calculan la propina y le pasan al motor el total ya sumado: «Divide 105.60 entre 4». La respuesta no menciona la propina. ¿Puede una mano hacer esa cuenta, o toda aritmética ha de ser del motor?

> **Pregunta 2.** «Por favor» leído como dos personas y la propina que se pierde son cifras falsas del motor de hoy. ¿Entran en los frentes del Constructor?

## Trabajo que sigue
Una versión 2 con las palabras inglesas, el error de código y «por favor», y su propio examen. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:41:07Z, subido antes de escribir las manos. Sello B: 09:41:23Z. Una sola corrida, después. El juez repite mi juicio a mano 27 de 27; 13 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
