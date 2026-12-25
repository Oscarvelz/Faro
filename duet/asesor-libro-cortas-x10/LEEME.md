# Libro ×10 · preguntas, órdenes y asientos cortos · Asesor de Faro (cortas-x10-v1)

**Veredicto:** de 7,920 turnos, **978 falsos** y **5,044 bien**. El resto: 195 otra pregunta (convención 1), 285 hueco, 333 pregunta de vuelta, 14 a medias, 1,071 mudos. Suma 7,920.
- **Preguntas (4,760):** falso 187 · bien 3,151 · otra pregunta 195 · hueco 285 · pregunta de vuelta 25 · mudo 917.
- **Órdenes y asientos (3,160):** falso 791 · bien 1,893 · a medias 14 · pregunta de vuelta 308 · mudo 154.

**Versión medida:** main **1.3.1058** (dist `01625fb`), fuente `989659f77575bfb1539ad0e1ddd5e8579149696b` (rama `source`, commit «1.3.1058»). Medí a ciegas: sin notas de versión (RELEASES), sin ramas `duet/asesor-*` y sin materiales de curas.

**Cabezas:**
- OÍDO: 5,556 votos (5,193 «no-anotar», 201 «anotar», 162 «abstiene»).
- FAMILIA: 5,930 votos.
- FORMA: 467 votos en 1,010 llamadas (543 abstenciones).
- CIUDADANO: **0 llamadas**.

Tres cabezas votaron: el libro no es solo del motor.

## El método (el de los libros anteriores)
- 10 perfiles sintéticos (`libros2.ts`), ningún nombre ni caso real. Son los ocho del libro de preguntas cortas sin ningún préstamo con cuota, sin sus pagos y sin tarjetas (orden de Oscar), más P9 (conductor de plataforma en EE.UU. con roommate que le devuelve la mitad de la renta) y P10 (albañil con pago semanal). Las deudas que quedan no tienen cuota.
- 28 núcleos de pregunta y 25 núcleos de orden o asiento. Cada núcleo tiene su banco de formas base escritas a mano, que se combinan con preludios ordinarios:
  - en preguntas: «dime», «cuéntame», «¿me dices…?», «quiero saber», «avísame», «oye», «a ver», «una pregunta», «rápido», «porfa», «y», «tell me», «hey», «quick», «so»;
  - en órdenes: «anota», «apunta», «pon», «registra», «porfa anota», «anota que», «apunta que», «oye», «mira», «fíjate que», «ojo», «ya», «hey», «fyi», «note:», «log:».
- Ninguna forma nombra cuotas ni tarjetas.
- Escala: 17 formas por núcleo de pregunta y hasta 13 por núcleo de orden, por perfil = **7,920 turnos** (10 × el libro de 800).
- Claves (`claves2.ts` → `claves.json`): nacen de la especificación con los fallos 1–43 y las convenciones 1 y 2, sin llamar al motor. Juez mecánico: `juez2.py`.
- Sello: claves, juez, corredor, turnos y pronóstico, con sha256, a las **2026-12-25T03:45:54Z**, en el commit `e9fb845`, empujado ANTES de correr (`SELLO.txt`).
- Corredor `correr2.ts`: el mismo turno de la caja que en el libro de preguntas cortas (exportación, relato, programa, orden, crear, seguimiento, cascada, acuse, orden de reserva), en sesión fresca, con las cuatro cabezas cargadas de los pesos publicados y contadas.

## Falsos de las órdenes (791)
1. **324 · la orden cae en la confirmación de la libreta, que no escribe el libro.** «pagué la luz, 650», «recibí la remesa, 2500», «envié 1000 de remesa», «le di 500 a mi mamá» → «Del pago: $650. ¿Lo asiento?». La sonda `sonda-si.ts` (después de correr) muestra que el «sí» siguiente responde «asentado, $650» sin borrador ni acción, y `libreta.ts` dice que nunca escribe el libro. Además guarda la moneda como USD y muestra «$» en libros de córdobas. Lo leí en el código y en la sonda; no lo vi en la app viva.
2. **81 · el preludio se vuelve el concepto.** «mira, pagué 350» → gasto C$350 con concepto «Mira» («Ojo», «Oye»…). Sin preludio («gasté 350») pregunta bien el concepto.
3. **68 · préstamo sin persona válida (fallos 6 y 27):** «alguien del trabajo me prestó 400» se asienta; «ya presté 400» se asienta con la persona «Ya».
4. **57 · entrada o movimiento asentado como gasto:** «anota que me depositaron $900», «anota que me llegaron 2500 de remesa», «anota que saqué 2000 del banco».
5. **48 · moneda equivocada:** «gasté 20 verdes en gasolina» → C$20 (fallo 35); «pagué 300 cords de luz» en libro de dólares → US$300 (fallo 36).
6. **69 · devolución asentada como ingreso:** cobro de un préstamo dado (fallo 14), 43; mitad de la renta del roommate (fallo 10), 26.
7. **34 · orden contestada como pregunta:** «compré pan, 200» → «No: en este mes fueron C$5,790, no C$200»; «me devolvieron 800 de la renta compartida» → «Sí, puedes con ese gasto».
8. **25 · «di 100 de propina al mesero» asentado como ingreso** (fallo 28).
9. **63 · borrador adivinado donde se pide preguntar:** «saqué 800 hoy» (fallo 1), 24; «di 500 a mi vecina» (fallo 28), 21; «1200 de las ventas» sin verbo (fallo 25), 18.
10. El resto: 8 «me pidió prestado y se lo di» como gasto; 7 «puse 500 en la meta del viaje» como gasto; 7 órdenes tomadas como aviso a programar.

**Preludio como concepto, también dentro de los «bien»:** 280 borradores llevan de concepto una palabra del preludio («Que» 106, «Ya» 55, «Hey» 25, «Fyi» 24, «Di» 24, «Oye» 15, «Mira» 14, «Ojo» 12, «Porfa» 5). La clave sellada no miraba el concepto, así que 186 de esos 280 cuentan como bien. Si la casa los cuenta falsos, los falsos de órdenes suben a 977.

**O06 («pasé 500 al ahorro»):** la clave sellada acepta preguntar el destino como bien. El motor pregunta «¿A dónde fue?» aunque el destino va nombrado. Lo dejo dicho por si la casa lo juzga distinto.

## Falsos de las preguntas (187)
- 44 · la semana sin el domingo 20 (fallo 15).
- 39 · el total mixto sale solo convertido a córdobas, en ingresos y en lo que me queda (fallo 41).
- 22 · «¿en qué se me va más la plata?» se lee como serie que cambia.
- 21 · ingreso de una fuente que el libro tiene, servido como ausencia: «¿cuánto me entró de las ventas este mes?» → «No tienes anotado ningún ingreso de la venta».
- 20 · la devolución del roommate cuenta como ingreso (fallo 10).
- 16 · lo que me queda resta lo apartado al fondo propio (fallo 43).
- 15 · «avísame si…» se toma como aviso a programar.
- 8 · preguntas leídas como asiento («cuéntame qué gasté ayer»).
- 2 · el abono del compadre cuenta como ingreso (fallo 14).

## Otra pregunta (195) y mudos (1,071)
**Otra pregunta:** «¿cuánto pago de suscripciones?» → «En este mes gastaste C$0 (0 gastos)»; «cuánto gasté el otro mes?» → este mes; «send home» → la categoría Home; «mi mayor gasto del mes» → el de todo el historial.

**Mudos:** sobre todo las formas sin verbo y las inglesas: «mis gastos», «my spending», «mis ingresos», «my income», «mis deudas», «my savings», «gastos de hoy», «remittances this month», «suscripciones del mes», «ventas del mes», «¿alcanza para N?», «¿cuánto me ha entrado?». Con «hey», «quick» y «tell me» queda mudo cerca del 40%. «dime», «quiero saber», «¿me dices…?» y «una pregunta» se defienden: 65–83% bien. «avísame» da 113 bien de 162, pero 24 falsos.

## Pronóstico contra resultado
- **Preguntas:** falsos 187 (banda 350–800: quedó debajo); bien 3,151 (2,400–3,200: dentro); mudos 917 (500–1,000: dentro).
- **Órdenes:** falsos 791 (550–1,100: dentro); bien 1,893 (1,200–1,850: un poco arriba); pregunta de vuelta 308 (pronóstico 250).
- **Patrones:**
  - se cumplieron el 1, 3, 4, 5, 6, 7 y 10;
  - el 2 casi no ocurrió (8);
  - el 8 no ocurrió: «20 dólares en uber y 15 en café» salió bien las 28 veces;
  - el 9 no lo medí aparte.

## Huecos (abiertos; las filas que tocan se cuentan hueco)
- **H1** · efectivo en mano en «cuánto tengo»: 153.
- **H2** · «promedio» sin periodo: 0 (el motor sirvió el libro entero).
- **H3** · lo apartado en «gasté»: 0.
- **H4** · pendientes del mes en «lo que me queda» (P1, P6, P10): 0 (esas filas salieron bien).
- **H5** · persona de remesa solo en el concepto: no se tocó.
- **H6** · «vendí» sin periodo: no se tocó.
- **H7** · plataforma como «venta»: 2.
- **H8** · pregunta ambigua: 95 con lectura por defecto, 75 mudos, ninguna pregunta de vuelta.
- **H9** · «¿en qué gasto más?» con lo sin categoría por encima (P7): 10.
- **H10** · «transporte» con dos categorías del mismo nombre: 25 (el motor sirvió solo la fija).

## Cambios después del sello (declarados)
1. **Juez revisado** (`juez2.py`; el sellado queda en `juez2-sellado.py`): el «No:» al inicio del veredicto cuenta como no (el sellado contaba 74 respuestas de ¿me alcanza? como falsos); la marca de Q08 lee «debe» en singular; Q26 tiene marca propia de entrada de dinero.
2. **45 revisiones a mano** (`revision-manual.json`): 19 «mi mayor gasto del mes / biggest expense this month» a bien, porque fue un error de clave (piden el gasto suelto más grande, no la categoría); 19 a otra pregunta cuando sirve el del historial; 6 «No sé a quién te refieres» (lee «a ver» como nombre) a pregunta de vuelta; 1 lista de suscripciones completa a bien.
3. **Sonda después de correr** (`sonda-si.ts`): el «sí» tras la confirmación de la libreta.
4. **Defecto del generador, sin cambio:** 53 formas quedaron con un «si» de más («dime si hoy cuánto gasté»). Se corrieron tal cual.

## Lo que NO verifiqué
- La app viva: el corredor reproduce el turno de la caja en Node, en sesión fresca, sin nombre ni marco, en modo Completo y con todas las funciones encendidas.
- La mente ONNX del oído: no corre aquí.
- Que la libreta no escribe el libro: lo leí en el código y lo vi en la sonda, no en pantalla.
- El constructor no certifica su trabajo: claves y juez son míos; la casa vuelve a correr y adjudica.

## Para volver a correr
Copiar `src/` de la fuente 989659f junto a `tools/ts-hook.mjs`, aplicar `instrumento-cabezas.diff` a las cuatro `cabeza-*.ts` (no cambiaron desde 1.3.1057), poner esta carpeta como `libro/` y correr `node --import ./ts-hook.mjs --experimental-strip-types libro/correr2.ts <carpeta con cabeza-*/pesos.json de main>`; luego `python3 libro/juez2.py`.
