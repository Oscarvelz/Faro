# `en-que-2`: en qué se fue, con cualquier período

Motor **1.3.1078**, libros sintéticos. Sigue a `../en-que`. **Propuesto; la casa reproduce y adjudica.**

## Cuenta (una sola corrida)
| Bien | motor es / en | antes es / en | **con esto es / en** |
|---|---|---|---|
| Previstas en el vocabulario, de 10 | 0 / 3 | 0 / 3 | **10 / 8** |
| En conversación, de 6 | 0 / 0 | 0 / 1 | **6 / 6** |
| **Dichas sin mirar el vocabulario, de 6** | 1 / 1 | 1 / 1 | **2 / 1** |
| Todo, de 22 | 1 / 4 | 1 / 5 | **18 / 15** |

- En lo que toca: 17 de 17 y 14 de 14, **0 falsos**. Cambios en lo que no debía, 0 de 12 en los dos.
- Lo guardado: 0 de 6,224 turnos. De 14,104 filas cambian 4, las cuatro de no saber a contestar con el período pedido (`salida-1.3.1078-filas.txt`).
- **Pasa la puerta en los dos idiomas.**

## Lo que de verdad enseña
**Con frases que no preví, casi no ayuda: gana una en español y ninguna en inglés.** Los plenos de `../en-que` y de `../cuando-hilo` hay que leerlos con esto delante: miden que la pieza hace bien lo que entiende, no cuánto entiende. Las que se escapan llevan un envoltorio («quiero ver en qué…», «hey, where's all my…») o un verbo que no puse («blowing», «se reparten»).

## Qué contesta
- «¿en qué gasté el lunes?» → «El lunes, 15 de febrero de 2027, gastaste $89. Por categoría: Gastos hormiga, $89.» El motor decía «Este mes, tu mayor gasto es Gastos hormiga: $264».
- «¿en qué gasté menos en septiembre?» → «donde menos gastaste fue Personales: $56, de $771. Cuento solo las categorías que tienen algún gasto.»
- «¿cuánto gasté en 2026?» → «¿en qué?» desglosa 2026. El motor desglosaba este mes.

## Lo que sigue mal
- **Falsos que quedan, ninguno de esta pieza:** «¿a qué se me fue el dinero de octubre para acá?» (el motor contesta de este mes); «hey, where's all my money been going this week?» (el motor saluda y da el saldo); «what did I spend the least on in January?» (`extremos` da el gasto más pequeño, no la categoría; va delante y no la toqué).
- **El juez se equivoca en una:** a «what did I spend on last Saturday?» el motor contesta «you had no recorded spending», que es verdad. El juez no conoce esa forma y la cuenta mal en las tres columnas. No la corrijo: está sellado. Con ella serían 9 previstas en inglés, y 4 el motor.
- «¿cuánto gasté en 2026?» → «¿y a finales de octubre?» → «¿en qué?»: el segundo turno no se entiende y el tercero contesta de este mes.
- «El miércoles», dicho en miércoles, es el de la semana pasada; la respuesta da la fecha.

## Pronóstico contra resultado
Previstas, dije 10 y 9: salió 10 y 8. Conversación, 5 y 5: 6 y 6. Sueltas, 1 y 1: 2 y 1. Motor, 1 y 5: 1 y 4.

## Sigue
Quitar envoltorios delante de **todas** las piezas, no solo de esta.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; $N clases.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts
```
