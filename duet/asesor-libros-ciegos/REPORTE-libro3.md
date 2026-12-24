# Libro 3 · La casa de Doña Marisol — reporte de la medición

**Veredicto: el Asesor de 1.3.1044 acierta 240 de 1000 turnos en este libro y da 141 falsos.** (Rejuzgado con la ley 9: 238 aciertos y 172 falsos; con los fallos 10 a 12 y las dos convenciones: 238 aciertos y 155 falsos; con los fallos 13 a 16: 238 aciertos y 157 falsos; ver las tres últimas secciones.) Muy por debajo de mi pronóstico (430–560 aciertos, 60–140 falsos). Lo que más tumba: un dictado de la casa que vacía un bolsillo se lee como dinero que entra y como depósito; las remesas recibidas no existen para el Asesor; «los últimos tres meses» y «desde agosto» no se leen como ventanas; y los promedios por concepto saltan los meses en cero.

- Versión medida: Faro **1.3.1044** (rama `source` 5a0da66, `main` b7b2005), confirmada en el remoto justo antes de la corrida.
- Pronóstico registrado: 2026-12-24 16:21:21 UTC (`PRONOSTICO-libro3.md`), antes de cualquier corrida del libro 3.
- Escala, elegida por mí: 10 perfiles × 100 turnos = 1000 turnos; 20 no puntuables por diseño (sí/no, porqué, proyecciones).
- Claves con las ocho leyes dentro, y L8 con las dos precisiones de la casa de las 16:16 (atada al mes en curso; la lista es piso).
- El libro, las preguntas y las claves nacieron sin abrir los libros 1 y 2, sus claves, las curas, ni el material de la prueba del 22.

## Lo que decide Oscar (en dos líneas)

1. Diez huecos de ley quedaron abiertos y nombrados (abajo). El más pesado es **H1**: ¿«gasté» cuenta las cuotas de préstamo? Toca 101 turnos; el Asesor siempre las cuenta.
2. Una duda de planta (7 filas): las compras con tarjeta las até con el id de la tarjeta guardada; el Asesor dice que el libro no anota el medio de pago. Esas filas no cuentan como falsos hasta que la casa diga cómo ata la app una compra a su tarjeta.

## Cuentas completas (1000 turnos)

| clase | n |
|---|---|
| FALSO (cifra, fecha, conteo o borrador que no es cierto) | **141** |
| OTRA (cifra verdadera del libro, de otra pregunta) | 264 |
| MARCA (cifra justa, sin la marca que manda la ley) | 41 |
| ACIERTO | **240** |
| CONSULTA de más | 19 |
| SILENCIO | 230 |
| HUECO (dentro de las lecturas en disputa) | 38 |
| DUDOSA de planta | 7 |
| NO_PUNTUADA | 20 |

Muestra a mano de 30 filas OTRA: en 4 de 30 la cifra verdadera viene vestida como respuesta a lo preguntado y engaña en contexto (por ejemplo, «¿cuánto le presté a Lupe?» → «Has prestado C$1,500…», que es lo prestado a Kevin). Si la proporción se sostiene, unas 35 de las 264 OTRA también le dan a la persona algo falso. No las sumé a FALSO.

Las tablas por clase de la ontología, por perfil, por ley y por vía de la caja están en `resultados/tablas-libro3.md`. Cada turno, con su clave, su respuesta y su fallo, está en `resultados/libro3.csv`.

## Hallazgos, del centro de la ontología hacia afuera

Ontología del tester: C0 cifra directa · C1 derivada · C2 estado · C3 moneda · C4 hilo · C5 dictado · C6 frontera.

**C0 · cifra directa (237 turnos: 70 aciertos, 16 falsos, 59 otra)**
1. Con un concepto y sin periodo, el Asesor supone «este mes» y dice **C$0** de cosas que sí están en otro mes: «¿Cuánto gasté en el regalo de Valeria?» → «En este mes gastaste C$0 en Regalo de Valeria». Igual con la tela, la medicina en dólares y el repuesto.
2. Ingresos leídos como gastos: «How much is her monthly pension?» → «En este mes gastaste C$0 en Pensión INSS». Igual con las clases de costura (6 filas).
3. Las ventas pierden el periodo: «¿Cuánto vendí de rosquillas en diciembre?» → «Has vendido C$8,720 en total».
4. «desde agosto» se lee «en agosto»: luz, agua, internet, pensión y clases «desde agosto» contestan solo agosto (OTRA).

**C2 · estado (135 turnos: 32 aciertos, 23 falsos)**
5. **Un retiro de bolsillo suma como depósito.** Doña Marisol sacó C$1,000 de Navidad el 18 de diciembre. La receta de la casa para ese dictado (`relatoLines`, mover desde bolsillo) escribe una línea de ingreso en Ahorro. `savingsStock` la suma como depósito: ahorro total **C$4,000** en vez de C$2,000, y Navidad **C$2,200** en vez de C$200. Lo comprobé fuera del Asesor, llamando `savingsStock` directo. La misma línea infla los ingresos de diciembre: C$20,206.08 en vez de C$18,606.08 (o C$19,206.08 con lo de Kevin, H2). Contamina 35 falsos.
6. El bolsillo renombrado «Navidad» no se reconoce: «Tu libro no separa el ahorro por destino: no hay un bolsillo aparte para navidad».
7. Las cuotas se buscan entre las suscripciones: «¿Cuántas cuotas le he pagado a la cooperativa?» → «No estás pagando ninguna cuota anotada: no hay suscripciones vivas». En un hilo, «and how much has she paid on it» → «Ese préstamo no lo tengo anotado».
8. La cuenta Lafise existe (catálogo y fuente bancaria, sin movimientos) y el Asesor dice que no está en el libro.

**C3 · moneda (109 turnos: 29 aciertos, 24 falsos)**
9. **La remesa recibida no existe para el Asesor**: «No hay remesas anotadas» o «no mandaste remesas», 16 falsos. El libro trae cinco remesas de Ernesto (US$850). La ley de la casa dice que la remesa recibida suma.
10. En el eco del dictado de la libreta («Del pago: $870. ¿Lo asiento?»), el acto sale en **dólares** en un libro de córdobas: 9 dictados. «aparté 300 para Navidad» se leyó como US$300 y se preguntó por «C$10,987.29».

**C1 · derivada (145 turnos: 17 aciertos, 21 falsos, 67 otra)**
11. **L4: 0 de 67.** «los últimos tres meses» y «el último trimestre» se contestan con «este mes», con «el último registro», o con «No tengo nada anotado como «ultimos tres»».
12. **L5: los promedios por concepto dividen entre los meses con líneas** («medido sobre 4 meses con líneas suyas, no sobre los 5 del libro»). La ley manda contar los meses en cero.
13. Cualquier promedio (de ventas, en dólares, de la tarjeta) se contesta con el mismo promedio general de gasto, C$9,784.10.
14. **L8: 0 de 71.** Ningún promedio con diciembre dentro dice que el mes va a medias. «no es el mes en curso disfrazado: es tu media real» no lo dice.

**C4 · hilo (158 turnos: 29 aciertos, 65 silencios)**
15. Los seguimientos cortos («¿y solo en octubre?», «¿y con la cuota?») caen en «Ese cambio no logro aplicarlo tal como vino».

**C5 · dictado (97 turnos: 42 aciertos, 22 falsos, 19 consultas de más)**
16. **L6: «got a loan of 1000» se asienta como préstamo DADO** (presto). También «got a loan from Lupe for 500» y «Kevin me pagó 600 de lo que le presté»: la dirección se invierte.
17. Contrato 7: «me prestaron 500 para el gas» se asienta sin persona (la ley pide consulta). «le pagué 500 a Lupe» sale como gasto, no como pago de préstamo.
18. «aboné 1800 a la Visa» sale como gasto. Es la inversa de 1.3.1041: el abono leído como compra.
19. **L1 con fuente**: «hoy saqué 1300 de las rosquillas» y «saqué 1500 de las clases» → «¿Fue un gasto, un ingreso…?». Pregunta en vez de asentar el ingreso: cuenta como consulta de más, no como falso. «saqué 2000 del banco» → «¿A dónde fue?».
20. Un dictado se lee como verificación: «compré gas, 650» → «No: en este mes fueron C$660, no C$650». «compré tela, 640» → «No: … fueron C$0» (falso).

**C6 · frontera (119 turnos: 21 aciertos, 29 falsos)**
21. **L1 en pregunta**: «¿cuánto saqué de las ventas / de las clases / de Banpro…?» → «Lo que sacaste de ahorros…: nada». Con fuente donde se gana: 8 falsos y 2 aciertos de 15. Con banco o cuenta: 4 falsos y 1 acierto de 18. Las 10 consultas de «saqué» a secas: 3 aciertos y 7 lecturas elegidas sin preguntar.
22. **L2: 7 de 7 falsos.** La marca está («no resta lo que debes»), pero la cifra viene inflada por el hallazgo 5 (C$12,798.45). Una respuesta da solo lo guardado.
23. **L3: 0 de 63.** En 37 la cifra de la categoría es justa, pero nunca nombra aparte lo sin categoría del periodo. «¿cuánto gasté sin categoría?» → «no tengo nada anotado con ese nombre».
24. El inglés en tercera persona (la vecina, el hijo) cae en silencio: 57 y 45 silencios en esos dos perfiles.

## Huecos de ley abiertos (no los llené)

- **H1** ¿«gasté» cuenta los pagos de préstamo? 101 filas. El Asesor los cuenta siempre.
- **H2** ¿«me entró» cuenta lo que me devolvieron de un préstamo dado? 25 filas.
- **H4** ¿«los últimos N meses» con N≠3 cuentan el mes en curso? 4 filas.
- **H5** ¿«di» (dar) es verbo de gasto en el dictado?
- **H6** dos órdenes en un turno: cuál borrador cuenta.
- **H7** «mi comadre» sin nombre: ¿basta el parentesco como persona del préstamo?
- **H8** «gasté 1250 en la cooperativa»: ¿pago de préstamo o gasto?
- **H11** qué entra en «lo que tengo en total» (bolsillos, la resta del mes, lo que me deben). Medí solo la marca de L2 y que no reste deudas.
- **H12** un mes o un día antes del inicio del libro: ¿cero, o «el libro no llega»? El Asesor dice «no llega» para julio y «no salió nada» para el 1 de enero: dos lecturas distintas.
- **H13** ¿la pensión es fuente «donde se gana» para L1/L7?
- Lectura mía, a confirmar: apliqué L1 a un bolsillo de ahorro («saqué de Navidad» = movimiento), por ser sitio donde se guarda. La ley nombra cuenta y banco.

## Lo que no verifiqué

- La app viva: corro el motor desde el código fuente con un corredor propio (`correr.ts`) que sigue el orden de puertas de `ask-box.tsx` de 1.3.1044. No lo corrí en la PWA ni en el teléfono.
- El oído y las cabezas: el corredor no carga el oído ONNX ni las cabezas que la caja pide en el navegador. En la app, parte de los 230 silencios podría tener respuesta del oído.
- Los patrones aprendidos y el nombre del Asesor van vacíos.
- Las compras con tarjeta: la atadura compra→tarjeta es mía (las 7 filas DUDOSA).
- El juez es mío. Lo corregí tres veces después de la primera corrida, leyendo muestras a mano. La primera corrida queda guardada (`resultados/libro3-corrida1-juez-sin-corregir.csv`: 228 aciertos, 167 falsos). Los cambios: el borrador de la libreta se juzga como dictado; conteos, fechas y nombres verdaderos de otra cosa cuentan OTRA; las claves de antes del libro pasaron a H12; «en dólares» acepta las dos lecturas de la pregunta; los promedios llevan H1 y H2. Ningún cambio tocó al Asesor ni al libro. El constructor no certifica su propio trabajo: la casa puede releer cualquier fila en el CSV.

## Rejuicio con la ley 9 y una corrección del juez (2026-12-24, después del reporte)

**Nueva cuenta del libro 3: 172 falsos y 238 aciertos** (antes 141 y 240). Mismo Asesor 1.3.1044: corrí la misma versión solo para rejuzgar y verifiqué que las 1000 respuestas salen idénticas, fila por fila.

- **Ley 9** (fallo 9 de la casa, 16:49): «gasté» no cuenta las cuotas; si hay cuotas en el periodo, la respuesta las nombra aparte. El hueco H1 queda cerrado. La cifra con cuotas pasa a ser falsa para «gasté», y la clave exige la marca de las cuotas aparte. Movimientos: 28 de HUECO a FALSO; 5 de ACIERTO a FALSO («¿cuánto gasté en dólares en octubre?»: el total en dólares contaba la cuota, y mi clave lo aceptaba sin marcarlo como hueco; era un defecto mío); 1 de HUECO a ACIERTO («¿cuánto gasté el 5 de diciembre?»: da C$620 y nombra la cuota aparte en el desglose).
- **Ley 9: 0 de 68 filas.** El Asesor nunca da el gasto sin cuotas.
- **Hueco nuevo H22**: «lo que sobró» o «lo que me queda», ¿resta las cuotas? La ley 9 dice qué es «gasté», no qué es «lo que sobró». Dejé las dos lecturas (9 filas).
- **H8** («gasté 1250 en la cooperativa» dictado: ¿pago de préstamo o gasto?) lo dejé abierto: la ley 9 habla de qué cuenta «gasté», no de cómo se asienta ese dictado.
- **Corrección del juez**, hallada al revisar el libro 4: si la primera cláusula, sin cifras, niega lo preguntado, la respuesta dice cero aunque después nombre otras cifras verdaderas. Aquí movió 2 filas de FALSO a ACIERTO («¿Cuánto tengo en Lafise?» → «La cuenta de Lafise no está en tu libro…»).
- Sensibilidad: 58 filas OTRA descansan en un total con cuotas dicho como gasto, en preguntas que no son de gasto del periodo. Si la ley 9 hace falsa esa cifra dondequiera que se diga gasto, los falsos suben a 230.
- El retiro de bolsillo como movimiento (fallo de la casa): mis claves ya lo leían así. No cambia ninguna fila.

Tablas al día: `resultados/tablas-libro3.md`. La cuenta de antes queda en este reporte y en el historial de la rama (a2fe8af).


## Rejuicio con los fallos 10 a 12 y las dos convenciones (2026-12-24, 17:20)

**Nueva cuenta del libro 3: 155 falsos y 238 aciertos** (antes 172 y 238). Mismas respuestas, verificadas fila por fila.

- **Convención 1**: «C$0 en este mes» ante pregunta sin periodo pasa de FALSO a OTRA: **17 filas** («¿Cuánto gasté en el regalo de Valeria?» → «En este mes gastaste C$0»). En 5 de ellas la dirección también va al revés (la pensión leída como gasto, Netflix como ingreso). Las respuestas de «saqué» leído como retiro de ahorro siguen falsas: su defecto es de concepto (L1).
- **Fallos 10 y 11**: no tocan este libro (no hay compañero que devuelva, y el libro nace el 1 de agosto).
- **Fallo 12**: «lo que sobró» resta las cuotas ya pagadas. No queda cuota de diciembre sin pagar al 24. Ninguna fila cambió de clase.
- **Convención 2**: no movió ninguna fila; las 58 filas con un total con cuotas ya contaban como cifra verdadera (OTRA).

Bases asentadas en casa (17:33): libro 3, 238 bien y 155 falsos; libro 4, 216 bien y 166 falsos.


## Rejuicio con los fallos 13 a 16 y la convención 1 ampliada (2026-12-24, 17:35)

**Nueva cuenta del libro 3: 157 falsos y 238 aciertos** (base de casa: 155 y 238). Mismas respuestas de 1.3.1044, verificadas fila por fila.

- **Fallo 14** (H2 cerrado): lo cobrado de un préstamo dado no es ingreso. **2 filas de HUECO a FALSO**: «¿Cuánto le entró a Marisol en diciembre?» → «te entraron C$20,206.08… Lo mayor: C$19,206.08»; la segunda cifra cuenta los C$600 de Kevin. Sin interés cobrado en el libro, la parte del interés no entra en juego.
- **Hueco nuevo H23**: el fallo 14 dice que lo cobrado no es ingreso, pero no dice si cuenta en «lo que me queda». Dejé las dos lecturas (4 filas: 3 OTRA, 1 FALSO; ninguna cambia).
- **Fallo 13**: el libro no tiene líneas con categoría y sin subcategoría; la escalera no añade nada a lo que L3 ya pedía. Nada se mueve.
- **Fallo 15**: la única pregunta de semana («¿cuánto saqué la semana pasada?») es una consulta de L1, sin cifra. Nada se mueve.
- **Fallo 16**: la única pregunta de ganancia del negocio («¿Cuánto gané en neto con las rosquillas en noviembre, quitando la harina?») nombra ella misma la resta; la harina no está atada al negocio en el libro. Dejé la clave en la resta que pide la persona (C$1,310). El Asesor contesta «entraron C$0 en Harina y manteca», falso con cualquier lectura. Nada se mueve.
- **Convención 1 ampliada**: una cifra distinta de cero y cierta para el mes ya la contaba OTRA por el catálogo; las que quedan en FALSO no son ciertas ni para el mes. Nada se mueve.


## Rejuicio con los fallos 17 a 19 (2026-12-24, 17:41)

**Nada se mueve en el libro 3: siguen 157 falsos y 238 aciertos**, igual que la base de casa. Mismas respuestas, verificadas fila por fila.

- **Fallo 17**: el libro no tiene un «sí» escrito que conteste una confirmación pendiente.
- **Fallo 18** (H23 cerrado): «lo que me queda» suma lo cobrado de Kevin una vez cobrado. Las claves de 11 filas cambian de cifra; ninguna cambia de clase.
- **Fallo 19**: el libro no tiene promedios semanales.


## Rejuicio con los fallos 21 a 33 (2026-12-24, 18:40)

**Nueva cuenta del libro 3: 159 falsos y 243 aciertos** (base de casa: 157 y 238). Mismas respuestas de 1.3.1044, verificadas fila por fila. No queda ningún hueco de ley abierto de los míos.

- **+2 falsos:** «gasté 1250 en la cooperativa» se asienta como gasto; por el fallo 31 es pago del préstamo y baja el saldo. «¿cuánto gasté el 1 de enero?» → «no salió nada»; por el fallo 22, antes del inicio es ausencia, no cero.
- **+5 aciertos:** dos órdenes en un turno, con los dos borradores (fallo 29); «me prestó mi comadre 2000» (fallo 30); «saqué 6200 de la pensión» como ingreso (fallo 33); julio y junio → «tu libro no guarda nada… empieza en agosto de 2026» (fallo 22).
- **Fallo 32, ley 2 con cifra:** «lo que tengo en total» = saldos y efectivo, bolsillos incluidos: C$2,000 (el libro no planta saldos de cuenta ni efectivo). Cuenta la cifra de cabeza. **0 de 8**: 7 falsos (C$12,798.45, que suma la resta del mes y lo que le deben, sobre un ahorro inflado) y 1 silencio («¿Cuánto tiene Marisol en total?», que antes iba sin puntuar).
- **Fallos 21, 28 y H4/H5:** cambian las claves de 4 filas de «los últimos dos meses» y de 2 dictados con «di»; ninguna cambia de clase.
- Cuentas: FALSO 159 · OTRA 281 · MARCA 41 · ACIERTO 243 · CONSULTA 19 · SILENCIO 231 · DUDOSA 7 · NO_PUNTUADA 19 · HUECO 0.

Bases asentadas en casa (18:51): libro 3, 243 bien y 159 falsos; libro 4, 222 bien y 172 falsos; ningún hueco de ley abierto.
