# `ley-uno`: lo programado se resta, se diga como se diga

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No se propone.** Cumple la regla que sellé: en su examen no falla ninguna. Pero la pasé después contra los dos exámenes viejos de factibilidad, y ahí habla donde debía callar:

| Frases viejas donde hay que callar y la fila calla | español | inglés |
|---|---|---|
| Primer examen de factibilidad | se mete en 13 de 78 | se mete en 41 de 119 |
| Segundo examen de factibilidad | se mete en 7 de 57 | se mete en 9 de 67 |

Ejemplos: «¿puedo cobrar $37 por una torta?», «can I invite 40 people?», «can I return a 580 jacket?». A todas contesta como si preguntaran por un gasto. Aparté 6 filas que allá eran vecinas y aquí son de dentro («¿me quedo sin nada si gasto 260?»).

Mis 40 filas de fuera eran pocas y fáciles. **La regla de proponer que sellé era floja, y por eso no me agarro a ella.**

## Lo que sí queda medido
| Bien, de 72 por idioma | español | inglés |
|---|---|---|
| Motor solo | 11 | 11 |
| La fila de hoy, con vetos | 41 | 35 |
| La fila con esta pieza | 72 | 72 |

| Falsos | español | inglés |
|---|---|---|
| Motor solo | 11 | 11 |
| La fila de hoy, con vetos | 8 | 9 |
| La fila con esta pieza | 0 | 0 |

**El hueco es real y está en «si gasto X, ¿quedo en rojo?».** Ahí la fila de hoy no mejora nada al motor: 3 de 24 en español y 0 de 24 en inglés, con 6 y 5 falsos. El motor contesta cómo cierra el mes **sin contar el gasto** por el que le preguntan. Con $673 y $445 libres, dice que no quedas en rojo.

| Bien, por clase (es / en) | filas | motor | fila de hoy | con la pieza |
|---|---|---|---|---|
| ¿Puedo gastar X? | 42 / 42 | 6 / 9 | 36 / 33 | 42 / 42 |
| ¿X me deja en rojo? | 24 / 24 | 3 / 0 | 3 / 0 | 24 / 24 |
| ¿Cuánto puedo gastar este mes? | 6 / 6 | 2 / 2 | 2 / 2 | 6 / 6 |

De las 37 filas trampa, donde el gasto cabe hoy pero no cuando salga lo programado, el motor solo dice que sí en 12 y la fila de hoy en 7. La grande no acierta ninguna de las 45 donde el motor calla.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 14 / 12 | 11 / 11 |
| La fila de hoy, bien | 38 / 38 | 41 / 35 |
| Con la pieza, bien | 56 / 56 | 72 / 72 |
| Falsos del motor | 14 / 14 | 11 / 11 |
| Falsos de la fila de hoy | 6 / 6 | 8 / 9 |
| Falsos con la pieza | 2 / 2 | 0 / 0 |
| La pieza se mete | 1 / 1 | 0 / 0 |

Un 72 de 72 no es buena señal: dice que el examen se parece demasiado a lo que yo sabía escribir.

## Otras cosas que salieron mal
- Cinco formas del examen repetían frases de vetas viejas. Las cambié antes del sello A.
- `cruce.ts` cazó una frase del examen en el material («am I in the red?»). La cambié antes del sello B.
- **Factibilidad, ya entregada, tiene un cruce que no vi:** a «¿puedo poner un presupuesto de $1,110?» contesta si puedo gastarlo. 1 fila en español.
- `vecinas.ts` y `choque.ts` los escribí después de la corrida. No están sellados antes de nada.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales, una conversación por turnos.

## Aparcado para la casa
> **Pregunta 1.** «Si gasto X, ¿quedo en rojo?» recibe hoy el cierre del mes sin contar X. ¿Se corrige en el motor o se deja a una pieza delante?

> **Pregunta 2.** «How much is free?» y «¿me puedo dar un gusto de X?» dicen que lo libre es lo programado en negativo. ¿Entra en los frentes del Constructor?

## Trabajo que sigue
`rojo`, una pieza más estrecha: solo «¿X me deja en rojo?», con vocabulario cerrado, y un examen con tantas vecinas como preguntas de dentro.

## Sellos y reproducción
Sello A: 14:30:43Z, subido antes de escribir las manos. Sello B: 14:32:07Z. Una sola corrida, después. El juez repite mi juicio a mano 41 de 41, tras corregirlo en tres respuestas alteradas antes del sello A.
```
VER=1 $R vecinas.ts    # las frases viejas donde se mete
VER=1 $R choque.ts     # contra los exámenes de todas las vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
