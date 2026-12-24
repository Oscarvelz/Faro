# Libro 5 — informe de la medición (a ciegas)

**Versión medida:** 1.3.1044 (rama source, 5a0da66), la viva al momento de la corrida (2026-12-24 ~17:30 UTC).
**Escala (elegida por este hilo):** 10 perfiles × 100 preguntas = 1.000 turnos, un turno por pregunta, sin sesión.
**Pronóstico:** registrado en PRONOSTICO.md y en la rama (commit 41e8f42) antes de la corrida.

## Resultado, falsos primero

De 1.000 preguntas, 44 tienen clave abierta (hueco de ley) y no se puntúan. Sobre las 956 con clave:

| Clase | Filas |
|---|---|
| **Falsos** (cifra equivocada, ausencia falsa, etiqueta o conteo equivocados, cifra donde la ley manda preguntar) | **426** |
| **Aciertos** | **187** |
| Cifra bien con el aviso de ley faltante (ley 3, 8, 9, fallos 11 y 12) | 45 |
| Desvío (responde otra cosa, sin cifra) | 43 |
| Abstención (calla o dice que no sabe) | 199 |
| Otra pregunta (convención 1: responde «este mes» a una pregunta sin periodo) | 56 |

El pronóstico falló por arriba: esperaba 150–260 falsos y salieron 426; esperaba 220–380 aciertos y salieron 187.
Lo que más empujó el exceso fue una sola especie (las ventas sin periodo, 101 filas) que no anticipé.

Por perfil (falsos / aciertos de 100): P01 dueña 48/24, P02 apurada 49/22, P03 inglés 27/8 (55 abstenciones),
P04 spanglish 28/16, P05 contadora 51/18, P06 mamá 48/22, P07 deslices 46/22, P08 preocupada 48/21,
P09 negocio 33/18, P10 curiosa 48/16. Tablas completas en TABLAS.md y TABLAS-por-intencion.md.

## Especies, del centro de la ontología hacia afuera

**Qué es el movimiento**
1. **La cuota del préstamo entra en el gasto** (ley 9): 80 falsos. «¿Cuánto gasté en noviembre?» → C$16,200; la clave es C$14,700 con la cuota de C$1,500 nombrada aparte. Igual en octubre, septiembre, los últimos tres meses, el año (C$144,800 contra C$137,300) y el promedio mensual (C$16,088.89, que también lleva las cuotas).
2. **«Saqué» de las ventas o del salario se lee como retiro de ahorros** (leyes 1 y 7): 23 falsos de ausencia. «¿Cuánto saqué del salario este mes?» → «Lo que sacaste de ahorros en diciembre: nada».
3. **La remesa recibida no se encuentra**: de 34 preguntas sobre lo que mandó Kevin, ninguna acierta. «No tengo ninguna remesa recibida de tu hijo anotada» o responde el gasto del mes; el libro tiene US$850 de él.
4. **Las cuotas de la refrigeradora se leen como suscripciones**: «¿Cuántas cuotas me faltan?» → «No estás pagando ninguna cuota anotada: no hay suscripciones vivas»; «refri» no casa con el préstamo de la tienda («No tengo nada anotado como refri»).

**El periodo**
5. **Las ventas ignoran periodo y fuente**: 101 falsos con la misma respuesta, «Has vendido C$66,200 en total (53 ventas anotadas)», para noviembre, esta semana, el sábado pasado, la quincena, el trimestre, en dólares, rosquillas de agosto y el conteo de pasteles.
6. **Sin periodo → este mes**: 56 filas de convención 1 (C$0 este mes ante «¿cuánto me costó el dentista?», el aguinaldo, la fiesta, las ventas navideñas). Aparte, 13 falsos dan una cifra no cero de este mes ante una pregunta sin periodo («¿Cuánto he gastado en huevos?» → C$1,120 de diciembre; el libro tiene C$6,160): los conté falsos porque la convención nombra el C$0; ver hueco abajo.
7. **«Los últimos tres meses» → el último gasto** («Esto fue el último gasto: Taxi, C$110»).
8. **El promedio de los últimos tres meses se saca sobre los 9 meses del libro** (mercado C$2,002.22 contra C$2,130).

**La operación**
9. **Diferencia o suma leídas al revés**: «¿cuánto más pagué de luz en junio que en noviembre?» → solo junio; «dentista julio y agosto» → «C$0 de diferencia» en vez de la suma C$5,000.
10. **El máximo falla**: «¿Cuál ha sido mi venta más grande?» → «Tu ingreso más grande en todo tu historial fue Venta de rosquillas: C$300» (hay una de C$4,500 y salarios de C$6,500).
11. **«¿En qué mes vendí más pasteles?»** → el mes de mejor balance (diciembre), no el de más pasteles (agosto).
12. **«¿En qué gasté más en noviembre?»** → el desglose de diciembre, con la línea sin categoría como una categoría sin nombre (« C$480»).
13. **Lo que queda no resta la cuota pendiente** (fallo 12): 17 de 17 falsos, «Te quedan C$21,483.65»; la clave es C$19,983.64 con la cuota del 28 nombrada. «¿Cuánto me sobró en octubre?» → el desglose del gasto.

**Los avisos**
14. **Ley 3 en cero**: las 41 respuestas con la cifra de la categoría bien (casa, comida, negocio) no nombran lo sin categoría del periodo.
15. **Ley 8 y fallo 11**: ningún promedio nombra que diciembre va a medias ni que el libro nace a medias en abril.

**La superficie**
16. **El adorno roba la pregunta**: «Disculpe la molestia, … Dios se lo pague» → «No lo encuentro pagado este mes» (29 de 42 filas con esa despedida fallan); «para el cuaderno de cuentas: …» → «No tengo nada anotado como cuentas».
17. **Inglés**: «electric bill» cae en la categoría Eléctrico de transporte («no hay nada»); «phone top-ups» → «pone top … $0.00»; 55 de 100 preguntas en inglés quedan en silencio.
18. **Vocabulario de la persona**: «ingredientes» no casa con la categoría Negocio (ausencia falsa); «doña Chepita» → «No tienes a Chepa».

## Huecos de ley, abiertos y nombrados (no llenados)

- **COBRO-PRESTAMO-DADO-COMO-INGRESO** (15 filas): ¿el abono de lo que la persona prestó (doña Chepita) es ingreso del mes? Toca «¿cuánto me entró en noviembre?».
- **SEMANA-INICIO** (13 filas): «la semana pasada» empieza en lunes o en domingo; aquí cambia la cifra (C$3,880 contra C$2,900).
- **GANANCIA-DEL-NEGOCIO-BRUTA-O-NETA** (16 filas): «¿cuánto gané con el negocio?» ¿son las ventas (ley 1, ingreso) o ventas menos ingredientes?
- **CONV1-CIFRA-NO-CERO** (13 filas, hoy contadas como falsos): la convención 1 nombra el C$0 de este mes; ¿cubre también una cifra no cero de este mes ante una pregunta sin periodo?
- **LEY3-ALCANCE** (44 filas, hoy sin aviso exigido): apliqué el aviso de lo sin categoría solo a preguntas por categoría; las de concepto o subcategoría (luz de junio, taxi de diciembre) no lo exigen. Si la ley alcanza también a esas, esas filas pasan a pedir el aviso.

## Lo que no verifiqué

- Medí el motor (answerBankQuestion, la entrada que llama la caja del Asesor), no la app viva en un teléfono, ni el oído ni las cabezas.
- El juez es mío (comun/claves.ts), con reglas visibles: cifra de la clave presente, tolerancia de C$0.02, avisos por expresión. Cada turno está en corrida.csv con su clave, respuesta, clase y razón, para releer.
- Arreglo de forma después del registro: la categoría Negocio necesitaba su campo customName vacío para que el motor no fallara; el contenido del libro no cambió.

## Rejuicio con los fallos 13 a 16 y la convención 1 ampliada (casa, 17:35)

Sin correr el motor otra vez: la misma salida de la 1.3.1044 (corrida.csv), juzgada con las claves nuevas
(corrida-v2.csv, TABLAS-v2.md). Las 1.000 filas quedan con clave; ya no hay huecos abiertos en este libro.

| Clase | v1 | v2 |
|---|---|---|
| **Falsos** | 426 | **451** |
| **Aciertos** | 187 | **147** |
| Cifra bien, aviso faltante | 45 | 85 |
| Desvío | 43 | 43 |
| Abstención | 199 | 205 |
| Otra pregunta (convención 1) | 56 | 69 |
| Abiertas | 44 | 0 |

Movimientos: 40 aciertos pasan a aviso faltante por el fallo 13 (la ley 3 en la subcategoría: luz de junio,
taxi de diciembre, gas del año, colegiatura, dentista, fiesta, mercado de los tres meses); 13 falsos pasan
a otra pregunta por la convención 1 con cifra no cero; de las 44 abiertas, 38 pasan a falsos y 6 a abstención:
- Fallo 14: «¿cuánto me entró en noviembre?» → C$22,912.43, con el abono de C$500 de doña Chepita dentro (12 falsos).
- Fallo 15: «la semana pasada» → C$3,880, semana de lunes; la de domingo es C$2,900 (13 falsos).
- Fallo 16: «¿cuánto gané con el negocio en noviembre?» → «entraron C$0 en Negocio» o solo el gasto de Negocio
  (C$2,850); la clave es la neta, C$2,900, nombrando C$5,750 y C$2,850 (13 falsos).

Cómo apliqué el fallo 13 (lectura mía, para que la casa la vea): el aviso de lo sin categoría se exige en las
preguntas por categoría o subcategoría, también cuando el concepto preguntado es el único contenido de su
subcategoría (luz, taxi, gas, mercado, colegiatura, dentista, fiesta), si el periodo tiene líneas sin categoría.
No lo exijo en un concepto dentro de una subcategoría con varios conceptos (huevos), en un día sin esas líneas,
ni en diferencias o cifras por mes.
