# `calendario`: «¿cuántos días faltan para Navidad?»

Medido contra main **1.3.1060**, con frases y libros sintéticos y un solo «hoy», el 19 de noviembre de 2026. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 132 filas de dentro y 56 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (132) | 21 | 10 | 23 | 78 | — |
| **Manos delante, las dos lenguas** | 118 | 4 | 2 | 8 | 0 de 56 |
| El motor solo, español (66) | 8 | 6 | 15 | 37 | — |
| **Manos delante, español** | 61 | 2 | 0 | 3 | 0 de 28 |
| El motor solo, inglés (66) | 13 | 4 | 8 | 41 | — |
| **Manos delante, inglés** | 57 | 2 | 2 | 5 | 0 de 28 |

Detrás, solo donde el motor calla (78 de dentro y 12 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 34 de 37 | 36 de 41 | 0 | 0 | 0 | 70 |
| La grande | 0 de 37 | 1 de 41 | 0 | 0 | 0 | 1 |
| La pregunta fija | 0 de 37 | 1 de 41 | 0 | 38 | 12 | -49 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

**Ningún falso es de las manos.** Los 4 que quedan son del motor, en frases donde ellas callan. La pieza quita 6 de los 10 que da el motor solo.

## Terreno: el motor da fechas falsas
| Se le pide | Lo que contesta el motor solo |
|---|---|
| «¿Cuántos días faltan para el 25 de diciembre?» | «Para el día 25 faltan **6 días**: cae el 25 de **noviembre**». Faltan 36 |
| «¿Cuántos días faltan para el 3 de enero?» | «faltan 14 días: cae el 3 de diciembre» |
| «¿Cuántos días faltan para el día 31?» | «faltan 11 días: cae el 30 de noviembre» |
| «¿Qué día cae el 20 de noviembre de 2027?» | el de 2026 |
| «Si cuento 10 días desde hoy, ¿a qué fecha llego?» | la fecha de hoy |
| «¿Qué día cae fin de mes?» | a qué ritmo de gasto cerraría el mes |

**La forma buena es una sola:** «¿Qué día cae el 25 de diciembre?» / «What day is December 25?». Contesta el día de la semana, la fecha y cuántos días faltan. Las manos hallan la fecha pedida, sea una fiesta, un lunes o «dentro de tres semanas», y preguntan siempre eso. La cuenta de la fecha la hacen ellas; la de los días la hace el motor.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 20 / 20 | 8 / 13 |
| El motor calla | 26 / 40 | 37 / 41 |
| Manos delante, bien | 54 / 54 | 61 / 57 |
| Manos detrás, bien | 20 / 32 | 34 / 36 |
| Falsos del motor solo | 3 / 0 | 6 / 4 |
| Se meten | 0 / 0 | 0 / 0 |

## Lo que salió mal
- **«¿Nochebuena cae domingo?»** queda muda: las manos cuentan Nochebuena y domingo como dos fechas. Son 4 filas.
- **«Si cuento 10 días desde hoy» y «how many days is that»** tienen palabras que no conocen: 8 filas, 4 de ellas con respuesta falsa del motor.
- «¿Diciembre trae 30 o 31?» también cuenta como dos fechas.
- Mi pronóstico daba al motor el doble de aciertos de los que tiene.

## No probado
- **Otros días de hoy, con el motor.** El examen solo vive el 19 de noviembre. La cuenta de fechas de las manos sí está probada en otros 16 casos, con bisiesto y fin de año, pero sin preguntar al motor.
- App viva, teléfono, voz real, frases de personas reales, la zona horaria del aparato.
- Fiestas que cambian de fecha, como Semana Santa o Thanksgiving: las manos callan.
- «Next Friday»: hago como el motor, el viernes que viene. En inglés hay quien entiende el de la otra semana.
- Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Cuántos días faltan para el 25 de diciembre?» recibe hoy una cuenta falsa. ¿Se arregla en el motor, o basta con las manos delante?

> **Pregunta 2.** A «¿cuántos días faltan para Navidad?» la respuesta empieza por «El día 25 cae viernes» y deja la cuenta para el final, «en 36 días». ¿Vale así?

> **Pregunta 3.** «Next Friday», dicho un jueves, ¿es mañana o el de la otra semana?

## Trabajo que sigue
Una versión 2 con el sí o no de «¿cae domingo?» y con «cuento» y «that». La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:36:40Z, subido antes de escribir las manos. Sello B: 09:38:13Z. Una sola corrida, después. El juez repite mi juicio a mano 31 de 31; 12 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
