# `contrafactual`: «si dejo de gastar en esto, ¿cuánto junto?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 112 filas de dentro y 86 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (112) | 36 | 0 | 66 | 10 | — |
| **Manos delante, las dos lenguas** | 108 | 0 | 4 | 0 | 0 de 86 |
| El motor solo, español (56) | 18 | 0 | 30 | 8 | — |
| **Manos delante, español** | 56 | 0 | 0 | 0 | 0 de 43 |
| El motor solo, inglés (56) | 18 | 0 | 36 | 2 | — |
| **Manos delante, inglés** | 52 | 0 | 4 | 0 | 0 de 43 |

Detrás, solo donde el motor calla (8 de dentro y 7 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 6 de 6 | 2 de 2 | 0 | 0 | 0 | 8 |
| La grande | 0 de 6 | 0 de 2 | 0 | 0 | 0 | 0 |
| La pregunta fija | 0 de 6 | 0 de 2 | 3 | 5 | 7 | -21 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

El motor casi nunca calla aquí: contesta otra cosa. Por eso detrás hay poco que ganar y **la pieza solo tiene sentido delante**.

## Terreno
El motor sabe hacer las tres cuentas, si se las piden con sus palabras: dejar un gasto, no haberlo hecho en un periodo, y guardar tanto cada mes o semana. Con otras palabras se va lejos:

| Se le pide | Lo que hace el motor solo |
|---|---|
| «Si gasto 50 menos al mes, ¿cuánto junto en un año?» | «Sí, puedes con ese gasto»: lo toma por gastar 50 |
| Lo mismo en inglés | una meta de $50: «save C$4.17 a month» |
| «¿Cuánto tendría sin los gastos de taxi, en agosto?» | la suma de toda la historia |
| Recortar un 20 % o la mitad | la tasa de ahorro, o que no hay ahorros |

Las manos leen «gasto 50 menos» como «ahorro 50», y callan en los recortes a medias, que el motor no sabe calcular.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 22 / 16 | 18 / 18 |
| El motor calla | 6 / 10 | 6 / 2 |
| Manos delante, bien | 44 / 42 | 56 / 52 |
| Manos detrás, bien | 4 / 7 | 6 / 2 |
| Se meten | 2 / 2 | 0 / 0 |

Dije 3 o 4 falsos del motor solo: hubo 0. Lo que esperaba contar como falso, el juez lo cuenta como otra pregunta, porque la respuesta dice de qué habla.

## Lo que salió mal
- **Leen mal una meta.** En el mapa de la mina, «¿cuánto aparto por semana para tener 1500 en un año?» se vuelve «Si ahorro 1500 a la semana». Es un error grave de sentido que mi examen no tenía, y habría sido una cifra falsa delante de una persona. Falta un veto a «para tener» y «para juntar». **No conviene integrar la pieza sin ese veto.**
- **«would have saved» no cuenta como pasado:** las 4 filas inglesas que faltan. «would have» sí está; se pierde porque el lector pide «would have» junto, y ahí hay un «I» en medio.

## No probado
App viva, teléfono, voz real, frases de personas reales. **Libros con ahorros anotados:** ahí «Si ahorro 50 al mes» suma lo ya guardado, y «si gasto 50 menos» no debería. Conceptos que no salen todos los meses. 112 filas salen de 56 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «Si gasto 50 menos al mes, ¿cuánto junto en un año?» se contesta con «Si apartaras $50 cada mes, en 1 año tendrías $600 en ahorros». ¿Acepta la casa que gastar menos se lea como guardar esa diferencia?

## Trabajo que sigue
Una versión 2 con el veto a las metas y el pasado inglés, y su propio examen, con metas entre las frases de fuera. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:33:01Z, subido antes de escribir las manos. Sello B: 09:34:35Z. Una sola corrida, después. El juez repite mi juicio a mano 31 de 31; 13 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
