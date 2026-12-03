# ACTA · AHORROS (Regla de 50, 2026-12-03)

La novena familia del programa. Banco: `banco-ahorros.json`, 35 de
construcción — **bien 35 · mal 0 · sin respuesta 0**. Composición:
responde 20 · vecinas 7 · abstenciones 8 (la cuota de abstención,
[Corrección asentada en la pasada de meta, 2026-12-03: la primera
versión de esta línea decía «responde 19 · abstenciones 9» — se
escribió antes de que AH-33 se re-bancara; la composición del
banco asentado es 20 · 7 · 8.]
entera y con una de más). Libro propio: `libro-ahorros.mjs` (tres
meses, cada término de la forma de respuesta calculado a mano:
stock $570.00 — emergencia $300, retiro $150, meta $120 —; colchón
$420.00 contra la meta de $2,460.00 (esencial $820 × 3 meses);
ritmo medido $190.00 al mes; la Visa deja $600.00 al 24%, $12.00
de interés al mes; Carlos es persona del libro para que la boca
de falta sobre cuentas ajenas tenga su contraste).

Regresión acumulada del programa: **315 de 315** (nueve familias).
Suite completa: **4.815 de 4.815**. Typecheck: las 3 faltas de
siempre, ni una más.

## El radio de daño, adjudicado frase por frase

- El banco de pares de contraste quedó **idéntico al motor en
  reposo** (diff frase por frase contra el clon de la 1.3.553,
  asiento 58c1832): ni una frase se movió. No fue así a la
  primera — ver la cura G y su primera versión, abajo.
- La foto del encargo 4 se movió: bien 1.038 · mal 236 → 234 ·
  sin 608 → 610, y solo en la vecina proyección (bien 107
  intactos, mal 29 → 27, sin 42 → 44). Las dos frases, ambas en
  inglés y ambas de mal a sin, son de la cura F: «Saved by
  February: how much?» (febrero no tiene mes en el libro del
  arnés) y «How much does the $20 every Friday set aside yield
  by November?» (noviembre se lee como el último vivido, que
  tampoco tiene mes; su fondo es el rendimiento con proyección,
  la deuda (d) que el acta de proyección dejó nombrada). En
  reposo recibían el stock como si las contestara; ahora
  callan. La cerca se enmendó con la historia escrita en su
  cabecera («LA ENMIENDA DE AHORROS»). Meta {433, 71, 242} y
  falta {139, 15, 41} intactas; la vecina de ahorros conservada
  exacta {144, 13, 37}.

## Las curas (todas en ask2.ts, en el discriminador)

1. **El rendimiento oye su pregunta entera** (rendimientoAnswer):
   la puerta se reordenó en dos voces — la del rendimiento
   («how much interest», «interest would/will I/my savings»,
   «interest on/from my savings») y la de la tasa pedida sobre
   el guardado («what rate», «interest rate on/for» + palabra
   de ahorro, con la excepción de la «tasa de ahorro», que es
   de la familia tasa y cuyo asiento corre antes). Antes:
   «¿A qué tasa están mis ahorros?» y «How much interest would
   my savings earn in a year?» caían al stock. El asiento de
   ahorros ganó la alternativa de puerta que deja entrar la
   forma de tasa sobre el guardado. AH-27 y AH-34 quedan en
   falta, que nombra el dato ausente.
2. **El «debería» de otra persona es falta** (faltaAnswer): el
   marco de tercera persona ganó «cuanto deberia / how much
   should» — la conjunción de persona sigue mandando, así que
   «¿cuánto debería ahorrar?» (sin persona) sigue en ahorros
   con su vara, y «¿cuánto debería ahorrar mi hermano?» declara
   el dato que el libro no guarda. AH-28 y AH-31.
3. **«¿Cómo va mi colchón?» es el colchón** (rama del colchón
   por su nombre): la voz ganó «como va / how's / how is».
   Antes servía el total guardado ($570), que no es el colchón
   ($420). AH-05.
4. **Sacar partido por el monto** (OLA 41): «take $200 out of
   my savings» no entraba a la caminata porque la regex pedía
   la frase entera; ganó la forma «take … out», la misma que
   la OLA 63 ya oía. AH-10 y AH-11 caminan ahora en inglés
   como en español.
5. **Meter conjugado** (OLA 63): la lista de verbos de meter
   tenía las formas de diccionario y no las conjugadas —
   «si agrego $50 a mi meta» no caminaba. Ganó agrego, sumo,
   pongo, muevo (y agregar, sumar). AH-13.
6. **El flujo con su mes nombrado** (rama NUEVA en
   ahorrosAnswer, antes del ritmo): verbo de flujo en
   pretérito (aparté, guardé, ahorré, metí, puse, set aside,
   saved, did I save) + un mes con nombre = el flujo de ESE
   mes, con el total al lado. Antes «¿cuánto aparté en
   septiembre?» recibía el stock de hoy, que no contesta una
   pregunta de período. Dos cercas de honestidad: el mes se
   resuelve a su última vez vivida, y si ese mes no tiene
   cubeta en el libro la familia calla — el stock no disfraza
   un mes de fuera (esa cerca es la que movió las dos frases
   del encargo 4, de mal a sin). Las formas de hábito y de
   stock («ahorro», «guardo», «save» a secas) quedaron fuera
   de la lista a propósito: son del stock y del ritmo.
7. **La cuenta con nombre de fuera calla; la cuenta genérica
   es el guardado** (bloque de cuenta nombrada): si el libro
   no trae ninguna cuenta ni saldo, ninguna serie se nombra en
   la frase, ninguna clase se pide y la frase nombra una
   institución con nombre propio (dos palabras con mayúscula
   tras la primera de la frase), la respuesta es silencio —
   «¿cuánto tengo en mi cuenta de Wells Fargo?» servía el
   total como si viviera en ese banco. LA PRIMERA VERSIÓN de
   esta cura callaba toda pregunta con la palabra «cuenta», y
   la cerca de contraste la midió: cinco bien canónicos caídos
   («¿Cuánto tengo en la cuenta de ahorros?», «the savings
   account for groceries», «the account the internet
   charges»…) — el dinero en reposo con su cuenta nombrada ES
   esta familia, como falló Oscar el 2026-11-30. La frontera
   es el nombre propio, no la palabra «cuenta». AH-29 calla;
   AH-33 sirve el stock.
8. **El apartado y su pieza dicen la misma cifra** (veredicto
   del stock): la cabeza del apartado era guardado + saldo
   ($150) mientras una pieza del mismo veredicto sumaba el
   total ($570) — el veredicto se contradecía en su propia
   cara. La cabeza es ahora el total fuera de cuentas, con su
   rótulo («Apartado (fuera de cuentas)»), y la pieza canta la
   misma cifra. AH-16.
9. **El juicio de suficiencia sin propósito es de esta
   familia**: la puerta del asiento ganó «enough» (su gemelo
   «suficiente» ya estaba) y el juicio OLA 41 ganó las formas
   de stock («tengo suficiente ahorrado», «do I have enough
   saved?») — se mide contra la vara del colchón, como «¿estoy
   ahorrando bien?». Y su frontera, en el mismo pase: lo
   ahorrado que «alcanza para» una cosa nombrada trae su
   blanco puesto y es de la meta — la frase de contraste
   «Is what I've saved enough for the laptop I want?» entró
   por la voz nueva y el stock la servía; con propósito
   nombrado (for/para + la cosa) la familia calla y la frase
   vuelve a su silencio de reposo.
10. **«Se fue a ahorros este mes» es flujo**: el veredicto de
    flujo del mes en la rama del stock oye ahora «fue a
    ahorros / went into / into savings» — antes servía el
    total a una pregunta del mes.

## Lo que el Espacio Lógico dejó sin cura (nombrado, no escondido)

- **X02**: «¿Cuánto tengo en el banco?» sirve el stock en
  español (el inglés calla). «El banco» a secas no es nombre
  propio ni cuenta del libro: la lectura del guardado es la
  cercana, pero la presuposición queda a la vista. Se deja.
- **X03**: «¿Puedo sacar $200 de mi cuenta?» calla en los dos
  idiomas — el retiro pide su blanco y «mi cuenta» no nombra
  bolsillo ni clase. Honesto; se deja.
- **X10**: «¿Cuánto aparté para mi hija en septiembre?» sirve
  el flujo del mes ($190) y el propósito («para mi hija») cae
  en silencio — la misma clase de deuda que historia dejó con
  los calificadores de lugar: el motor no reparte el flujo por
  propósito. Se deja nombrada.
- **X19**: «¿Cuánto ahorro a la semana?» sirve el stock: el
  ritmo de la familia es mensual y anual por diseño; derivar
  la semana del promedio mensual es una decisión de modelo,
  no una ensanchada de puerta. Se deja.
- **X22**: «¿Cuánto puedo sacar sin quedarme sin colchón?»
  nombra el colchón ($420) sin caminar el retiro: la cifra
  que acota el retiro está, la caminata no. Respuesta
  parcial honesta; se deja.
- **X14/X20 y las gemelas divergentes**: «¿Cuánto tengo
  ahorrado para diciembre?» sirve el stock en español y calla
  en inglés (el guardia de futuro inglés); A24 (el ritmo) abre
  con el promedio en español y con el mes en inglés. Gemelas
  que no dicen lo mismo en los dos idiomas: quedan para la
  pasada que unifique las bocas, no se bancó ninguna.
- **V08**: «¿En qué mes aparté más?» — el extremo del flujo de
  ahorro no lo oye nadie (extremos no conoce el flujo; la
  familia sirve el mes en curso sin comparar). Queda como
  hallazgo para la pasada de extremos.
- **V01**: el veredicto de respaldo dice «te dura unos 0
  meses» para 570/820 = 0.69 — el redondeo es de respaldo y
  su pasada lo cobra; aquí se bancó como vecina con las
  cifras del stock y del gasto.
- **V05**: la falta para la meta en inglés («How much do I
  still need to reach $1,000?») sigue en silencio — el hueco
  inglés de la llegada es deuda de la pasada de meta, ya
  nombrada en el acta de proyección.

## Deudas que esta pasada cobra de actas anteriores

- La deuda (d) del acta de proyección (el rendimiento con
  proyección en inglés caía al veredicto de flujo de ahorros)
  queda cobrada por la cura 1: la forma sirve falta, que
  nombra el dato, en los dos idiomas.

## Lo que sigue

La familia que sigue en el mapa es **respaldo** (hereda el
«0 meses» de V01 y la forma española «¿cuántos meses aguanto
con lo ahorrado si dejo de ganar?», que contrafactual roba,
del acta de factibilidad), y después **meta** (hereda el hueco
inglés de la llegada y la sustancia de PR-08/PR-09: su
veredicto de falta debe aprender a caminar un aporte traído
hasta una fecha). El cierre sellado de esta familia — las 15
de otra mano — sigue esperando la mano, como todas.
