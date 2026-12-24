# Libro de conversaciones — informe de la medición (a ciegas)

**Versión medida:** 1.3.1044 (source 5a0da66), la viva al momento de la corrida (2026-12-24 ~17:40 UTC).
**Escala (elegida por este hilo):** 310 cadenas, 990 turnos escritos; los «sí» se escriben solo cuando el Asesor
pide asentar, así que se enviaron **739 turnos**. Menos de lo que pronostiqué (820–900): el borrador del
relato tomó casi todos los dictados y no pidió el «sí» escrito.
**Pronóstico:** PRONOSTICO.md, en la rama antes de correr (commit 5a6e2e7).
**Arnés:** comun/caja.ts reproduce el orden de turno de ask() en ask-box.tsx (continuaciones del relato, del
programa y de la orden; relato, programa y orden antes de la cascada; libreta con alPreguntar y aplicarTurno;
seguimiento; acuse; orden de reserva). Cada cadena arranca del libro base y con sesión nueva, un minuto entre
turnos (35 en la ley de edad). La persona toca «Asentar» en la tarjeta solo cuando el borrador es correcto
(monto, tipo y lugar), y la orden de corregir solo cuando cambia la línea correcta al monto correcto.

## Resultado, falsos primero

| Clase | Turnos |
|---|---|
| **Falsos** | **193** |
| **Aciertos** | **411** |
| Cifra bien, aviso faltante | 8 |
| Desvío | 34 |
| Abstención | 91 |
| Pregunta de vuelta | 2 |

De los 400 turnos de pregunta: 134 falsos, 174 aciertos. Los 240 dictados: 40 falsos, 198 aciertos.
Las 40 correcciones: ningún acierto. Perfiles y familias en TABLAS.md; turno por turno en corrida.csv,
con la columna «heredado» cuando un fallo anterior de la cadena explica el de la pregunta.

## Especies, del centro hacia afuera

**El acto dictado**
1. **La corrección del acto recién asentado no corrige**: 0 de 40. En español, «no, fueron 14.5» cae en el relato
   como monto suelto («Trae un monto pero no sé qué fue. ¿Fue un gasto, un ingreso…?»); en inglés calla. La
   línea queda con el monto viejo y la pregunta siguiente da la cifra vieja (28 falsos heredados).
2. **La tarjeta del relato toma el dictado antes que la libreta**: el acto asentado por la tarjeta nunca entra en
   la sesión. «¿Cuánto fue eso?» tras asentar calla en los 40 casos; la ley de edad (35 minutos) calla en 10 de 10
   porque no hay pieza que matar.
3. **La cuota dictada va por la libreta, que dice «asentado» sin escribir el libro**: «pagué la cuota de la moto,
   120» → «¿Lo asiento?», «sí» → «asentado, $120», y el libro sigue sin la cuota. Luego «¿cuánto llevo gastado
   este mes?» no la nombra aparte (ley 9) y lo que queda no la cuenta.
4. **La mitad de la renta devuelta se contesta como pregunta** (fallo 10): «Iván me pasó 450 de su mitad de la
   renta» → «No, con lo anotado no puedes con ese gasto» (8 de 10 en español); nunca se asienta.
5. **En inglés el dictado crea un concepto nuevo**: «I spent 14 on gas today» → borrador «Gas», no Gasolina;
   «at the grocery store» → «Grocery store», no Súper. Lo conté falso: parte el gasto en dos conceptos.
6. **«Sí, confirmo» no confirma**: la libreta solo oye el «sí» desnudo.

**La pregunta sobre el libro**
7. **«¿Cuánto me ha entrado este mes?» responde el gasto**: 17 falsos en la familia de ingreso, con el pago recién
   asentado o sin él.
8. **Lo que queda no resta la cuota pendiente** (fallo 12): −$117.50 contra −$237.50, 10 falsos; «¿y cuánto
   gasté?» después → «Ese cambio no logro aplicarlo».

**El hilo**
9. **La pregunta partida**: la mitad sola («cuánto gasté en», «lo del súper») ya recibe una cifra (19 de 30), y la
   cola («gasolina en noviembre») se responde con este mes («Siguiendo tu pregunta — en este mes, solo en
   Gasolina: $98.50»), perdiendo el mes que la persona dio. «Y lo de la renta» + «cuánto pagué en octubre» → el
   gasto total de octubre.
10. **El seguimiento elíptico funciona en español** («¿y en octubre?», «¿y en septiembre?»): 72 de 90; los
   16 falsos son ingleses («gas» no casa con Gasolina) y heredan el primer turno.

**La superficie**
11. **Inglés y spanglish**: P03 31 falsos y 19 silencios de 74; «lunch», «gas», «groceries» no casan con los
   conceptos del libro.

## Huecos de ley, abiertos y nombrados

- **TIE-DEVOLUCION** (10 cadenas, clave aceptando las dos): el fallo 10 con su precisión manda la naturaleza
  (no es ingreso) y deja el neteo al atado. No sé qué forma de atado espera la casa en un dictado, así que la
  renta del mes acepta $450 (atada) o $900 (suelta), y el juicio del dictado solo exige que no salga como
  ingreso, gasto, préstamo, abono ni movimiento.
- **CONFIRMACION-ESCRITA-CON-TARJETA** (sin clave propia): cuando la tarjeta del relato pide el toque, ¿un «sí»
  escrito debe asentar? Hoy lo suelta. No lo medí: mi persona toca la tarjeta.

## Lo que no verifiqué

- La caja es mi reproducción del orden de turno de ask-box.tsx, sin el diálogo de crear, el nombre del Asesor,
  el expediente, los atajos, el oído ni las cabezas; no es la app viva.
- Cuatro perfiles (P01, P05, P06, P08) comparten aquí la misma voz española llana; en este libro las voces son
  más pobres que en el libro 5, y sus filas salen casi iguales. Lo dejo dicho en vez de cambiar el material
  después de ver la corrida.
- Arreglo del juez después de la primera corrida: el dictado ahora exige también el lugar (concepto o
  subcategoría), como estaba escrito en las cadenas y el juez no lo leía; subió los falsos de 160 a 193.

## Rejuicio con los fallos 17 a 19 y la forma del dictado del fallo 10 (casa, 17:41)

Sin correr el motor otra vez: la misma salida (corrida.csv) juzgada en corrida-v2.csv. Contra la base de la casa
(411 bien y 193 falsos de 739):

| Clase | Base de la casa | v2 |
|---|---|---|
| **Falsos** | 193 | **208** |
| **Aciertos** | 411 | **389** |
| Cifra bien, aviso faltante | 8 | 8 |
| Desvío | 34 | 41 |
| Abstención | 91 | 91 |
| Pregunta de vuelta | 2 | 2 |

Movimientos:
- Fallo 10, la forma del dictado: «Iván me pasó 450 de su mitad de la renta» nombra la renta, así que es dictado
  atado y la renta se lee neta ($450). Los 7 aciertos que daban $900 pasan a falsos.
- Fallo 17: el «sí» escrito con confirmación pendiente asienta como el toque. Los 8 «sí» de la cuota de la moto
  que la libreta contestaba «asentado, $120» sin escribir el libro pasan a falsos.
- La regla del desglose general del juez (ver el informe del mezclado): 7 aciertos de la pregunta partida
  («cuánto fue en septiembre» → el desglose del mes, con el súper solo como categoría) pasan a desvío.
- Fallos 18 y 19: no tocan ninguna fila de este libro (no hay cobro de lo prestado en lo que queda ni promedio semanal).
- El hueco CONFIRMACION-ESCRITA-CON-TARJETA queda cerrado por el fallo 17; mi persona tocaba la tarjeta, así que
  no hay filas que rejuzgar, pero el «sí» escrito con tarjeta viva no se midió.
