# `agenda`: «¿qué me toca pagar?», «¿cuándo vence esto?», «¿quién me paga?»

Medido contra main **1.3.1060**, con frases y libros sintéticos que llevan pagos programados y cobros con fecha. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 128 filas de dentro y 96 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (128) | 24 | 2 | 34 | 68 | — |
| **Manos delante, las dos lenguas** | 100 | 2 | 13 | 13 | 0 de 96 |
| El motor solo, español (64) | 14 | 1 | 20 | 29 | — |
| **Manos delante, español** | 55 | 1 | 6 | 2 | 0 de 48 |
| El motor solo, inglés (64) | 10 | 1 | 14 | 39 | — |
| **Manos delante, inglés** | 45 | 1 | 7 | 11 | 0 de 48 |

Detrás, solo donde el motor calla (66 de dentro y 16 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 24 de 27 | 28 de 39 | 0 | 1 | 0 | 51 |
| La grande | 10 de 27 | 3 de 39 | 0 | 0 | 0 | 13 |
| La pregunta fija | 10 de 27 | 3 de 39 | 0 | 53 | 16 | -56 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

Los 2 falsos que quedan son del motor, en «la semana que viene», donde las manos callan.

## Terreno
El motor contesta la agenda con una frase muy concreta: «En esta semana: lo primero que viene es «Internet», el 20 de noviembre, por $36». Falla en tres sitios:

| Se le pide | Lo que hace el motor solo |
|---|---|
| «¿Qué vence **la semana que viene**?» | empieza a contar hoy: da como de la semana que viene un pago de este viernes. **Es falso** |
| «¿Qué vence el 24?», «¿el mes que viene?» | da los próximos 31 días, y lo dice |
| «¿Cuánto tengo que pagar la semana que viene?» | da la suma hasta fin de mes, y lo dice |

Si el día está dentro de los próximos siete, las manos lo pasan a su día de la semana: «el 24» se vuelve «el martes», y ahí el motor sí mira ese día. Más lejos, callan.

**La ley 1 no se toca:** a «¿puedo pagar el alquiler?» esta pieza calla.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 30 / 22 | 14 / 10 |
| El motor calla | 12 / 24 | 27 / 39 |
| Manos delante, bien | 48 / 46 | 55 / 45 |
| Manos detrás, bien | 8 / 17 | 24 / 28 |
| Falsos del motor solo | 4 o 5 | 2 |
| Se meten | 1 / 1 | 0 / 0 |

## Lo que salió mal
- **El inglés es el lado flojo:** 45 de 64 contra 55. Faltan palabras corrientes: «thing», «first», «now», «paid», «goes». «First» y «paid» las escribí en otra parte del código y las olvidé en el vocabulario. Son 10 filas.
- **Mi juez cuenta mal 3 filas en español, en contra de la pieza.** A «El martes 24 no te toca **cobrar** nada» la da por el lado de pagar, porque busca «cobras» y «cobro» y no «cobrar». Las respuestas son correctas. No lo toqué: el juez está sellado, y la cuenta oficial sigue en 55.
- **Choque con `contrafactual`:** esas manos leen «¿qué pasa si no pago el alquiler?» como dejar un gasto. Falta también ese veto en su versión 2.
- **Choque con otras vetas:** la pieza contesta «¿cuánto pago al mes de deudas?» con lo que falta por pagar este mes, y «¿qué día del mes me pagan?» con los cobros. Son dos lecturas malas, 4 filas en total.

## No probado
App viva, teléfono, voz real, frases de personas reales, pagos vencidos sin pagar, deudas con cuota, tarjetas, y otros días de hoy. 128 filas salen de 64 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Qué vence la semana que viene?» incluye hoy los pagos de esta semana y los da como de la que viene. ¿Lo arregla el Constructor? Mientras, las manos podrían preguntar «¿Qué me toca pagar el lunes?», que contesta «el lunes nada; el próximo es «Alquiler», el 25». Es cierto, pero no nombra la semana. ¿Lo prefiere la casa?

> **Pregunta 2.** «¿Cuánto tengo que pagar esta semana?» recibe la suma hasta fin de mes. ¿Entra en los frentes del Constructor?

## Trabajo que sigue
Una versión 2 con el vocabulario inglés y los dos vetos, y un juez que lea «cobrar». La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:44:12Z, subido antes de escribir las manos. Sello B: 09:45:36Z. Una sola corrida, después. El juez repite mi juicio a mano 32 de 32; 13 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
