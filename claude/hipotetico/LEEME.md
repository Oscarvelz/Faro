# `hipotetico`: «si pago 150 de hotel y 60 de bus, ¿con cuánto quedo?»

Medido contra main **1.3.1060**, con frases y libros sintéticos; todos los libros llevan pagos programados que faltan por salir. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa. **Nacen cumpliendo la ley 1:** lo programado se resta y la respuesta lo nombra.

Delante del motor, 72 filas de dentro y 80 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (72) | 6 | 30 | 26 | 10 | — |
| **Manos delante, las dos lenguas** | 70 | 2 | 0 | 0 | 0 de 80 |
| El motor solo, español (36) | 4 | 14 | 12 | 6 | — |
| **Manos delante, español** | 36 | 0 | 0 | 0 | 0 de 40 |
| El motor solo, inglés (36) | 2 | 16 | 14 | 4 | — |
| **Manos delante, inglés** | 34 | 2 | 0 | 0 | 0 de 40 |

Detrás, solo donde el motor calla (10 de dentro y 0 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 6 de 6 | 4 de 4 | 0 | 0 | 0 | 10 |
| La grande | 0 de 6 | 0 de 4 | 0 | 0 | 0 | 0 |
| La pregunta fija | 0 de 6 | 0 de 4 | 10 | 0 | 0 | -30 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

Los 2 falsos que quedan son del motor, en una frase donde las manos callan.

## Terreno
El motor entiende bien esta familia y calla poco (10 de 72). El problema es otro: **contesta olvidando lo programado.** Mismo libro, mismo gasto de $178, con $456 por salir:

| Se le pide | Contesta | |
|---|---|---|
| «Si gasto 178, ¿cuánto me queda?» | «te quedarían $723: la resta del mes ($901) menos…» | olvida los $456 |
| «¿Puedo con un gasto de 178?» | «lo programado del mes te deja en $445; con el gasto… el mes cierra en $267» | cumple la ley |

Las manos suman lo que la frase gasta («3 entradas de 20 cada una» son 60) y piden la segunda forma. Por eso esta pieza tiene que ir **delante**: detrás solo alcanzaría las 10 que el motor calla.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 0 / 0 | 4 / 2 |
| Motor solo, falso | 18 / 18 | 14 / 16 |
| El motor calla | 8 / 10 | 6 / 4 |
| Manos delante, bien | 30 / 29 | 36 / 34 |
| Manos detrás, bien | 6 / 7 | 6 / 4 |
| Se meten | 1 / 1 | 0 / 0 |
| Falsos de las manos | 0 | 0 |

## Lo que salió mal
- «if I buy {A} shoes»: el monto va pegado a la cosa, sin «for», y las manos callan. Son los 2 falsos.
- **La respuesta empieza por «Sí, puedes» o «No»** cuando la pregunta era cuánto queda. La cifra está en la misma respuesta («el mes cierra en…»), pero no es lo primero que se lee. El juez lo da por bueno porque así lo dejé escrito en las reglas antes de correr; una persona puede opinar otra cosa.

## Un límite de la ley que hay que mirar
**Si alguien te debe con fecha de este mes, el motor suma ese cobro a «lo programado».** En el libro de antes, con un cobro de $75 para el día 25, «lo programado del mes te deja en» pasa de $445 a $520. Saqué esos cobros de los libros de este examen para medir solo lo que sale, así que **ese caso no está medido aquí**. También toca a `fallo-programado`, que usa la misma forma del motor.

## No probado
App viva, teléfono, voz real, frases de personas reales, cobros con fecha en el mes, presupuestos, tarjetas, montos en la otra moneda. 72 filas salen de 36 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** Con un cobro prestado que vence este mes, ¿«lo programado» resta solo lo que sale, o también suma lo que se espera que entre? Hoy el motor lo suma, y un «sí» puede apoyarse en dinero que aún no llegó.

> **Pregunta 2.** «Si me entran 400 más, ¿cuánto tendría?» también contesta sin lo programado. ¿La ley 1 alcanza a los ingresos supuestos? Las manos los callan mientras no haya fallo.

> **Pregunta 3.** ¿Se acepta que a «¿cuánto me queda?» se conteste empezando por «Sí, puedes», o prefiere la casa que el Constructor cure la frase «te quedarían…» para que reste lo programado y lo nombre?

## Trabajo que sigue
Una versión 2 con «{monto} shoes» y con los ingresos supuestos si la casa lo falla. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:51:19Z, subido antes de escribir las manos. Sello B: 09:51:42Z. Una sola corrida, después. El juez repite mi juicio a mano 22 de 22; 10 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
