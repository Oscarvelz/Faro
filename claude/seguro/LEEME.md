# `seguro`: «¿a quién le toca mi seguro si me muero?», «¿qué día me descuentan el seguro de vida?»

Medido contra main **1.3.1060**, con frases y libros sintéticos; todos los libros llevan un seguro de vida con su plan, y a dos les faltan datos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 88 filas de dentro y 80 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (88) | 20 | 0 | 20 | 48 | — |
| **Manos delante, las dos lenguas** | 84 | 0 | 2 | 2 | 0 de 80 |
| El motor solo, español (44) | 10 | 0 | 6 | 28 | — |
| **Manos delante, español** | 42 | 0 | 2 | 0 | 0 de 40 |
| El motor solo, inglés (44) | 10 | 0 | 14 | 20 | — |
| **Manos delante, inglés** | 42 | 0 | 0 | 2 | 0 de 40 |

Detrás, solo donde el motor calla (48 de dentro y 28 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 28 de 28 | 18 de 20 | 0 | 0 | 0 | 46 |
| La grande | 7 de 28 | 6 de 20 | 0 | 0 | 4 | 9 |
| La pregunta fija | 10 de 28 | 6 de 20 | 0 | 32 | 28 | -44 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

Aquí el hueco sí es silencio: el motor calla 48 de 88. **Detrás del motor las manos aciertan 46 de esas 48**, así que también sirven solo como red.

## Terreno
El motor guarda siete datos del plan y los dice bien si se le piden con «seguro de vida» y sus palabras: prima, día de cobro, cuenta, beneficiarios, desde cuándo, cobertura, y que no cuenta como ahorro. Cuando el dato no está escrito, lo dice. Fuera de eso calla o da el gasto del mes:

| Se le pide | Contesta el motor solo |
|---|---|
| «How much does my life insurance cover?» | «In this month you spent C$0 on Life insurance» |
| «¿por cuánto estoy asegurado de vida?» | «En este mes gastaste $57 en Vida» |
| «¿Quién cobra mi seguro si me pasa algo?» | nada |

**«¿Hasta cuándo pago el seguro de vida?»** está en el mapa de la mina, pero el plan no guarda una fecha final. No hay respuesta que dar; las manos callan.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 16 / 14 | 10 / 10 |
| El motor calla | 12 / 14 | 28 / 20 |
| Manos delante, bien | 38 / 37 | 42 / 42 |
| Manos detrás, bien | 10 / 11 | 28 / 18 |
| Se meten | 1 / 1 | 0 / 0 |
| Falsos de las manos | 0 | 0 |

Me equivoqué por mucho en lo que calla el motor: 48, no 26.

## Lo que salió mal
- Las manos callan con «asegurado de vida» sin la palabra «seguro», y con «how long have I **been** with».
- **`promedio`, ya cerrada, se mete aquí:** «what day of the month does life insurance come out?» la convierte en «How much do I spend per day on life insurance?». Seguro tiene que ir antes que promedio.

## No probado
App viva, teléfono, voz real, frases de personas reales, cobro por semana del mes, dos seguros a la vez, prima en la otra moneda, seguro sin configurar. 88 filas salen de 44 formas, dos libros cada una. El examen y las manos son de un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Quién cobra mi seguro si me pasa algo?» no dice «de vida». Las manos la toman por seguro de vida cuando la frase habla de morir o de beneficiarios. ¿Vale para la casa, o debe preguntar cuál?

> **Pregunta 2.** «¿Hasta cuándo pago el seguro de vida?»: ¿se queda en silencio, o el Constructor escribe un «el plan no guarda fecha final»?

## Trabajo que sigue
Una versión 2 con «asegurado» y «been». La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 10:00:53Z, subido antes de escribir las manos. Sello B: 10:01:10Z. Una sola corrida, después. El juez repite mi juicio a mano 28 de 28; 12 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
