# `ley-uno-2`: «¿puedo gastar X?», en vocabulario cerrado

Medido contra main **1.3.1060**, con libros y frases sintéticos **nuevos**. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se propone** (`manos.ts`, sin pesos), al final de la fila, donde ninguna pieza habló. Queda **propuesta, no medida** en Faro. Cumple la ley 22 y sustituye a `ley-uno`, que no se propuso.

| Dentro: 58 filas por idioma | español, bien | falsos | inglés, bien | falsos |
|---|---|---|---|---|
| Motor solo | 7 | 4 | 5 | 8 |
| La fila de hoy, con vetos | 34 | 0 | 32 | 4 |
| Con la primera `ley-uno` | 49 | 0 | 47 | 0 |
| **Con esta** | **58** | **0** | **58** | **0** |

| Se mete donde hay que callar | español | inglés |
|---|---|---|
| La fila de hoy (44 filas por idioma) | 2 | 2 |
| Con la primera `ley-uno` | 18 | 17 |
| **Con esta** | 2, las mismas | 2, las mismas |
| En los dos exámenes viejos de factibilidad | 0 de 135 | 0 de 186 |

Donde el motor calla, la grande no acierta ninguna de 41 y se mete en 1.

## Factibilidad contra libros con pagos programados
Era una cara sin medir: los libros de antes no los traían. En las 84 filas de «¿puedo gastar X?» de este examen:

| | bien, de 28 por zona: cabe / trampa / no cabe |
|---|---|
| Motor solo | 2 / 2 / 2; «sí» falsos en la trampa: 10 |
| La fila de hoy | 20 / 20 / 20; «sí» falsos en la trampa: 2 |

Factibilidad acierta en las tres zonas por igual cuando toma la frase. Lo que le falta es entender más formas: donde calla, contesta el motor, y de ahí salen los 4 falsos de la fila, todos en inglés, 2 de ellos un «sí» que no cabe.

## El pleno es sospechoso
58 de 58 en los dos idiomas. Examen y gramática son de la misma mano y del mismo día, y pesan poco hasta que haya frases de otra persona. Lo que sí pesa es la comparación con la primera versión, sobre las mismas frases: añade 31 metidas donde esta no añade ninguna.

## Pronóstico contra resultado
| Bien | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo | 14 / 10 | 7 / 5 |
| La fila de hoy | 36 / 34 | 34 / 32 |
| Con esta | 48 / 46 | 58 / 58 |
| Con la primera `ley-uno` | 50 / 50 | 49 / 47 |

## Lo que salió mal
- Diez formas del examen repetían frases de otras vetas. Las cambié antes del sello A.
- El piloto común usaba el «hoy» de los libros viejos. Lo noté porque las cifras no cuadraban con la clave, y lo repetí con el bueno antes del sello A (`../taller2/piloto.ts`).
- **Dos piezas ya entregadas se meten en estas frases:** factibilidad contesta «can I quit spending $75?» como si fuera un gasto. Agenda contesta bien tres preguntas por lo que falta pagar; aquí contaban como «fuera» porque no son de esta pieza, no porque la respuesta sea mala.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales, un libro con cuentas declaradas, montos escritos con letras («doscientos»), que aquí callan.

## Aparcado para la casa
Nada.

## Trabajo que sigue
El veto de «dejar de gastar» para factibilidad, con los otros cruces del conjunto.

## Sellos y reproducción
Sello A: 14:47:07Z, confirmado en el remoto antes de escribir las manos. Sello B: 14:48:29Z. Una sola corrida, después. El juez repite mi juicio a mano 38 de 38; 8 filas son respuestas que alteré yo.
```
$R vecinas.ts    # los exámenes viejos de factibilidad
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md). Los libros, en `../taller2/libros.ts`.
