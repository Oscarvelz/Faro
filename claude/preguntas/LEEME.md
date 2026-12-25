# `preguntas`: lo que había aparcado, fallado y con quien lo conteste

Medido contra main **1.3.1060**, con libros y frases sintéticos nuevos. No certifico mi trabajo: la casa reproduce y adjudica.

## Qué hay aquí
1. **[`FALLOS.md`](FALLOS.md):** las 34 preguntas que fui aparcando, cada una con la ley que la decide y una fila de prueba que se corre. **Pasan 25.** Las otras 9 tienen fallo pero les falta quien lo cumpla.
2. **Cuatro piezas sin pesos**, que escriben la respuesta contando el libro. Se proponen delante de la fila de hoy. Quedan **propuestas, no medidas** en Faro.

| Pieza | Contesta |
|---|---|
| `vence.ts` | qué toca pagar hoy, esta semana, la que viene, este mes o el que viene |
| `ingresos.ts` | cuánto entra al mes, el mes en que más o menos entró, cada cuánto entra una fuente, y «si me entran X, ¿cuánto quedaría?» |
| `mayor.ts` | el mayor gasto en una ventana, como «desde agosto»; y «¿a quién le debo más?» cuando no hay deudas |

## Resultado
| Dentro: 87 filas por idioma | español, bien | falsos | inglés, bien | falsos |
|---|---|---|---|---|
| Motor solo | 3 | 39 | 3 | 20 |
| La fila de hoy | 5 | 36 | 7 | 20 |
| **Con las piezas** | **87** | **0** | **87** | **0** |

Fuera se meten en 0 de 30 por idioma. Donde el motor calla, la grande acierta 4 de 47 y las piezas las 47.

## Lo más grave que encontré en el motor
- «¿Cuánto gano al mes en promedio?» contesta lo que **gasto**: «Gastas en promedio $729.60 al mes».
- «¿Qué vence la semana que viene?», un miércoles, contesta el pago de **este** viernes.
- «¿Cada cuánto me entran las clases?» contesta «Solo hay 0 anotado con ese nombre», y hay 45.
- «¿Me cobraron dos veces bus?» contesta por el **agua**.

## El pleno es sospechoso
87 de 87 en los dos idiomas. Examen y piezas son de la misma mano y del mismo día, y las siete clases salieron de defectos que yo ya conocía: por eso el motor sale tan bajo. **No mide con qué frecuencia le pasa esto a una persona.** En los exámenes de las otras vetas las piezas hablan en 93 de 8,144 frases. Leí una muestra de unas 25, no todas, y todas contestaban lo preguntado.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Bien, motor solo | 12 / 10 | 3 / 3 |
| Bien, la fila de hoy | 20 / 18 | 5 / 7 |
| Bien, con las piezas | 72 / 70 | 87 / 87 |
| Falsos de la fila de hoy | 22 / 20 | 36 / 20 |

## Lo que salió mal
- En el juicio a mano marqué «bien» una respuesta alterada que era falsa. El juez tenía razón; la corregí antes del sello A.
- Dos frases del material repetían el examen. Las cambié antes del sello B.
- El medidor común no conoce mis libros sin deudas, y a `pieza.ts` le faltaba la lista que él espera. La parte de la grande la corrí en una copia con esas dos cosas añadidas, después del sello B. No toca las respuestas de las piezas.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales. Libros con tarjetas: `vence` calla. Pagos ya atrasados: `vence` no los nombra. Pagos semanales o anuales: el código los lee, pero ningún libro mío los tiene.

## Aparcado para la casa
Nada.

## Trabajo que sigue
De los 9 fallos sin cumplir, cuatro piden una pieza que escriba: la propina, la fecha final del seguro, el bolsillo de un mes y el cobro doble de un concepto. `ley-uno 1` se cumple al montar `rojo` en la fila. Los otros cuatro son del motor.

## Sellos y reproducción
Sello A: 15:01:18Z, confirmado en el remoto antes de escribir las piezas. Sello B: 15:04:18Z. Una sola corrida de las piezas, después. El juez repite mi juicio a mano 38 de 38; 6 filas son respuestas que alteré yo.
```
VER=1 REPITE=1 $R corre.ts   # la cuenta, y que se repite igual
VER=1 $R fallos.ts           # las 34 filas de prueba
VER=1 $R otras.ts            # dónde hablan en las otras vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
