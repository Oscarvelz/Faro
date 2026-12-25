# `ahorros`: «¿cuánta plata tengo guardada?», «¿cuánto aparté el mes pasado?»

Medido contra main **1.3.1060**, con frases y libros sintéticos; todos los libros llevan apartados en tres bolsillos (emergencia, retiro y una meta). No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 88 filas de dentro y 80 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (88) | 42 | 0 | 40 | 6 | — |
| **Manos delante, las dos lenguas** | 88 | 0 | 0 | 0 | 0 de 80 |
| El motor solo, español (44) | 20 | 0 | 22 | 2 | — |
| **Manos delante, español** | 44 | 0 | 0 | 0 | 0 de 40 |
| El motor solo, inglés (44) | 22 | 0 | 18 | 4 | — |
| **Manos delante, inglés** | 44 | 0 | 0 | 0 | 0 de 40 |

Detrás, solo donde el motor calla (6 de dentro y 6 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 2 de 2 | 4 de 4 | 0 | 0 | 0 | 6 |
| La grande | 2 de 2 | 2 de 4 | 0 | 0 | 0 | 4 |
| La pregunta fija | 2 de 2 | 2 de 4 | 0 | 2 | 6 | -4 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

**Un 88 de 88 no quiere decir que la pieza sea perfecta.** El examen y las manos salen de la misma mano, y la familia es corta: tres preguntas con pocas palabras. Mide que cubren las formas que se me ocurrieron, no las que dirá la gente. Espero que contra el banco de la casa baje.

## Terreno
**El hueco es de precisión, no de silencio.** El motor solo calla 6 de 88; en 40 contesta con algo cierto que no es lo preguntado, casi siempre el total:

| Se le pide | Contesta el motor solo |
|---|---|
| «¿Cuánto ahorré el mes pasado?» | «En ahorros tienes $1,415» |
| «How much did I save this month?» | «You have C$30,601 in savings» |
| «¿Cuánto ahorré en octubre?» | «En Octubre apartaste…» (bien) |

Las manos dicen el mes y el bolsillo por su nombre, que es lo que el motor lee bien. Detrás solo alcanzarían las 6 que calla, así que la pieza vale **delante**.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 24 / 18 | 20 / 22 |
| El motor calla | 8 / 14 | 2 / 4 |
| Manos delante, bien | 38 / 38 | 44 / 44 |
| Manos detrás, bien | 6 / 11 | 2 / 4 |
| Falsos del motor solo | 1 o 2 | 0 |
| Falsos de las manos | 0 | 0 |
| Se meten | 1 / 1 | 0 / 0 |

- Me equivoqué en cuánto calla el motor: dije 22 y fueron 6.
- Dije que la fija podría servir detrás. Acierta 4 de las 6, pero se mete en las 6 de fuera que el motor calla. **No se propone.** La grande acierta las mismas 4 sin meterse; las manos, 6.

## Lo que salió mal
- **`promedio`, ya cerrada, se mete aquí:** «¿cuánto ahorro al mes en promedio?» la convierte en «¿Cuánto gasto en ahorro al mes en promedio?». El motor solo tiene una respuesta propia para eso («Apartas en promedio…»). Va a la mirada de conjunto y a la versión 2 de `promedio`.
- El motor lee «octubre **de 2026**» como un monto de $2,026. Las manos callan cuando la frase lleva cifras, así que no lo evitan.

## No probado
App viva, teléfono, voz real, frases de personas reales, cuentas de ahorro con saldo propio, fondos con nombre («el viaje»), retiros de dinero, dos metas a la vez, meses de otro año. Solo 2 filas tocan un mes en cero. 88 filas salen de 44 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Cuánto guardé para el retiro en agosto?» recibe hoy del motor lo apartado en agosto en **todos** los bolsillos, sin avisar. ¿Entra en los frentes del Constructor? Las manos la callan, pero el motor la contesta igual.

> **Pregunta 2.** El motor promedia lo apartado entre todos los meses anotados (15 en el libro de prueba), aunque solo haya apartados en cinco. ¿Es el promedio que la casa quiere dar?

## Trabajo que sigue
Una versión 2 con fondos por su nombre. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:58:08Z, subido antes de escribir las manos. Sello B: 09:58:23Z. Una sola corrida, después. El juez repite mi juicio a mano 24 de 24; 11 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
