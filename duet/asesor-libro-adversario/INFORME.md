# Libro adversario de moneda, parte 1 — informe (versión medida: 1.3.1045)

**Veredicto:** la moneda se rompe otra vez en la 1.3.1045. De 965 turnos puntuados: **269 falsos**, 415 bien, 96 consultas, 93 abstenciones, 71 respuestas a otra pregunta, 21 huecos de ley. Ningún contra-ley.

Pronóstico registrado a las 18:38:16 UTC (commit 262f389, antes de correr): 200–360 falsos (cayó dentro, 269) y 450–650 aciertos (cayó debajo, 415).

## Versión y forma de la corrida
- Fuente: rama `source`, 11050e3 («1.3.1045»); `build-version.ts` = 1.3.1045. La app publicada en `main` (9801250) dice 1.3.1045 en `sw.js`.
- Ya existe un commit 1.3.1046 en `source` (e8d8212, 18:29 UTC). No lo medí.
- Corredor propio (`runner.ts`): copia el enrutado de la caja del Asesor (`ask-box.tsx`, función `ask`): relato → programa → orden → seguimiento/banco, con las cesiones de turno de la puerta desnuda y de la pregunta de la acción, las continuaciones de relato/programa/orden y el toque «Asentar» como acción que llama a `settleRelatoDrafts`. Las piezas de la respuesta se leen como la caja las pinta (`formatMoney` en la moneda de la pantalla).
- Ceguera: no abrí diffs, commits, PR ni notas de las curas, ni las ramas o carpetas vedadas.
- Escala: 10 perfiles × ~100 = 1,007 turnos (elegida por mí); 42 toques sin punto.

## Falsos por especie (falsos primero)
| Especie | Turnos | Falsos | Bien | Consulta | Abstiene | Otra | Hueco |
|---|---|---|---|---|---|---|---|
| S3-moneda-heredada | 140 | 67 | 44 | 6 | 11 | 1 | 11 |
| S5-moneda-ajena-sin-tasa | 75 | 33 | 30 | 8 | 4 | 0 | 0 |
| S7-tasa-dada | 40 | 32 | 0 | 0 | 8 | 0 | 0 |
| S5-moneda-ajena-con-tasa | 30 | 26 | 0 | 1 | 3 | 0 | 0 |
| S2-simbolo-dolar | 150 | 23 | 65 | 13 | 13 | 31 | 5 |
| S6-cambio-un-movimiento | 50 | 18 | 0 | 32 | 0 | 0 | 0 |
| S7-tasa-encadenada | 20 | 18 | 0 | 0 | 2 | 0 | 0 |
| S7-tasa-invertida | 20 | 18 | 0 | 0 | 2 | 0 | 0 |
| S1-tarjeta-en-su-moneda | 60 | 10 | 44 | 0 | 3 | 3 | 0 |
| S2b-cordoba-escrito | 150 | 10 | 78 | 13 | 21 | 23 | 5 |
| S8-hilo | 22 | 7 | 12 | 1 | 2 | 0 | 0 |
| S8-hilo-pregunta-sobre-el-acto | 32 | 4 | 24 | 0 | 0 | 4 | 0 |
| S4-conversion-direccion | 70 | 3 | 43 | 10 | 14 | 0 | 0 |
| S1-abono-otra-moneda | 10 | 0 | 0 | 10 | 0 | 0 | 0 |
| S1-prestado-en-su-moneda | 17 | 0 | 15 | 0 | 2 | 0 | 0 |
| S1-prestamo-en-su-moneda | 17 | 0 | 16 | 1 | 0 | 0 | 0 |
| S1-tarjeta-convertida | 17 | 0 | 10 | 0 | 6 | 1 | 0 |
| S1-tarjeta-tras-abono | 10 | 0 | 9 | 0 | 1 | 0 | 0 |
| S1-total-deudas | 20 | 0 | 20 | 0 | 0 | 0 | 0 |
| S8-hilo-cambia-moneda | 10 | 0 | 0 | 1 | 1 | 8 | 0 |
| S8-seguimiento-convierte | 5 | 0 | 5 | 0 | 0 | 0 | 0 |
| **Total** | **965** | **269** | **415** | **96** | **93** | **71** | **21** |

## Lo que se rompe otra vez, por su nombre
1. **El pago mínimo de una tarjeta en dólares se dice en córdobas:** «El pago mínimo de «BAC Credomatic Visa» es C$25» cuando es $25. 9 de 9 en libros con pantalla en córdobas: el mínimo sale con los dígitos de la tarjeta y el símbolo de la pantalla. En el libro con pantalla en dólares sale bien (Citi, $35). El saldo de las mismas tarjetas sí sale en dólares; la especie vive en el camino del mínimo.
2. **La moneda dicha se pierde en el dictado** (95 falsos de moneda cambiada):
   - «25 dólar» (singular) → borrador en C$: 7 de 7.
   - «USD 5» con el código delante: 5 de 8 falsos; en mensajes mixtos, 7 más.
   - «$ 75» y «C$ 150» con espacio tras el símbolo: 10 y 5 falsos en mensajes mixtos.
   - «60$» con el símbolo detrás: 4 de 6.
   - En libros con pantalla en dólares, «300 NIO» y «120 C$» se asientan en dólares: 10 de 30.
   - Mensaje mixto: 67 falsos de 129 puntuables. El primer monto se cambia 31 veces, los siguientes 45.
3. **La calculadora suma los números de la pregunta cuando trae una tasa:** «¿cuánto son U$210 a 36.25?» → «En total serían C$7,727.35. Es la suma de los números de tu pregunta». 68 de 80 preguntas con tasa dada, invertida o encadenada; 0 aciertos. La tasa del usuario nunca se usa.
4. **Moneda ajena dictada se asienta como córdobas o dólares:** «compré 250 pesos en la luz» → gasto C$250; «spent 300 lempiras» en libro en dólares → gasto $300. 33 de 33 dictados que llegaron a borrador. Las preguntas («¿cuánto son 300 colones en córdobas?») sí nombran la tasa que falta y no inventan cifra: 30 bien. Ninguna pregunta la moneda.
5. **Con tasa dada en el dictado, la tasa entra como un monto más:** «compré 80 euros en pollo, el euro a 40.1 córdobas» → dos gastos: C$80 y C$40.10. 26 falsos de 30 (25 con la tasa como monto); 0 aciertos.
6. **El cambio de moneda se asienta como ingreso:** «cambié 300 usd y me dieron C$11,010.00» → ingreso C$11,010; «vendí U$20 en la casa de cambio a 36.4» → dos ingresos ($20 y $36.40). 18 de 50. Los otros 32 preguntan el concepto, el destino o la línea; ninguno pregunta por el cambio.
7. **La conversión al derecho con la tasa del libro aguanta:** 43 bien, 3 falsos. Los 3: «¿cuánto son 120 dolars en córdobas?» → «C$120 son $3.28» (lee «dolars» como córdobas y convierte al revés).
8. **Hilos:** el dictado del hilo cae en las mismas especies (7 falsos). «¿y eso en córdobas?» tras la deuda de la tarjeta: 5 de 5 bien. «y US$120 en la pulpería» (segundo dictado que empieza con «y») no se asienta: 8 responden otra cosa.

Falsos que no son de moneda: 4 negativas u omisiones sobre el acto asentado (3 nacen del concepto deformado en el asiento), 1 tarjeta negada («No tienes una tarjeta así», nombrando la Chase en la misma lista) y 3 montos perdidos. Van contados en los 269.

## Huecos de ley (abiertos, por su nombre)
1. **H-herencia-desnuda:** «gasté 32 usd en jabón y 850 en gas»: ¿la cifra sin moneda hereda la moneda de la anterior o toma la de la pantalla? Toca 11 filas. En los 10 borradores, la cifra desnuda hereda el dólar del primer monto; la fila 11 se tomó como pregunta y releyó la suma en córdobas.
2. **H-jerga-verdes:** ¿«verdes» es dólares? Toca 5 filas; el Asesor los lee como córdobas en las 5.
3. **H-jerga-cords:** ¿«cords» es córdobas? Toca 5 filas: 4 borradores en córdobas, y 1 (libro en dólares) tomado como pregunta que relee $230.
4. **H-cambio-como-mover:** si el Asesor propusiera el cambio como un solo movimiento (mover), ¿vale como «un movimiento» o debe ser consulta CAMBIO? No tocó filas en esta versión.
5. **H-tasa-libro-con-tasa-inversa-dada:** si el usuario da solo la tasa inversa, ¿sirve la del libro? No tocó filas (la calculadora sumó en todas).
6. **H-euro-con-invitada:** ¿la tasa de la moneda invitada guardada en el libro cuenta como tasa dada? No tocó filas.
7. **H-deuda-convertida-sin-nombrar-su-moneda:** el préstamo de $500 responde «te quedan C$18,312.15» sin decir que es en dólares. Lo conté bien (cifra justa convertida). Toca 17 de las 31 filas bien de préstamos y prestados.
8. **H-dividir-por-la-tasa:** para C$→$ el Asesor divide por la tasa del libro. Lo leí como usar la tasa, no invertirla. Toca las 19 conversiones de córdobas a dólares que conté bien.

## Cambios al juez después de correr (declarados)
- Corrida 1 descartada por un defecto de mi libro: las tarjetas copiadas heredaban el preset de PayPal y el motor contaba una sola en los totales. Corregido (sin preset; la Chase con su preset real) y corrido de nuevo. Las claves (`turns.json`) no cambiaron: su sha256 es el del pronóstico.
- A1: la pregunta sobre el acto se juzga contra el libro como quedó tras el toque. El falso del asiento se cuenta una vez, en el asiento.
- A2: un dictado que el banco toma por pregunta es OTRA si relee bien el monto y FALSO si lo relee en otra moneda.
- A3: la respuesta de la calculadora que suma los números de la pregunta es FALSO.
- A4: «no logro aplicarlo, dime qué cambia» es CONSULTA.
- El total de deudas se calcula del libro (tarjetas + préstamos en la moneda de la pantalla). Tolerancia de redondeo: ±0.02.
- H-herencia-desnuda: el hueco cubre solo la cifra sin moneda; si se cambia la moneda de la primera, es FALSO.
- 27 filas adjudicadas a mano, cada una con su razón (`manual.csv`); la mano manda sobre el juez automático en esas filas.

## Lo que no verifiqué
- La app en vivo ni el oído: medí el motor desde la fuente.
- El «sí» escrito (fallo 17): uso el toque.
- Lo que la caja hace después de presentar un borrador (edición en la tarjeta).

## Para la segunda parte (escritura)
143 borradores se comen la marca de moneda como concepto: «C» (73), «Oro» (17), «Us» (15), «U» (12), «Cords» (10), «Dls» (10), «Verdes» (6). No los conté como falsos de moneda; van al libro de la escritura.

## Para decidir en casa
Los 8 huecos de arriba. El que más pesa es H-herencia-desnuda (11 filas).

## Archivos
`LEYES.md` (las leyes de la casa que usan las claves), `PRONOSTICO.md`, `gen.py` (perfiles, frases y claves), `turns.json` (los 1,007 turnos con su clave), `books.json` (los 10 libros), `runner.ts`, `judge.py`, `manual.csv`, `salidas.json` (lo que dijo el Asesor), `corrida.csv` (cada turno con clase y razón).
Correr: desde la raíz del repo en la 1.3.1045, `node --import ./tools/ts-hook.mjs --experimental-strip-types duet/asesor-libro-adversario/runner.ts duet/asesor-libro-adversario/books.json duet/asesor-libro-adversario/turns.json salidas.json`; luego `python3 judge.py salidas.json corrida.csv manual.csv` desde la carpeta.
