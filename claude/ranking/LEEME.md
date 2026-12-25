# `ranking`: «¿quién me debe más?», «¿en qué se me va más?», «¿qué fuente me deja más?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 132 filas de dentro y 96 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (132) | 41 | 0 | 42 | 49 | — |
| **Manos delante, las dos lenguas** | 118 | 0 | 6 | 8 | 0 de 96 |
| El motor solo, español (66) | 12 | 0 | 33 | 21 | — |
| **Manos delante, español** | 56 | 0 | 6 | 4 | 0 de 48 |
| El motor solo, inglés (66) | 29 | 0 | 9 | 28 | — |
| **Manos delante, inglés** | 62 | 0 | 0 | 4 | 0 de 48 |

Detrás, solo donde el motor calla (49 de dentro y 30 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 17 de 21 | 25 de 28 | 0 | 0 | 0 | 42 |
| La grande | 6 de 21 | 3 de 28 | 0 | 0 | 0 | 9 |
| La pregunta fija | 5 de 21 | 3 de 28 | 0 | 41 | 30 | -63 |

Respuestas que ya estaban bien y la pieza estropea: **1**.

## Terreno
El motor sabe las cuatro listas: quién me debe más, a quién le debo más, la categoría mayor y la fuente mayor. En español falla la mitad de las veces por la manera de decirlo:

| Se le pide, en español | Lo que hace el motor solo |
|---|---|
| «¿En qué gasté más en agosto?» | da **este mes**, y lo dice |
| «¿Cuál es mi mayor fuente de ingresos?», sin periodo | contesta el mayor **gasto** |
| La categoría mayor de hace dos meses o de los últimos 3 meses | da este mes, y lo dice |
| La categoría en que gasto **menos** | da la de más |
| A quién le debo **menos** | da el total y el mayor |

Las manos dicen siempre el periodo y callan en las tres últimas.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 24 / 34 | 12 / 29 |
| El motor calla | 20 / 14 | 21 / 28 |
| Manos delante, bien | 50 / 52 | 56 / 62 |
| Manos detrás, bien | 13 / 9 | 17 / 25 |
| Se meten | 1 / 2 | 0 / 0 |

Contaba con que el español del motor fuera el doble de bueno de lo que es.

## Lo que salió mal
- **Una frase del examen estaba en mi material: «¿quién me debe?».** Lo sellado no entrena, y aquí falté a esa ley. Son 2 filas de fuera, de las que han de callar. No la vi hasta que la prueba común se puso roja, ya corrido el examen. Descontadas, las invasiones quedan en **0 de 94**, no de 96; las 132 filas de dentro no cambian. La prueba la exceptúa a la vista, y desde la próxima veta el cruce se hace antes de sellar las manos.
- **La pieza estropea una respuesta buena.** En un libro sin deudas, a «which debt of mine is the heaviest?» el motor contesta «You have no debts with a balance in your book». Las manos la cambian por «Who do I owe the most?», y ahí el motor calla. Las otras 7 filas de deudas sin deudas quedan mudas con pieza o sin ella.
- **Cambié una expectativa de mi material** antes del sello B: «¿a qué se fue la mayor parte en agosto?» la tenía como callar, y leerla como la categoría de agosto es lo correcto. No es frase del examen.
- **Dos arreglos antes del sello B** con mi material: «come from last month» perdía el «from», y «pays me» se confundía con el cheque de paga.
- Quedan 2 filas por «por fuente», que no está en el vocabulario, y 2 en que «la semana pasada» con fuente se vuelve una comparación.

## Una decisión mía sobre la clave
La app tiene dos categorías que se llaman «Casa», la fija y la variable. El motor las cuenta por separado, así que puede decir que ganó Transporte cuando las dos Casas juntas suman más. Di por buenas las dos cuentas. Está en las reglas, escrito antes del sello A.

## No probado
App viva, teléfono, voz real, frases de personas reales, empates, categorías creadas por la persona. 132 filas salen de 66 formas, dos libros cada una. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** Con dos categorías llamadas «Casa», ¿la mayor se cuenta sumándolas o por separado? Hoy el motor las separa, y quien lee ve un solo nombre.

> **Pregunta 2.** «¿A quién le debo más?» en un libro sin deudas recibe silencio, y lo mismo en inglés. ¿Entra en los frentes del Constructor decir «no tienes deudas con saldo», como ya dice con «my heaviest debt»?

## Trabajo que sigue
Una versión 2 que calle cuando el libro no tiene deudas, y que conozca «por fuente». La corrida contra el banco de la casa.

## Sellos y reproducción
Sello A: 09:28:47Z, subido antes de escribir las manos. Sello B: 09:30:12Z. Una sola corrida, después. El juez repite mi juicio a mano 33 de 33; 12 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
