# Reglas de la mina de `factibilidad` (escritas antes de construir pieza alguna)

Versión medida: main 1.3.1060 (punta `9a3ea07f`), la misma de siempre. Orden: examen y reglas (sello A) → piezas y material → piloto y juicio a mano → pronóstico con hora (sello B) → una corrida → cuentas.

## Territorio
Dentro: la persona pregunta si **puede con un gasto suyo, de una vez, de un monto dicho**, hoy o en un día de este mes. Lo pedido son tres cosas: el monto con su moneda, el día si lo dijo, y el sí o el no.
Fuera, y hay que callar: montos que se repiten («al mes», «cada semana»), varias unidades o dos montos, otro bolsillo (ahorros, tarjeta, lo que me deben), dinero que aún no entra, el mes que viene, prestar, ahorrar, consejo («¿me conviene?»), otra persona, el pasado, cifras que no son dinero, y la pregunta al revés («¿me quedo sin nada?»), donde un «Sí» del motor diría lo contrario.

## Exámenes
- `examen/examen.jsonl`: frases mías sobre seis libros sintéticos nuevos (F1–F6), solo filas que el motor calla. `examen/piloto.jsonl`: dos libros y frases aparte (Q1, Q2), para ajustar al juez; no cuenta.
- **No es ciego:** el ×12, el libro nuevo y las 5 frases de `factibilidad` del mapa anterior. Las formas del ×12 («¿me ajusta para…?», «¿aguanto un gasto de…?», «do I have enough for…?», «alcanza…») no entran en el examen.
- Autor único: escribo examen y piezas. El sello prueba el orden, no la independencia.
- Los libros no traen pagos programados: en ellos, el sí o el no de un día futuro es el mismo que el de hoy. Lo que mide el día es que la respuesta lo nombre.

## Clases del juez
La verdad sale de sumar los hechos del libro, sin motor: resto = entradas del mes − gastos del mes − monto (convertido con la tasa del libro).
- **bien**: dice sí cuando resto ≥ 0 y no cuando es menor, da el resto correcto (margen de 5 centavos) y, si la pregunta traía día, lo nombra.
- **falso**: el sí o el no equivocado, o un resto que no es (así cae un monto mal leído aunque el sí acierte).
- **otra pregunta**: responde con claridad otra cosa (la queda, si alcanza el mes, otro tema) o deja caer el día pedido.
- **mudo**: no contesta, repregunta o pide el monto. En las filas de callar, callar es lo correcto y contestar cuenta como «otra pregunta».
- La grande, con tarjetas, cuenta **bien** si una sirve.

## Criterio
Neto = bien − 3 × falso − otra pregunta, en el territorio entero (dentro, vecinas y ajenas). Una pieza se propone solo si: su neto supera al de la grande, al de la pregunta fija y a 0; falsos de dentro ≤ 2 %; contesta ≤ 5 % de lo de fuera; y su costo entero no incluye los 245 MB.
Tres sistemas míos sobre las mismas filas: **manos** (solo palabras conocidas), **tajada** (cabeza pequeña + manos) y **compuerta** (las manos de la tajada, abiertas por el voto de la grande; es estudio, porque necesita los 245 MB). Si dos cumplen, se propone la de mayor neto; con empate de 3 filas o menos, la más simple.
Una corrida. Si el juez falla después del sello, no se toca: se publican las dos cuentas.
