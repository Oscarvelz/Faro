# `simulador`: «poniendo 35 más al mes en la deuda, ¿cuándo acabo?»

Medido contra main **1.3.1060**, con frases y libros sintéticos; todos los libros llevan una o dos deudas con tres meses de abonos, y en dos la deuda cobra interés. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 80 filas de dentro y 80 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (80) | 16 | 15 | 29 | 20 | — |
| **Manos delante, las dos lenguas** | 78 | 1 | 1 | 0 | 0 de 80 |
| El motor solo, español (40) | 4 | 8 | 20 | 8 | — |
| **Manos delante, español** | 40 | 0 | 0 | 0 | 0 de 40 |
| El motor solo, inglés (40) | 12 | 7 | 9 | 12 | — |
| **Manos delante, inglés** | 38 | 1 | 1 | 0 | 0 de 40 |

Detrás, solo donde el motor calla (20 de dentro y 16 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 8 de 8 | 12 de 12 | 0 | 0 | 0 | 20 |
| La grande | 0 de 8 | 0 de 12 | 0 | 0 | 0 | 0 |
| La pregunta fija | 0 de 8 | 0 de 12 | 20 | 0 | 16 | -76 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

El falso y la «otra pregunta» que quedan son del motor, en una frase donde las manos callan.

## Terreno
El motor simula bien cuando le dicen «deudas» y «al mes»: cuota, meses, interés y lo que se ahorra contra el ritmo de hoy. Fuera de esa forma:

| Se le pide | Lo que contesta el motor solo |
|---|---|
| «Si pago 17 al mes a Efraín, ¿cuándo termino?» | «Sí, puedes con ese gasto» |
| «Si pago $19 **cada quincena**…» | un plan de **$19 al mes** |
| «¿Cuánto tengo que pagar al mes para saldar mis deudas en **6 meses**?» | un plan de **$6 al mes**, 25 meses |
| «si pago el doble…», «…por semana» | calla |

Las manos llevan la cuota a meses, sacan el doble del ritmo que ya trae el libro y, para el plazo, buscan la cuota mínima con la misma función del motor (`simulatePlan`). Después le piden la forma que entiende.

**Dependen del árbol de la app:** usan `payoffPlan` y `simulatePlan` de `src/lib/faro/debts.ts`. Si esas funciones cambian, la pieza cambia con ellas.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 12 / 14 | 4 / 12 |
| El motor calla | 10 / 10 | 8 / 12 |
| Manos delante, bien | 34 / 32 | 40 / 38 |
| Manos detrás, bien | 8 / 8 | 8 / 12 |
| Falsos del motor solo | 8 | 15 |
| Falsos de las manos | 1 | 0 |
| Se meten | 1 / 1 | 0 / 0 |

## Lo que salió mal
- Las manos callan con «how much do I have to pay a month **to be debt free** in 12 months?»: «debt free» separado no cuenta como final. La misma pregunta con «clear my debts» sí entra.
- Mi juez pone en «otra pregunta» un «At $6 a month there's no way out», que debería ser falso. Es una fila del motor solo y no cambia el veredicto; no toqué el juez sellado.
- **«El doble» es una lectura mía:** el doble de lo abonado de media en los últimos tres meses. Quien tenga un plan guardado en la app tendrá el doble de ese plan. El caso del plan guardado no está medido.

## No probado
App viva, teléfono, voz real, frases de personas reales, tarjetas (mínimos, meses sin interés, tasa supuesta), cuotas que no alcanzan ni para el interés, planes guardados, deudas en la otra moneda. Dos deudas con una nombrada son solo 6 filas. 80 filas salen de 40 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «Si pago 60 cada quincena a mis deudas» se simula hoy como 60 **al mes**, sin avisar. «Semanal» ya se calla en el código y «cada quincena» se escapa. ¿Entra en los frentes del Constructor?

> **Pregunta 2.** Cuando hay dos deudas y se nombra una, las manos siguen la regla escrita en el código (el ensayo corre el plan entero y nombra esa deuda). ¿La casa la mantiene también para «si le pago 60 al mes a Dagoberto, ¿cuándo termino con Dagoberto?»?

## Trabajo que sigue
Una versión 2 con «debt free» separado y con el caso de la cuota que no alcanza. La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:55:06Z, subido antes de escribir las manos. Sello B: 09:55:20Z. Una sola corrida, después. El juez repite mi juicio a mano 23 de 23; 11 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
