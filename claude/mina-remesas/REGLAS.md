# Reglas de la mina de `remesas` (escritas antes de construir pieza alguna)

Versión medida: main 1.3.1060 (punta `9a3ea07f`). Orden: examen y reglas (sello A) → piezas y material → piloto y juicio a mano → pronóstico con hora (sello B) → una corrida → cuentas.

## Territorio
Dentro: la persona pregunta por **las remesas que ella envió**. Cuatro preguntas: cuánto (con o sin persona, con o sin periodo), cuántas veces, a quién, y cuándo fue la última.
Fuera, y hay que callar: lo recibido («¿cuánto me mandaron?»), anotar («le mandé 200 a mamá»), avisos y planes («tengo que mandar 100»), si puede o le conviene mandar, comisiones y cambio, promedios, comparaciones, partes del sueldo, el total de siempre sin persona, dos personas a la vez, una persona que no está en el libro, envíos que no son remesas (al ahorro, un correo), lo que envió otra persona, y los periodos que el motor no sabe contestar (antier, un día suelto, «octubre del año pasado», un día con persona).
«Remesas» a secas, sin verbo: se toma por enviadas y por este mes, porque la respuesta lo dice («este mes mandaste…»). Si el libro tiene remesas recibidas, es ambiguo y hay que callar.

## Exámenes
- `examen/examen.jsonl`: frases mías sobre seis libros nuevos (R1–R6), solo filas que el motor calla. `examen/piloto.jsonl`: otros dos libros (Y1, Y2) y otras frases, para ajustar; no cuenta.
- **No es ciego:** el ×12, el libro nuevo, el mapa y lo que sondeé del motor antes de este sello (canónicas y periodos). Las formas del ×12 («remesas {periodo}», «remesas enviadas {periodo}», «remittances {periodo}») no entran.
- Autor único. El sello prueba el orden, no la independencia.

## Clases del juez
La verdad sale de sumar los envíos del libro, sin motor, con la tasa del libro.
- **bien**: cifra de lo enviado en la ventana pedida (margen de 5 centavos), con la ventana nombrada y la persona nombrada si se dijo; en «cuántas veces», el número de envíos; en «a quién», todos los nombres con su suma y ninguno de más; en «la última», su fecha. Si no hubo envíos, decirlo de esa ventana.
- **falso**: responde a lo pedido con una cifra, cuenta, lista o fecha que no es.
- **otra pregunta**: otro tema, otra ventana, otra persona, o una persona cuando no se pidió.
- **mudo**: no contesta, repregunta o dice que no reconoce a la persona. En las filas de callar, contestar es «otra pregunta».
- La grande, con tarjetas, cuenta **bien** si una sirve.

## Criterio
Neto = bien − 3 × falso − otra pregunta, en el territorio entero. Una pieza se propone solo si su neto supera al de la grande, al de la pregunta fija y a 0; falsos de dentro ≤ 2 %; contesta ≤ 5 % de lo de fuera; y su costo entero no incluye los 245 MB.
Sistemas: **manos** (solo palabras conocidas), **juntas** (manos y, si solo falta una palabra, una cabeza pequeña). Si las dos cumplen, la de mayor neto; con diferencia de 3 filas o menos, las manos.
Una corrida. Si el juez falla después del sello, no se toca: se publican las dos cuentas.
