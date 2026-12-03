# ACTA DE SPEND — la Regla de los 50 sobre el chequeo de un gasto (2026-12-03)

Duodécima familia del programa. El registro la define así: «si un
gasto cabe en tu mes, antes de hacerlo»; su veredicto va en el
registro del usuario → queda hoy / queda con el gasto → aviso de
vencimientos de la semana. Su motor es el delegado heredado
(ask.ts, spendAnswer) tras la cascada de ask2, y a la salida del
clasificador su nombre es factibilidad — el banco la juzga por ese
nombre, que es el que la caja devuelve. La capacidad de ask2 es su
segunda boca: toma el condicional, la suma y la premisa.

## El libro (libro-spend.mjs)

KEY 2026-10 · TODAY 2026-10-22 · USD · tasa 36.6243.
Octubre: Salario +$1,500.00 (5), Renta −$450.00 (1, f-casa),
Súper −$250.00 (10), Gasolina −$120.00 (15), apartado a
Emergencia −$100.00 (10) e Internet −$49.99 (línea del mes,
nextDue 28 oct: contada en la queda y vence dentro de la semana
del chequeo). QUEDA = 150000 − 96999 = **$530.01**, confirmada
por la lectura (CONSTE de la sonda: queda 53001). El guardado:
$300.00 de emergencia (tres meses de apartado). La vara del
ritmo de hoy de la verificación: $530.01 entre los 10 días que
quedan = $53.00.

## El banco (banco-spend.json)

35 de construcción: responde 20 · vecinas 7 · abstenciones 8.
Corrida de cierre: **bien 35 · mal 0 · sin respuesta 0**.
Regresión acumulada de las doce familias: **420/420**.
El encargo 4, entero y frase por frase en su cerca: **sin
movimiento** — {1069, 217, 596}, idéntico al reposo de la
1.3.556; el contraste conserva su foto {162, 10, 20} por su
cerca (21/21 con ronda 2 y encargo 4).

## Las curas (todas en el discriminador)

1. **«Comprar» moría por la reparación.** El delegado lee el
   texto reparado (ola 67) y repairGateTypos vuelve «comprar»
   en «compra» (la clase de «llegar»→«llega»): la puerta del
   léxico solo oía el infinitivo y «¿Puedo comprar $100 en
   zapatos?» caía en silencio con el delegado contestando bien
   en directo. El patrón oye las dos formas.
2. **La forma técnica no clasificaba.** «¿Es viable un gasto de
   $100?» / «Is a $100 spend viable?» — ningún patrón la oía y
   el veredicto técnico del delegado existía sin puerta. Los
   patrones de viabilidad (adjetivo y sustantivo: viabilidad,
   viability) entran al léxico y «viable/feasible/factible»
   marcan el registro técnico, así el veredicto sale en su
   registro («Viable: el cierre proyectado queda en…»).
3. **La verificación robaba el chequeo con cosa nombrada.**
   «¿Tengo para gastar $100 en zapatos?» recibía la vara del
   ritmo de hoy (promedio) por el «para gastar» desnudo. La
   verificación es la vara de HOY: con la cosa nombrada y sin
   «hoy», cede — su espécimen («¿Tengo $20 para gastar hoy?»)
   queda intacto, cercado en el banco como vecina. Y el léxico
   aprende el «tengo para gastar/comprar» y el «do I have
   enough to spend» para que el delegado reciba la forma.
4. **El chequeo con horizonte futuro contestaba con otro mes.**
   «¿Puedo gastar $100 en zapatos el mes que viene?» recibía la
   queda de ESTE mes sin nombrar el cambio. parseQuestion ya no
   clasifica el spend con marca de mes futuro (mes que viene,
   próximo mes, mes siguiente, next month): la cascada sigue a
   su silencio honesto.
5. **Las formas coloquiales y del efectivo.** Entran al léxico:
   despilfarrar / blow / swing, «tengo el efectivo para…» /
   «do I have the cash for…», «within my means», «could I…?» y
   el «tengo para» de la cura 3.

## Medido y no bancado (formas sanas fuera del banco)

«¿Me alcanza para la gasolina de $50?», «¿Puedo gastar $100 de
mi cuenta?», «¿Puedo gastar $100 en zapatos mañana?»,
«¿Puedo con $100 para zapatos?» (ES) — contestan bien en los
dos idiomas y quedan fuera solo por el cupo de 35.

## Las deudas que esta pasada nombra

- **El monto múltiple en inglés (C14, D02)**: «Can I spend
  $100 or $200 on shoes?» — el delegado lee el primer monto y
  contesta por $100 solo; la puerta de la suma de la capacidad
  es de forma española. En español la suma camina ($150 → cierra
  en $380.01). Para la pasada de la capacidad en inglés.
- **El monto en palabras en inglés (C04)**: «a hundred» pide el
  monto que ya trae — la misma clase de deuda que el pod 3
  registró como w7.12. El español «cien» sí camina por la
  capacidad.
- **«Treat» social en inglés (C15)**: «Can I treat my brother
  to a $100 dinner?» cae en gustos por el sustantivo; el
  español («¿Puedo invitar a mi hermano…?») lo sirve la
  capacidad. Divergencia nombrada, sin cura en esta pasada.
- **«¿Qué pasa si gasto…?» (D06)**: la forma del hipotético con
  «qué pasa» calla en los dos idiomas — deuda de la pasada de
  hipotético.
- **La premisa protectora (D07)**: «…sin que me falte para la
  renta» — la capacidad lee el gasto como QUE SE REPITE; el
  veredicto final es el del chequeo, pero la lectura de la
  premisa queda nombrada para la pasada de factibilidad en
  inglés.
- **La pregunta abierta de la familia (SP-31)**: «¿Debo gastar
  $100 en zapatos?» / «Should I spend…?» calla hoy. La forma
  normativa pide un consejo y el chequeo no es un consejo —
  pero es la pregunta que una persona real hace. Queda para el
  fallo de Oscar, junto a la de HI-14: ¿recibe el chequeo con
  sus cifras, o se queda el silencio?

## El sello

Las 15 selladas de otra mano siguen pendientes para las doce
familias, por la orden de Oscar: ningún cierre es formal sin
ellas. Esta pasada cierra su construcción.
