# ACTA · FACTIBILIDAD — Regla de 50, pase de construcción (2026-12-03)

Séptima familia del programa. Banco: `banco-factibilidad.json`, 35 de
construcción — **bien 35 · mal 0 · sin respuesta 0**. Regresión acumulada
de las siete familias: **245 de 245**. La foto del encargo 4 sobre el
mismo material ajeno: **bien 1.038 · mal 236 · sin 608** (en reposo de
la 551: 1.032 · 240 · 610), con la cerca enmendada y su razón escrita.

## La familia y su libro

El registro la define como la prueba temporal: la queda de hoy camina
los eventos con fecha en orden hasta el fin del mes; si cabe, el cierre
y el punto más bajo con su día; si no, el conflicto nombrado (qué
obligación, qué día, por cuánto), distinguiendo el problema del día
del problema del mes. Tiene dos bocas en ask2.ts: `capacidadAnswer`
(la prueba de un gasto, «¿me alcanza para X?») y `factibilidadAnswer`
(la prueba del mes, el pago en un día, el punto bajo de 13 semanas).

Libro propio: `libro-factibilidad.mjs` (octubre de 2026, hoy el 22).
Cifras de mano: queda de octubre **$630.01**; el camino baja a
**-$69.99 el 30** con la cuota del carro ($700.00, línea de septiembre
con cadencia) y cierra en **$230.01** el 31, cuando entra lo de Carlos
($300.00). El problema es el día, no el mes — el libro se construyó
para que esa distinción fuera la respuesta. Punto bajo de 13 semanas:
semana 10 (24–30 de diciembre), cierre **-$1,269.97**, empuja la cuota.
Corrección a mi propia foto de mano: el ritmo semanal es **$276.82**,
no $276.81 — mi cuenta redondeó el ritmo diario a mitad de camino; el
motor no redondea y su cifra manda.

## Lo que cayó y su cura

La primera foto de las sondas dejó estas caídas, todas curadas en el
discriminador de la familia o de su vecina:

- **La declaración primero no se oía** (las dos heredadas del pase de
  la compuesta y sus gemelas): «Soltar $N para X en dos pagos, ¿me
  alcanza sin tocar Y?» caía al total porque la voz «alcanza para»
  nunca se forma (el «para» es del gasto). Nació `declFirst`: monto +
  premisa de protección + «me alcanza» a secas, sin la voz compuesta.
- **La cesión a la deuda robaba la premisa**: «pagar las herramientas
  a crédito» cedía al simulador porque «a crédito» + «pagar»
  parecían deuda; «a crédito» ahí es premisa de compra. La cesión
  ahora lee las palabras de deuda sobre el texto SIN las premisas
  (`foldedSinPremisa`); «pagar la tarjeta de crédito» sigue cediendo.
- **El «¿qué tanto alcanza?» no existía como voz**: nació
  `cuantoAlcanza`, que declara el camino (queda, programado, punto
  bajo) en vez de pedir un monto que la pregunta no trae. Su gemela
  inglesa nació ancha y el banco del encargo 4 la cazó robando dos
  silencios de ahorros («how much is there for my daughter's
  graduation party?», «oven money: how much is there?»); se estrechó
  a su marco (pagar, a crédito, en cuotas, premisa de protección) y
  ahorros volvió exacta a su foto.
- **La cosa nombrada sin monto caía al delegado**, que la sellaba
  gustos con un veredicto vacío: `cosaNombrada` la trae a la pregunta
  de vuelta de esta puerta, con la queda a la vista.
- **El mes que viene lo caminaba octubre**: veto `nextMonth` (con
  «otro mes» añadido tras su sonda) sobre el mes, el pago en día y la
  necesidad. Y el veredicto de negativo calla ante el tramo del año.
- **El «mañana» inglés no se oía** en el pago en día; entró con su
  «day after tomorrow».
- **El aviso del conflicto mentía en el día mismo**: «antes de ese
  día» para un conflicto que cae EL día preguntado; ahora el aviso
  solo nace si el conflicto es anterior.
- **El mes con gasto traído ignoraba su premisa dentro de la
  respuesta**: «¿me alcanza el mes si gasto $100 más en súper?»
  nombraba el conflicto de la cuota sin contar los $100. `mesSiGasto`
  (los dos idiomas) lo trae a la puerta de la capacidad, que lo
  camina: cierra en $130.01 y el camino no.
- **Lo guardado por Carlos era de ahorros**: la cuenta de otra
  persona es FALTA por el fallo asentado de la línea de pares;
  `faltaAnswer` aprendió el marco posesivo con nombre del libro
  (`bookPerson`).
- **«What's the most I can spend today?»** no lo oía el promedio;
  entró su forma.

## Deudas nombradas (no curadas aquí)

- **Calendario, puente de nombres entre idiomas**: «What day does the
  car payment fall on?» queda en silencio — la cuota se llama «Cuota
  del carro» y el cruce de nombres entre idiomas es un diseño, no un
  ensanche. Pase de calendario.
- **Respaldo, el «dejo de ganar» español**: «¿cuántos meses aguanto
  con lo ahorrado si dejo de ganar?» lo roba el contrafactual. Pase
  de respaldo.
- **Meta, el hueco inglés de la llegada** y **ahorros/falta, el
  rendimiento inglés con proyección**: ya nombradas en el acta de
  proyección; siguen abiertas para sus pases.

## Espacio Lógico — hallazgos sin cura (quedan escritos)

- **El día imposible**: «¿Puedo pagar $200 el día 45?» — las dos
  bocas de la familia lo vetan, pero el delegado contesta el gasto
  desnudo e ignora el día. La casa del delegado no es de este pase.
- **El mes nombrado en una fecha**: «el 30 de febrero» se lee como
  el 30 del mes en curso; un lector de fechas con nombre de mes es
  un riesgo mayor que la esquina.
- **El delegado lee el día como monto**: «¿Me alcanza para ir a la
  playa el día 30?» contesta en español que sobran $600.01 — leyó
  «30» como $30 de gasto.
- **La forma sí/no del «se me acaba»**: «¿Me quedo en cero antes de
  fin de mes?» la oye síntesis como su cierre al ritmo; la familia
  solo contesta la forma «¿cuándo?».

## La cuota de abstención

8 de 35: el mes que viene (dos formas), el año en negativo, la
necesidad del año, la quincena (dos formas), el punto más alto y el
«¿alcanza la plata?» sin objeto ni monto. Cada una con su razón:
nadie camina ese tramo.
