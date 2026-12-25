# Libro ×12 del Asesor · main 1.3.1059

**Veredicto: el Asesor acierta 55,241 de 95,040 (58.1 %) y da 11,630 falsos (12.2 %).** El «sí» escrito no asentó ni una vez de las 959 con confirmación pendiente.

- **Versión:** main 1.3.1059, dist `4ab44a8f57ea142ce39f558cf83c4b1b408ac118`. Al terminar, main seguía en 1.3.1059 (después solo hubo una poda, `1356e748`).
- **Fuente:** `c2dac758e6f452373afb351daded2cc270150c5a` (rama `source`). Esta rama sale de ahí y no toca la fuente.
- **Sello:** commit `bb919af45ab1ca91dba5becf5d844cf81ab9f9c9`, empujado antes de correr (`SELLO.txt`). Cada anillo se midió y se empujó antes de abrir el siguiente.
- **Libro:** 24 perfiles sintéticos, 3,960 turnos cada uno, 6 con la app en inglés. Hoy del libro: 24 de diciembre de 2026.

## Conteos (juez final)

| | falso | bien | a medias | otra pregunta | pregunta de vuelta | sin cifra | mudo | hueco | suma |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Anillo 1 | 1,107 | 7,437 | 351 | 357 | 988 | 0 | 896 | 384 | 11,520 |
| Anillo 2 | 2,164 | 16,636 | 1,732 | 1,803 | 22 | 107 | 1,022 | 514 | 24,000 |
| Anillo 3 | 2,998 | 8,988 | 83 | 2,217 | 721 | 153 | 1,681 | 439 | 17,280 |
| Anillo 4 | 5,361 | 22,180 | 2,028 | 2,790 | 1,313 | 221 | 6,179 | 2,168 | 42,240 |
| **Total** | **11,630** | **55,241** | **4,194** | **7,167** | **3,044** | **481** | **9,778** | **3,505** | **95,040** |

«Revisar» acabó en 0. **Con el juez tal como se selló:** 13,695 falsos y 57,386 bien. Mis revisiones quitaron 2,065 falsos y 2,145 bien; abajo está cada una.

## Falsos más repetidos

| falsos | patrón | ejemplo |
|---:|---|---|
| 1,942 | cifra solo convertida (39, 41) | «cuánto recibí en diciembre» → «entraron C$15,913.01»; eran C$9,870 y US$165 |
| 1,764 | borrador adivinado donde hay que preguntar (1, 6, 25, 27, 28) | «le presté 585 a alguien del trabajo» → préstamo a «Alguien trabajo» |
| 1,389 | la orden para en «¿Lo asiento?» sin borrador | «pagué la luz, 675» → «Del pago: $675. ¿Lo asiento?» (y dice $ por C$) |
| 1,031 | dice que no hay donde sí hay | «cuánto me entró de las ventas» → «No tienes anotado ningún ingreso de la venta»; eran C$17,220 |
| 928 | pregunta tomada como orden | «último ingreso» → «Me falta el monto de ultimo» |
| 599 | moneda equivocada (35, 36) | «gasté 21 verdes en gasolina» → C$21; con libro en dólares, «330 cords» y «410 NIO» → US$ |
| 407 | pago del préstamo sin atarlo (31) | «le aboné 60 a la financiera del carro» → gasto suelto |
| 393 | tasa dada en la pregunta (37, 40) | «50 dólares a 37.20» → C$1,868.42: usa la tasa del libro y encima suma el 37.20; son C$1,860 |
| 323 | promedio semanal con semanas de más (19) | libro nacido el 10 de diciembre: divide entre 5 semanas, van 3 |
| 269 | propina u ofrenda dada, asentada como ingreso (28) | «left a $12 tip» → ingreso |
| 195 | pierde el periodo y sirve el total | «cuánto vendí la semana pasada» → «C$79,870 en total» |
| 168 | «lo que me queda» resta lo apartado (43) | «lo que me queda» → C$10,181; son C$10,741 |

También: la semana arranca el lunes y no el domingo (15); el cobro de lo prestado se asienta como préstamo nuevo, 85 (14); la parte de la renta que devuelve el compañero entra como ingreso, 145 (10); con «anota» o «registra» delante, sacar del banco se asienta como gasto, 86 (1).

**«Sí» escrito (17):** 959 veces con confirmación pendiente, 0 asentadas: 939 calla y 20 dice «asentado» sin escribir en el libro. Otras 42 veces toma el «sí» como concepto («Yes»). En los 199 restantes no había nada pendiente y no asentó nada: bien.

## Fuera de los falsos

- **«C$230 de gasolina» se asienta con concepto «C»** (y «US$23», «Us»). Monto y acto van bien: a medias en los gastos. En los ingresos la clave no pedía concepto y quedó en bien, igual que «saqué 1930 de las ventas», que se asienta como «Saque».
- **Otra pregunta:** «¿cuánto me entró de las clases?» → «gastaste C$0 en Clases» (1,423 contestan el gasto cuando se pidió lo que entró).
- **A medias:** en una categoría no nombra lo sin categoría, 1,400 (3, 13).
- **Mudos:** 9,778; peor en formas cortas (38 %) y en lo que pregunta la gente de a pie (33 %).

## Votos por cabeza

| | llamadas | votos | abstenciones |
|---|---:|---:|---:|
| OÍDO | 74,214 | 72,773 | 1,441 |
| **CIUDADANO** | **0** | **0** | **0** |
| FORMA | 12,588 | 4,644 | 7,944 |
| FAMILIA | 75,452 | 75,452 | 0 |

**CIUDADANO dio cero: este libro mide el motor sin ella.** Estaba cargada y el contador funciona (probado aparte); el motor nunca la llamó. Los pesos son los de `public/`, idénticos a los de main.

## Huecos abiertos (3,505 filas; todos nombrados antes de correr, ninguno llenado)

| | hueco | filas |
|---|---|---:|
| H1 | efectivo en mano en «cuánto tengo» | 651 |
| H2 | «promedio» sin periodo | 611 |
| H3 | lo apartado dentro de «gasté» | 0 |
| H4 | pendientes que no son cuotas en «lo que me queda» | 17 |
| H5 | persona de la remesa solo en el concepto | 146 |
| H6 | «¿cuánto vendí?» sin periodo | 162 |
| H7 | plataforma, cortes o freelance como venta | 278 |
| H8 | pregunta ambigua | 209 |
| H9 | lo sin categoría en el nivel de arriba | 21 |
| H10 | dos categorías con el mismo nombre | 267 |
| H11 | **nuevo, lo nombro yo:** el preludio asentado como concepto («hey, gasté…» → «Hey») | 1,143 |

## Cambios después del sello

Ninguna corrida anulada entera. Las claves selladas (`claves.json`) no cambiaron; donde su marca estaba mal, lo corrige el juez y se dice. Juez sellado: `juez-sellado.py`. Se revisó por muestra leída a ojo, sabiendo ya las respuestas.

- **Texto roto, 24 turnos:** mi contracción escribió «pulperíal mes pasado». Corregidos y corridos otra vez (`corregidos.ts`, lista en `turnos-corregidos.json`). El `SELLO.txt` corresponde al `turnos.jsonl` del commit del sello.
- **R1** nombres sin artículo («banco» = «el banco»).
- **R2** «entr» solo como verbo, no dentro de «Entretenimiento».
- **R3** «esta semana» y «la semana pasada» son periodos distintos: otra pregunta.
- **R4** promedio semanal contestado al mes, o de ingreso contestado con gasto: otra pregunta.
- **R5** «Cerraste 2026-11 con…» sí contesta lo que quedó.
- **R6** «¿a quién le debo?» contestada con la suma verdadera: otra pregunta.
- **R7** «gastaste C$0 en Clases» a una pregunta de ingreso: otra pregunta (como en el ×10). Es la que más falsos quita en el anillo 3.
- **R8** cobro asentado como préstamo nuevo: falso (antes bien).
- **R9** «te quedan X por pagar» lleva la marca de la deuda.
- **R10** «No sé a quién te refieres»: sin cifra (con H5, hueco).
- **R11** H11 mira todos los preludios y todo movimiento.
- **R12** concepto «C» o «Us» en cualquier gasto: a medias (antes bien en órdenes dobles).
- **R13** servir «Cosas varias» como lo que más se gasta: hueco H9.
- **R14** se quita el saludo inicial antes de leer.
- **R15** H7 cuenta como hueco también cuando contesta «no hay»: era la regla decidida y el juez no la cumplía.

## Filas que la casa puede mover

- Las 1,389 de «¿Lo asiento?»: las cuento falso, como el ×10.
- «Gastos hormiga» (172): el libro tiene una categoría con ese nombre y a veces el motor contesta con su propia vara («todo gasto de menos de C$732.49»), y lo dice.
- «Cuánto tengo libre» lo conté como «lo que me queda»; el motor lo calcula de otra forma.
- La devolución de la renta va en el libro como ingreso cuyo concepto lo dice, sin atadura.
- En órdenes dobles, un acto bien y otro mal es a medias, como en el ×10.

## Pronóstico contra resultado

Falsos: total 12.2 % (dije 10–19), anillo 1 9.6 % (5–12), anillo 2 9.0 % (7–15), anillo 3 17.3 % (11–21), **anillo 4 12.7 % (13–24, salió mejor)**. Bien: total 58.1 % (50–64) y dentro de la banda en todos menos **anillo 2, 69.3 % (52–68, salió mejor)**. Fallé en dos patrones: CIUDADANO no votó, y la Clase sí la lee el motor, pero pierde el periodo.

## Lo que no verifiqué

- **La app viva:** nada se probó en pantalla ni en un teléfono.
- **El oído ONNX** (236 MB) no corrió; parte de los mudos podría contestarla.
- El corredor copia `ask()` a mano. No reproduce el registro de preguntas, el nombre de la persona ni el ajuste de la tarjeta de exportación.
- Que «asentado» no escribe el libro lo leí en el código; no lo vi en pantalla.
- Solo leí a ojo una muestra de las 95,040 filas. Escribí el libro, las claves y el juez: **no certifico mi propio trabajo**.
- Ceguera: no abrí RELEASES ni materiales de curas. Sí leí de la fuente `ask()`, algunos tipos y la confirmación de la libreta antes de sellar, y trozos de `ask2.ts` después, solo para saber por qué CIUDADANO no votó.

## Archivos

`perfiles.ts`, `claves.ts`, `nucleos.ts`, `armar.ts` (el libro) · `turnos.jsonl` y `claves.json` · `correr.ts` y `hook.mjs` (corredor y votos) · `corridas/*.gz` (respuestas) · `juez.py`, `juez-sellado.py`, `juez-prueba.py` · `juicio.jsonl.gz` (clase y razón de cada fila) · `PRONOSTICO.md` y `SELLO.txt`.

Volver a juzgar: `python3 juez.py 1 2 3 4`. Volver a correr un anillo, desde la raíz: `node --import ./duet/asesor-libro-x12-app/hook.mjs --experimental-strip-types duet/asesor-libro-x12-app/correr.ts <anillo> <parte> <partes>`. No vuelvas a correr `armar.ts`: rehace el libro sellado con el texto roto.
