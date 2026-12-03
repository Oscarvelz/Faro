# ACTA · Familia PUENTE (Regla de 50) · 2026-12-02

La tercera familia desnuda. El puente no contesta: LLEVA — cuando la
cifra que el Asesor acaba de dar ya vive en un área de la app, la
respuesta dice el número y lleva su puerta (acción con target de
askmap). El banco fijó la puerta esperada por entrada
(`esperada.puerta` en el formato, con «ninguna» para la cifra que
solo vive en la respuesta), y el corredor aprendió a juzgarla en
esta familia.

## El libro
`libro-puente.mjs`: KEY 2026-10, TODAY 2026-10-22, USD, tasa
36.6243. Cifras a mano: stock de ahorros $1,000.00 (foto de bóveda),
súper de octubre $340.00, remesas a Mamá $320.00 (dos envíos), Visa
$200.00 (mínimo $25.00, vence el 28), Internet $49.99 en ventana,
préstamo Banco $500.00, el flujo de septiembre es la remesa sola
($150.00).

## Primera foto: bien 15 · mal 19 · sin respuesta 1
El mapa de caídas:
1. **Las respuestas capitales salían SIN puerta** (9 entradas): el
   veredicto del stock a secas, la queda del delegado, el saldo de
   la tarjeta por su nombre, la conversión, el total por persona de
   remesas, la ventana de la agenda — las cifras más pedidas de cada
   área eran las únicas sin su puente, mientras sus ramas hermanas
   sí lo llevaban.
2. **La puerta de la agenda no oía dos de sus formas**: «what
   payments are coming» en inglés y «¿cuáles son mis cuotas?» a
   secas en español.
3. **El sinónimo hablado no llegaba a la historia**: la tabla de
   sinónimos vivía como cierre dentro de la lectura de
   proporciones; «supermarket» (y «supermercado») morían en el
   veredicto de nombre ausente contra su propia tabla.
4. **La guarda de clase tapaba su propia rama**: «¿cuánto me falta
   para un mes de gastos?» trae «gastos» y ninguna palabra de
   ahorro, así que `gastoClassOnly` la dejaba fuera del asiento de
   ahorros, donde vive la rama de la ola 41 que la sirve.
5. **El hipotético sobre la tarjeta no existía** (el daño w8.03 del
   pod 3): «si pago $100 más de la Visa, ¿cuánto debería?» caía a
   deudas, que servía el saldo de hoy ignorando el supuesto.
6. **El contrafactual no oía «tendría»**: su lista de anclas traía
   llevaría y quedaría, pero no tendría — «si no hubiera gastado en
   el súper, ¿cuánto tendría?» caía a historia.
7. **El colchón por su nombre no tenía rama**: «¿de cuánto es mi
   colchón?» recibía el veredicto del stock, que no contesta lo
   preguntado.
8. **El resto en futuro inglés no entraba**: «how much will I have
   left?» no estaba entre las formas del resto del hipotético.
9. **El plan de salida no oía «salir de deudas»**: la puerta de
   futuro traía «libre de deudas» pero no su gemela de la calle.
10. **La lista inglesa no tenía voz**: «what expenses did I make
    this week?» no casaba con ninguna alternativa de la puerta de
    la lista.

## Rejuicios (escritos en el banco)
- **PU-10** → puerta cobros.cuotas: la suma del mes trae esa puerta
  en su rama asentada; mi central.pagos era adivinado.
- **PU-12** → familia futuro, puerta ninguna: el plan es de
  futuroAnswer; en este libro no hay ritmo ni plan fijado, y su
  veredicto honesto («todavía no puedo proyectarlo») no lleva
  puerta porque no hay cifra que llevar.
- **PU-15** → puerta estudio.flujo: la lista de historia trae esa
  en el código asentado; historial.stream sirve otra forma.
- **PU-21** → la pregunta se reescribió a la forma de la vara de un
  mes de gastos (la rama asentada de la ola 41), que es lo que la
  entrada quería medir.
- **PU-24** → puerta central.queda: el hipotético que camina sobre
  la queda SÍ la lleva en el código asentado — la puerta apunta a
  la cifra base, que vive en Central; el silencio del registro
  cubre la cifra que solo vive en la respuesta, no la base real.
- **PU-27** → la pregunta se reescribió al simulador de la casa (el
  ensayo del pago contra las deudas, con su puerta del plan); mi
  forma original era la proyección del ahorro, asentada en otra
  familia con su propia puerta.

## Las curas (todas en ask2.ts)
- Puertas nuevas en su sitio: el veredicto del stock de ahorros y
  su rama de flujo (ahorros.stock), la queda del delegado en el
  adaptador del paso 13 (central.queda), el saldo de la tarjeta
  por su nombre (cobros.tarjetas), la conversión (cambio.mesa),
  los tres retornos de la suma por persona de remesas
  (remesas.personas), los dos retornos de la ventana de agenda
  (central.pagos).
- La rama del colchón por su nombre: la cifra de cushionOf con su
  piso declarado al lado, o la declaración de que no hay piso.
- La puerta de agenda oye «payments are coming» y «cuáles son mis
  cuotas»; la puerta de futuro oye «salir de deudas» y sus gemelas.
- El puente de sinónimos subió a ayudante único de módulo
  (`spokenSynonymFilter`); la historia lo consulta antes de
  declarar un nombre ausente, y la lectura de proporciones delega
  en él.
- La forma de un mes de gastos entra al asiento de ahorros por su
  nombre, por encima de la guarda de clase (monthOfExpensesSeat).
- El hipotético ganó su rama de la tarjeta nombrada: camina el
  pago supuesto contra el saldo y lo dice como supuesto, sin
  puerta; y su resto inglés oye «will I have left».
- El contrafactual oye «tendría» entre sus anclas.
- La puerta de la lista oye la voz inglesa de la lista.

## El episodio de regresión (adjudicado antes de publicar)
La primera suite completa con las curas leyó dos caídas:
1. **La foto del encargo 4 se movió** (bien 1.021 → 1.026, mal
   245 → 246, sin 616 → 610): la vecina historia ganó 5 bien desde
   el silencio y meta ganó 1 mal desde el silencio. Los motores se
   nombraron uno por uno con la sonda de pares: el mal de meta era
   «¿Cuánto necesito todavía para completar un mes de gastos de
   RESPALDO?» — la forma de un mes de gastos calificada como
   respaldo es de la frontera meta/respaldo (rótulo de la otra
   mano), no de la vara de ahorros. Cura en el discriminador: el
   asiento y la rama llevan el veto de respaldo/backup. Los 5 bien
   de historia venían de la voz inglesa ancha de la lista (abajo).
2. **La cerca de la ola 12 en banco.test.ts cayó** (segunda
   corrida de la suite: 4.814 de 4.815, esa sola): «¿Cuánto gasto
   en comida?» en el libro de la ola 12 — donde Alimentos existe en
   la estructura pero no lleva ni una línea en ningún mes — dejó
   de dar el veredicto que nombra la palabra forastera y dio un
   «$0.00 (0 gastos)» medido sobre el filtro vacío: un disfraz,
   contra la doctrina de esa cerca («lo que no existe se nombra,
   no se disfraza»). Cura en el discriminador, dentro del puente
   mismo: el puente solo nombra a un ciudadano que el libro HA
   USADO — la categoría casada debe llevar al menos una línea en
   algún mes; si no, la palabra sigue forastera y manda el
   veredicto que la nombra. En el libro de puente Alimentos sí
   trabaja ($340.00) y la entrada sigue verde; en el de la ola 12
   el veredicto honesto volvió exacto.
3. **ultima-compra cayó**: mi alternativa `what did i (buy|…)` de
   la puerta de la lista cazaba «What did I buy last?», que es de
   recencia por doctrina asentada. La voz de la lista quedó
   estrecha a sus formas con nombre de movimiento (what
   expenses/charges/payments/movements/purchases did I…) — la
   forma del banco («what expenses did I make this week?») sigue
   entrando, y la foto del encargo 4 volvió exacta a su
   adjudicación (1.021 · 245 · 616) sin tocar la cerca.

## Foto final
**BANCO puente: bien 35 · mal 0 · sin respuesta 0.**
Regresión acumulada del programa: gustos 35/35, agenda 35/35,
puente 35/35 — 105 de 105.
Suite completa y typecheck: ver el asiento de la ola que la
publica (1.3.548).

El cierre formal de la familia espera las 15 selladas de la otra
mano, como las de gustos y agenda.
