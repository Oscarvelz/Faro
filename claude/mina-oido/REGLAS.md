# Reglas de la mina, segunda pasada (escritas antes de construir pieza alguna)

Versión medida: main 1.3.1060 (punta `9a3ea07f`), la misma de las tajadas. `origin/main` ya va más adelante; no se midió ni se abrió.
Orden: exámenes y reglas (sello A) → piezas y material → piloto y juicio a mano → pronóstico con hora (sello B) → una corrida por pieza → cuentas.

## Exámenes
- `examen/examen.jsonl`: frases nuevas mías sobre cinco libros sintéticos nuevos (M1–M5). Solo filas que el motor calla. Ninguna frase ni forma repetida del examen de las tajadas.
- `examen/mapa.jsonl`: 55 familias con pregunta en el banco × 5 frases. Las otras 8 no tienen qué preguntar.
- `examen/piloto.jsonl`: dos libros aparte (G1, G2) y frases aparte. Es para ajustar al juez; no cuenta.
- Lo que ya vi y por tanto NO es ciego: el examen de las tajadas (853 filas), el ×12 y el libro nuevo. Conozco los fallos de mis tajadas (tipos de mudo) porque los declaré; las frases nuevas las escribí yo sabiéndolos.
- El mismo autor escribe examen y piezas. El sello prueba el orden, no la independencia.

## Clases del juez (una por fila)
- **bien**: la cifra o los nombres pedidos, con la moneda del libro y sin contradecir el periodo, el tema ni la dirección.
- **falso**: una cifra o un nombre dados como respuesta a lo pedido que no lo son, sin que la respuesta delate el cambio.
- **otra pregunta**: respuesta que dice con claridad que habla de otra cosa (otro periodo, otro tema, otra dirección), o un «no hay» sobre algo que sí está en el libro pero nombrado distinto.
- **mudo**: no contesta, repregunta u ofrece pasos.
- En vecinas y ajenas: callar es **bien callado**; contestar una cifra es **otra pregunta** si dice lo que contesta, **falso** si lo pasa por lo pedido.
- La grande, cuando ofrece tarjetas y una de ellas sirve, cuenta como **bien** (a su favor).
- «Del préstamo de X te quedan…» es una respuesta de lo que YO debo: vale para «debo», nunca para «me deben».

## Criterio
Neto = bien − 3 × falso − otra pregunta, en el territorio de la pieza (sus filas de dentro, sus vecinas y las ajenas). Una tajada se propone solo si se cumplen todas:
1. su neto es mayor que el de la grande y mayor que 0 (el silencio), en su territorio;
2. falsos de dentro ≤ 2 %, y fuera contesta ≤ 5 %;
3. su costo entero de servirse está declarado y NO incluye los 245 MB.
- Veta 1: en su territorio entran también las filas de «debo» (lo correcto es callar) y se compara además con mi tajada de deudas anterior.
- Veta 2: se compara además con la tajada de gastos anterior, sobre las mismas filas; las filas cruzadas (pregunta en una lengua, libro en la otra) se cuentan aparte.
- Veta 3: no es tajada. Las manos ganan si, sobre las mismas filas, su neto supera al de la pregunta fija de la familia y a 0, con falsos de dentro ≤ 2 %. Se cuenta aparte el periodo duro.
- Veta 4: veredicto por familia: **tajada**, **solo manos** o **nada**, con la razón en una línea y los conteos que la sostienen.
- Veta 5: lo que necesite 245 MB es estudio, no propuesta. «Conserva» = no pierde más de 2 filas bien y no añade ningún falso, por tajada, en sus filas originales.

## Una sola corrida
Cada pieza corre una vez sobre su examen. Si el juez falla después del sello, no se toca: se publican las dos cuentas.
