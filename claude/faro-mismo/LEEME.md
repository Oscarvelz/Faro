# `faro-mismo`: «¿en qué parte salen las recompensas?», «¿cómo saco mis datos a un Excel?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. La verdad de cada lugar sale del Manual que trae la app. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), delante del motor. Esa colocación queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

Delante del motor, 48 filas de dentro y 48 de fuera:

| | bien | falso | otra pregunta | sin respuesta | se mete |
|---|---|---|---|---|---|
| El motor solo, las dos lenguas (48) | 19 | 2 | 9 | 18 | — |
| **Manos delante, las dos lenguas** | 48 | 0 | 0 | 0 | 0 de 48 |
| El motor solo, español (24) | 9 | 0 | 6 | 9 | — |
| **Manos delante, español** | 24 | 0 | 0 | 0 | 0 de 24 |
| El motor solo, inglés (24) | 10 | 2 | 3 | 9 | — |
| **Manos delante, inglés** | 24 | 0 | 0 | 0 | 0 de 24 |

Detrás, solo donde el motor calla (16 de dentro y 18 de fuera):

| | español, bien | inglés, bien | falso | otra | se mete | neto |
|---|---|---|---|---|---|---|
| Manos | 8 de 9 | 7 de 7 | 0 | 1 | 0 | 14 |
| La grande | 1 de 9 | 1 de 7 | 5 | 0 | 6 | -19 |
| La pregunta fija | 1 de 9 | 1 de 7 | 14 | 0 | 18 | -58 |

Respuestas que ya estaban bien y la pieza estropea: **0**.

- **La tabla es injusta con el motor en una fila.** A «where do I write down what I buy?» contesta «That lives on Capture sheet», que es correcto, y mi juez lo llamó falso. Lo vi después de correr y no toqué el juez sellado. **La cuenta justa del motor es 20 bien y 1 falso, no 19 y 2.**
- **Un 48 de 48 no quiere decir que la pieza sea perfecta.** El examen y las manos salen de la misma mano. Espero que contra el banco de la casa baje.

## Terreno
El motor explica bien doce cosas de Faro (idioma, exportar, tasa, recompensas y tarjetas, préstamos, ahorros, remesas, historial, importar, anotar, copia y sin internet) si se le preguntan con «cómo» o «dónde veo». Con otras palabras calla, o da una cifra: a «¿en qué parte aparecen mis ahorros?» contesta «En ahorros tienes $0».

**Hay cosas para las que manda al lugar equivocado:**

| Se le pide | Contesta | |
|---|---|---|
| «¿Cómo cambio el tema?» | la Mesa de cambio | el Manual dice: arriba, fila de íconos |
| «¿Dónde están guardados mis datos?» | «El ahorro total y sus clases» | no tiene que ver |
| «how do I get my data into Excel?» | Importar del banco | pide exportar |

Y **no sabe** decir cómo borrar, editar o deshacer un movimiento, dónde está la calculadora ni si Faro es gratis, aunque el Manual sí trata lo de borrar y deshacer. Las manos callan ahí: no hay respuesta buena que pedirle.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 9 / 9 | 9 / 10 |
| El motor calla | 9 / 9 | 9 / 9 |
| Manos delante, bien | 21 / 20 | 24 / 24 |
| Manos detrás, bien | 7 / 7 | 8 / 7 |
| Falsos del motor solo | 3 | 2 (1 con la cuenta justa) |
| Falsos de las manos | 1 | 0 |
| Se meten | 1 / 1 | 0 / 0 |

## Lo que salió mal
- La fila del juez, dicha arriba.
- Al preparar el material puse dos frases que estaban en el examen («¿dónde gasto más?» y «¿cómo ahorro más?», las dos de fuera). `cruce.ts` las cazó **antes** del sello B y las cambié. Para entonces las manos ya habían visto esas dos frases: ya las callaban y no cambié nada por ellas.
- Detrás del motor, «¿Dónde veo mis remesas?» se contesta distinto después de una pregunta sin respuesta: «No tienes anotado ningún ingreso de la remesa». Es la única fila que delante acierta y detrás no.
- **`veto-remesas`, ya cerrada, se mete aquí:** convierte «where do remittances show up?» en «How much did I send this month?». Faro-mismo tiene que ir antes que remesas.

## No probado
App viva, teléfono, voz real, frases de personas reales, y si el Manual dice lo mismo que la pantalla de hoy. Son 48 filas de 48 formas, una por frase. Un solo autor.

## Aparcado para la casa
> **Pregunta 1.** «¿Cómo cambio el tema?» manda a la Mesa de cambio y «¿dónde están guardados mis datos?» a Ahorros. ¿Entran en los frentes del Constructor?

> **Pregunta 2.** «¿Cómo borro un movimiento?» estaba en el mapa de la mina y el motor calla, pero el Manual lo explica. ¿Se le da al motor esa respuesta? Con ella, las manos podrían pedirla.

## Trabajo que sigue
La corrida contra el banco de la casa. Si el Constructor escribe borrar, editar, deshacer y el tema, una versión 2 que los pida.

## Sellos y reproducción
Sello A: 10:03:57Z, subido antes de escribir las manos. Sello B: 10:04:08Z. Una sola corrida, después. El juez repite mi juicio a mano 33 de 33; 8 filas son respuestas que alteré yo. Los comandos, en [`../taller/repro.md`](../taller/repro.md).
