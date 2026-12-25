# `rojo`: «si gasto X, ¿quedo en rojo?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se propone la mano** (`manos.ts`, sin pesos), delante de toda la fila. Queda **propuesta, no medida**, hasta la corrida contra el banco de la casa. Cumple las tres reglas que sellé y la ley 1: lo programado se resta y la respuesta lo nombra.

| Dentro: 36 filas por idioma | español, bien | español, falsos | inglés, bien | inglés, falsos |
|---|---|---|---|---|
| Motor solo | 3 | 7 | 0 | 6 |
| La fila de hoy, con vetos | 3 | 7 | 0 | 6 |
| La fila con `ley-uno` | 3 | 1 | 0 | 0 |
| **La fila con `rojo` delante** | **36** | **0** | **36** | **0** |

| Donde hay que callar | se mete |
|---|---|
| Las 36 de fuera en español y las 36 en inglés | 0 y 0 |
| Los dos exámenes viejos de factibilidad | 0 de 321 (`ley-uno` se metía en 70) |

Donde el motor calla, la grande no acierta ninguna de 27.

## Cuánto creer del 36 de 36
- **Poco, como medida de cuántas formas entiende.** Escribí el examen y la gramática el mismo día, y la gramática tiene palabras que yo recordaba del examen («sobrevivo el mes», «how bad off»). `cruce.ts` solo caza frases iguales, no palabras recordadas. Con frases de otra persona perderá formas enteras, y ahí callará.
- **Más, en lo otro:** cuando habla, la respuesta es la buena; y no se mete donde no debe.

## Lo que hace
El motor, a «si gasto $675, ¿quedo en rojo?», contesta cómo cierra el mes sin contar los $675. La mano pregunta otra cosa: «Quiero gastar $675, ¿cuánto me quedaría a fin de mes?». El motor responde «Llegarías a fin de mes debiendo $230», con lo programado dicho.

**Por qué esa pregunta y no «¿puedo con un gasto de $675?».** Aquella empieza por «No, con lo anotado no puedes». A quien preguntó «¿quedo en rojo?», ese «No» le dice lo contrario. Esta no empieza por sí ni por no.

## Corrección a `ley-uno`
Allí di por buenas las respuestas que arrancan al revés. Con esta vara, 36 de sus 48 aciertos en «¿me deja en rojo?» no cuentan, y su total baja de 72 a **54 de 72 en cada idioma**. Ya no se proponía; con esto, menos.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 1 / 1 | 3 / 0 |
| La fila de hoy, bien | 6 / 4 | 3 / 0 |
| Con `rojo`, bien | 28 / 26 | 36 / 36 |
| Con `ley-uno`, bien | 14 / 14 | 3 / 0 |
| Falsos del motor | 12 / 10 | 7 / 6 |
| Falsos de la fila de hoy | 11 / 10 | 7 / 6 |
| Falsos con `rojo` | 3 / 3 | 0 / 0 |
| `rojo` se mete | 0 / 0 | 0 / 0 |
| `ley-uno` se mete | 5 / 6 | 3 / 3 |

## Lo que salió mal
- El juez falló 4 de 55 en su primer repaso. En tres dejaba pasar una respuesta que se contradecía, y lo corregí. En la cuarta, «Yes… you can't», corregí mi propia nota: por las reglas es «arranca al revés», no «falso». Todo antes del sello A.
- La tercera regla se apoya en frases que ya había visto al cerrar `ley-uno`.

## Lo que el motor tiene mal
- «Can I take on a C$26,551 expense and make it to the end of the month?» contesta que sí **sin contar el gasto**.
- «Should I spend X?», cuando no cabe y no hay ahorros, dice «your savings, C$0, would cover it».

## No probado
La app viva, el teléfono, la voz real, frases de personas reales, una conversación por turnos. Tampoco un libro con cobros con fecha: ahí el motor los suma, y eso sigue aparcado en `hipotetico`.

## Aparcado para la casa
> **Pregunta 1.** Las piezas de factibilidad e `hipotetico` preguntan «¿Puedo con un gasto de X?». ¿Quiere la casa que pasen a «¿cuánto me quedaría a fin de mes?» cuando la persona pregunta por el cierre y no por el permiso?

> **Pregunta 2.** «Your savings, C$0, would cover it» es falso. ¿Entra en los frentes del Constructor?

## Sellos y reproducción
Sello A: 14:36:37Z, subido y leído del remoto antes de escribir la mano. Sello B: 14:37:40Z. Una sola corrida, después. El juez repite mi juicio a mano 55 de 55; 11 filas son respuestas que alteré yo.
```
$R vecinas.ts          # la tercera regla
VER=1 $R choque.ts     # contra los exámenes de todas las vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
