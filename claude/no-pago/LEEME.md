# `no-pago`: «¿qué pasa si no pago el alquiler?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se propone la mano** (`mano.ts`, sin pesos), delante del motor. Queda **propuesta, no medida** en Faro. Cumple la ley 24: dice lo que se libera, cómo queda el mes, y que lo que hagan otros o la ley no está en el libro.

| Dentro: 36 filas por idioma | español, bien | español, falsos | inglés, bien | inglés, falsos |
|---|---|---|---|---|
| Motor solo | 0 | 1 | 0 | 0 |
| La fila de hoy | 0 | 1 | 0 | 0 |
| **Con la mano** | **36** | **0** | **36** | **0** |

- Fuera se mete en 0 de 24 en cada idioma.
- Donde el motor calla, la grande no acierta ninguna de 45.
- En 8,332 frases de los exámenes de las otras vetas habla en 12, y las 12 son «¿qué pasa si no pago X?». Allá contaban como «hay que callar»; la ley 24 lo cambia.

## Lo que contesta
> Si no pagas «Alquiler», este mes se liberan $420: cerrarías con $865 en vez de $445, contando los demás pagos que te faltan salir este mes. Lo que haga quien te cobra, o lo que diga la ley, no está en tu libro.

Si el pago no sale este mes o el libro no lo tiene, dice que no pagarlo no libera nada este mes y que el cierre es el mismo.

## Es otra clase de pieza
**Esta mano escribe la respuesta;** las demás solo cambian la pregunta. El motor no tiene ninguna pregunta que devuelva un pago programado al mes. La mano le hace dos preguntas suyas, «¿cuánto me queda para cerrar el mes?» y «¿qué vence este mes?», y suma. Si alguna de esas dos frases del motor cambia de forma, la mano calla o deja de encontrar el pago.

## El pleno es sospechoso
36 de 36 en los dos idiomas. El examen y la gramática son de la misma mano y pesan poco hasta que haya frases de otra persona. Además, motor y fila sacan cero casi por construcción: nadie hacía esa declaración antes de la ley. Lo que sí dice algo es que las cifras salen bien en los tres casos y que no se mete.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor y fila, bien | 0 / 0 | 0 / 0 |
| Con la mano, bien | 31 / 31 | 36 / 36 |
| Falsos del motor | 5 / 3 | 1 / 0 |
| Falsos con la mano | 0 / 0 | 0 / 0 |
| Se mete | 0 / 0 | 0 / 0 |

## Lo que salió mal
- El juez falló 1 de 44: dejaba pasar «el casero te puede cobrar mora», que es predecir. Corregido antes del sello A.
- Solo reconoce diez clases de pago: alquiler, internet, agua, teléfono, seguro, luz, gas, cable, colegio y gimnasio. Con cualquier otro calla.
- Con dos pagos del mismo nombre calla, en vez de nombrar los dos.
- **Corrige a `fila`:** allí contrafactual calla ante estas preguntas. Con esta mano delante, ese silencio ya no se ve en los diez pagos; en los demás sigue.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales. Tampoco un libro con cobros con fecha, con dos monedas, ni un pago ya vencido y sin pagar.

## Aparcado para la casa
Nada. Lo que hizo falta decidir lo resuelven las leyes 22, 24 y 25.

## Trabajo que sigue
Más nombres de pago, leídos del propio libro en vez de una lista.

## Sellos y reproducción
Sello A: 14:41:24Z, confirmado en el remoto antes de escribir la mano. Sello B: 14:42:37Z. Una sola corrida, después. El juez repite mi juicio a mano 44 de 44; 14 filas son respuestas que escribí yo.
```
VER=1 REPITE=1 $R corre.ts    # la cuenta de la mano, y que se repite igual
$R otras.ts                   # dónde hablaría en las otras vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
