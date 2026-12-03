# ACTA · AGENDA — Regla de 50, programa de cobertura (2026-12-02)

Familia: agenda — «qué cuotas vienen y en qué fechas». Banco de
construcción: `banco-agenda.json` (35: 21 responde · 6 vecinas · 8
abstenciones, la cuota exacta). Libro propio: `libro-agenda.mjs`
(la ventana contada a mano: Luz vencida el 15 · $38.50; préstamo
del Banco el 20, sin monto en el modelo; Internet el 24 · $49.99;
Visa el 28 · $25.00 el mínimo; Carlos me debe el 30 · $100.00;
Streaming el 3 de noviembre · $15.00).

## La primera foto: bien 21 · mal 7 · sin respuesta 7 · de 35

El mapa de caídas:

1. **La puerta no oía los horizontes que el motor sí entiende.**
   «Próximos 14 días», «next 7 days», «in two weeks», «qué viene en
   los próximos 3 días» morían en silencio: la puerta no traía
   ninguna de esas formas, aunque agendaAnswer las lee todas.
2. **El reparador singulariza y la puerta no lo sabía.** «Pagos»
   sale del reparador como «pago», y las alternativas en plural de
   la puerta («pagos vienen», «próximos pagos») morían antes de
   leerse: «¿cuáles son mis próximos pagos?» y «¿qué pagos vienen?»
   en silencio.
3. **La instancia pendiente se leía como pago.** La Luz vencida
   (su línea se anuncia a sí misma en la ventana) era para
   recencia «el último pago»: AG-22 nombraba $38.50 del 15 de
   octubre donde el último pago verdadero era $36.50 del 15 de
   septiembre.
4. **Recencia servía el pasado ante el futuro.** «Mi próximo
   pago» y «my next payments» se contestaban con el último pago:
   la rama ancha de recencia lee «pago» sin mirar el tiempo.
5. **Sin guardas de honestidad.** «¿Vence algo en marzo?» y «at
   what time is it due?» se contestaban con la ventana de 31 días:
   el mes nombrado y la hora no tenían declaración.
6. **La cuota nombrada por su clase no se hallaba.** «When is the
   bank loan due?» en silencio: el nombre del prestamista quedó
   «Banco» y el emparejamiento por nombre no llega a «bank».

## Construcción

- **La puerta de la agenda** se escribió contra el texto reparado
  (`pagos?`, `cuotas? vienen`) y ganó los puentes de horizonte:
  la palabra de vencimiento manda y el horizonte la acompaña a 30
  caracteres, en los dos idiomas.
- **Recencia cede «próximo pago» sin instrumento.** La voz de
  cobro («me van a pagar», «cuando cobro», «get paid», «next
  payday») sigue siendo suya, y el instrumento nombrado sigue
  entrando por la cura del POD 3; el posesivo a secas es el pago
  que se debe, y su fecha vive en la ventana.
- **La instancia pendiente no es un pago.** recenciaAnswer
  excluye de su río las líneas que duesWindow anuncia vivas
  (kind cuota): la ventana es el discriminador. La paga no se
  anuncia en esa ventana y su rama no se tocó. LA PRIMERA FORMA
  era ancha y la regresión la acusó dos veces (el barrido de la
  ola 28 y el espécimen de la ola 2 del banco): la línea
  recurrente de un libro real trae su último pago escrito
  (bookedOn 28 de septiembre) y su próximo vencimiento
  (nextDue 28 de octubre) sobre la MISMA línea — excluirla
  entera dejaba a recencia sin su evidencia. El discriminador
  fino: solo se aparta la línea cuyo bookedOn ES la fecha que
  anuncia, sin pago alguno detrás. Medido: banco + ola 28 en
  615 de 615 y los dos bancos del programa en 35 de 35.
- **La marca de futuro cede.** Con marca de futuro y sin marca de
  pasado, recencia devuelve null y la agenda contesta.
- **Las guardas de la agenda.** La hora se declara falta (el
  libro guarda fechas); el mes nombrado manda: el mes en curso
  acota la ventana a su fin, otro mes lo declara falta — las
  cuotas no ruedan su nextDue y proyectar sería inventar.
- **Calendario halla la cuota por su clase.** Si el nombre no
  casa, el instrumento nombra su clase (préstamo → kind loan,
  tarjeta → kind card) y la primera de su clase en la ventana es
  la fecha pedida.
- **La vencida se dice vencida.** El veredicto de la agenda,
  cuando la primera de la ventana ya pasó, la nombra vencida con
  su fecha pasada — la forma de la familia lo mandaba desde el
  registro y el motor servía la fecha pasada como «lo que viene».

## Re-fallos escritos

- **AG-33** («¿cuándo me pagan el salario?») esperaba abstención;
  la próxima paga es de recencia por doctrina asentada (la ola 60
  la construyó ahí porque no tenía familia). Queda vecina de
  recencia, con su respuesta honesta de no poder fecharla.
- **AG-19** («¿cuándo vence el préstamo del banco?») esperaba
  agenda; la fecha de la cuota nombrada es de calendario por
  doctrina asentada (su cura C7 nació para «¿cuándo vence mi
  Internet?»). Queda vecina de calendario.

## Foto final de construcción

**bien 35 · mal 0 · sin respuesta 0 · de 35**, y la regresión
acumulada del programa con gustos: 70 de 70. La suite completa
con las dos pasadas (gustos y agenda) lee **4.815 de 4.815, cero
caídas**, con el typecheck en sus 3 errores de siempre. Las dos
familias viajan publicadas en la 1.3.547. El cierre de la familia
espera las 15 selladas de la otra mano.
