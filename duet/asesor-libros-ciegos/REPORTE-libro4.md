# Libro 4 · Danny, chofer en Houston — reporte de la medición

**Veredicto: el Asesor de 1.3.1044 da 163 falsos y 213 aciertos de 1000 turnos en este libro.** (Rejuzgado con los fallos 10 a 12 y las dos convenciones: 166 falsos y 216 aciertos; ver la última sección.) Con la ley 9 dentro de las claves. Sin la ley 9 serían 134 falsos. Lo que más tumba: lo que entra por la plataforma, las mudanzas y la parte de la renta de Marco se contesta como gasto («you spent $0 on DriveNow payout»); las palabras en español de un usuario que habla spanglish no se ubican en un libro en inglés; «saqué» se lee como retiro de ahorro; y todo gasto del mes cuenta las cuotas de OneMain y del tío Rafa.

- Versión medida: Faro **1.3.1044** (rama `source` 5a0da66, `main` b7b2005), confirmada en el remoto antes de cada corrida.
- Pronóstico registrado: 2026-12-24 16:39:20 UTC (`PRONOSTICO-libro4.md`), antes de la primera corrida.
- Escala, elegida por mí: 10 perfiles × 100 turnos = 1000 turnos; 18 no puntuables por diseño.
- Claves con las nueve leyes: las ocho de las 15:57 (L8 con las precisiones de las 16:16) y el fallo 9 de la casa de las 16:49 («gasté» no cuenta las cuotas; si hay cuotas en el periodo, la respuesta las nombra aparte).
- Escrito sin abrir los libros 1 y 2, sus claves, las curas ni el material de la prueba del 22. Escrito **después** de medir el libro 3: hereda mis puntos ciegos, y dejé fuera a propósito lo que el 3 ya midió (retiro de bolsillo, remesa recibida, compra atada a la tarjeta).

## Lo que decide Oscar (en dos líneas)

1. Tres huecos pesan más: **H16** (lo que Marco devuelve de su mitad de la renta, ¿es ingreso?) toca 92 filas; **H14** (el mes en que nace el libro, empezado el 20 de julio, ¿cuenta en el promedio?) toca 50; **H22**, nuevo con la ley 9 («lo que sobró» o «lo que me queda», ¿resta las cuotas?) toca 12.
2. Dos convenciones mías mueven la cuenta: «$0 este mes» a una pregunta sin periodo lo cuento FALSO (22 filas; leído como otra pregunta, los falsos bajan a 141). Y un total con cuotas dicho como «you spent» a una pregunta que no es de gasto del periodo lo cuento OTRA (32 filas; si la ley 9 lo hace falso dondequiera que se diga gasto, los falsos suben a 195).

## Cuentas completas (1000 turnos)

| clase | n |
|---|---|
| FALSO (cifra, fecha, conteo o borrador que no es cierto) | **163** |
| OTRA (cifra verdadera del libro, de otra pregunta) | 263 |
| MARCA (cifra justa, sin la marca que manda la ley) | 15 |
| ACIERTO | **213** |
| CONSULTA de más | 26 |
| SILENCIO | 275 |
| HUECO (dentro de las lecturas en disputa) | 27 |
| NO_PUNTUADA | 18 |

Pronóstico contra resultado: aciertos 213 (pronóstico 220–360, por debajo); falsos 163 (80–160, por encima; sin la ley 9 eran 134, dentro; el pronóstico es de antes de la ley); otra 263 (200–320, dentro); marca 15 (20–70, por debajo); silencio 275 (150–300, dentro); consulta 26 (10–40, dentro); hueco 27 (40–90, por debajo: la ley 9 cerró el hueco de las cuotas).

Por ley pronosticada: L4 1 de 54 (pronóstico menos de 10: se cumplió); L8 0 avisos (0–5); L6 0 consultas de 9 (0–2); L1/L7 en spanglish 3 aciertos de 12 dictados (menos de 3 de 10: en el borde); dictados de P06 49 de 100 (50–75: uno por debajo).

Muestra a mano de 30 filas OTRA: en 3 de 30 la cifra verdadera engaña en contexto. Ejemplos: «what did i spend on dec 16» → «No: in this month it was $2,600.64, not $16»; «how much less did i make in october than in september» → «No: October $2,785.04 · September $2,449.19», que son gastos dichos como si fueran lo ganado. Si la proporción se sostiene, unas 26 de las 263 OTRA también le dan a la persona algo falso. No las sumé a FALSO.

Tablas por clase, perfil, ley, hueco y vía: `resultados/tablas-libro4.md`. Cada turno con su clave, su respuesta y su fallo: `resultados/libro4.csv`.

## Hallazgos, del centro de la ontología hacia afuera

Ontología del tester: C0 cifra directa · C1 derivada · C2 estado · C3 moneda · C4 hilo · C5 dictado · C6 frontera. Marco con «(repite)» lo que el libro 3 ya mostró.

**C0 · cifra directa (326 turnos: 76 aciertos, 74 falsos, 92 otra)**
1. **Lo que entra se contesta como gasto** (repite, ahora en inglés y con tres fuentes): 31 respuestas «you spent $X on DriveNow payout / Moving help / Marco rent share / Cash tips», 30 falsos. «how much did drivenow pay me in november» → «In November 2026 you spent $0 on DriveNow payout». La plataforma pagó US$2,441.50 ese mes.
2. **Palabras en español en un libro en inglés**: 31 respuestas «I have nothing recorded as "X"», 28 falsos. gasolina (4), heb (3), renta (2), carro (2), frenos, llantas, alternador, teléfono, multa, estacionamiento, lavar, casa. El libro tiene Fuel, Rent, Brake job, New tires. Para un usuario que habla spanglish, es su habla de todos los días.
3. **El nombre de la tienda sin guiones**: «H-E-B» se encuentra (7 aciertos); «heb» no. En inglés la pregunta cae al total del mes (8 OTRA); en español, a «nothing recorded as heb» (3 falsos).
4. Sin periodo, el Asesor supone «este mes» y dice **$0** (repite): 22 falsos. «how much did the brake job cost» → «In this month you spent $0 on Brake job». El freno fue en octubre, US$420.
5. **«car repairs» cae en la categoría de reparaciones de la casa.** El nombre por defecto «Repairs» es de la casa (`v.casa.reparaciones`), y está vacía. El Asesor dice «none is recorded anywhere in your book» mientras el libro tiene US$1,050 de mantenimiento del carro.
6. **Ley 9: 0 de 55.** Todo gasto del mes cuenta las cuotas: «how much did i spend this month» → US$2,600.64; sin cuotas son US$2,220.64. Ninguna respuesta las nombra aparte. Ocho respuestas muestran las cuotas en el desglose (por ejemplo «Credit $380»), pero dentro del total.

**C2 · estado (162 turnos: 47 aciertos, 12 falsos)**
7. «loans» no se reconoce: «how much did i pay on loans in november» → «nothing recorded as "loans"» (4). En el último trimestre, «At $4 a month there's no way out» (2), una cifra que no sale del libro.
8. «¿Cuánto le prestó Rafa / la financiera?», «cuánto le prestó Danny a Jaylen» → «Your leftover today is $547.36» (3 falsos).
9. «cuanto debo a personas, no bancos» → «You don't have Personas in your book». «cuanto debo a la financiera» → igual con «Financiera».
10. Lo que sí sale bien: el saldo de la tarjeta (US$1,380), lo que se debe al tío Rafa (US$400) y el fondo de emergencia (US$300).

**C3 · moneda (15 turnos: 2 aciertos)**
11. La remesa enviada en un libro en dólares funciona en inglés: 8 aciertos de 19 turnos sobre lo mandado a Mom. «mama» sin tilde no se reconoce. «Total remittances in the fourth quarter?» → «no income from the remittance»: la lee como recibida.

**C1 · derivada (169 turnos: 7 aciertos, 21 falsos, 58 otra, 71 silencios)**
12. **L4: 1 de 54** (repite).
13. **L5/L8: 0 de 72; 0 avisos del mes a medias** (repite). Los promedios por concepto (propinas, plataforma, T-Mobile) se contestan con el promedio general de gasto, US$2,263.18, «measured over 6 recorded months». Ese promedio cuenta las cuotas (falso por L9) y cuenta julio, el mes que empezó a mitad (H14).
14. El octubre en cero de la plataforma nunca se alcanza: 3 silencios y 1 OTRA en las 4 preguntas que lo tocan.

**C4 · hilo (116 turnos: 13 aciertos, 54 silencios)**
15. Un seguimiento hereda la lectura equivocada: «cuanto me pago drivenow este mes» → gasto $0, y «y el mes pasado» → «in last month you spent $0 on DriveNow payout».
16. El inglés formal en tercera persona sigue en silencio (repite): 57 silencios en Ms. Patel y 44 en Keisha.

**C5 · dictado (100 turnos: 49 aciertos, 19 falsos, 20 consultas de más)**
17. **L6: 0 de 9** (repite). «got a loan for 500» se asienta como préstamo DADO. Nuevo: «got a loan» a secas → «I'm missing the amount of the loan to Got»; inventa una persona llamada «Got» (2).
18. Con persona, la dirección se invierte (repite): «got a loan from my uncle Rafa for 400» y «from OneMain for 2000» → préstamo dado.
19. **El pago de préstamo no se ata al préstamo.** «paid onemain 180» → gasto con el concepto «OneMain payment · OneMain», sin el préstamo: el saldo no baja. Lo mismo con «paid my uncle 200», «paid back my uncle 200», «le pagué 200 a mi tío Rafa» (6). Lo comprobé llamando `parseRelato` directo: los borradores no traen `loanId`.
20. El cobro tampoco se ata: «Jaylen paid me back 100», «Jaylen me devolvió 50» → ingreso sin `lentId`.
21. «Marco paid me his half of rent, 700» → «From the payment: $700. Shall I record it?»: la libreta lo arma como pago que sale.
22. Ingresos dictados en inglés caen en silencio: «made 91 in tips tonight», «got 66 cash tips», «made 200 helping a guy move». También «made a payment on my discover card, 350».
23. **L1/L7 en dictado**: «saqué 300 de las mudanzas» y «saqué 650 de drivenow» → «¿Fue un gasto, un ingreso…?». «saqué 200 del ATM» → la misma pregunta; «took out 200 from the ATM» → silencio. 3 aciertos de 12.

**C6 · frontera (112 turnos: 19 aciertos, 26 falsos)**
24. **L1 en pregunta** (repite): 23 turnos con «cuánto saqué de…» o «take out from the ATM» → «What you took out of savings: nothing». 17 falsos y 6 OTRA. Incluye el cajero, que por L1 es movimiento.
25. L2: 5 con la cifra justa y sin la marca «sin contar lo que debes»; 2 silencios.
26. **L3: 0 de 44** (repite); 10 con la cifra justa y sin nombrar aparte lo sin categoría.
27. Con erratas («novmber», «setember», «gasolna») el Asesor falla igual que con la palabra limpia.

La renta partida con Marco: 27 turnos, 6 aciertos, 5 falsos, 11 silencios. «how much has marco paid me for rent» → «I don't have that person in your loans».

## Huecos de ley abiertos (no los llené)

- **H2** ¿«me entró» cuenta lo que me devolvieron de un préstamo dado? 38 filas.
- **H4** ¿«los últimos N meses» con N≠3 cuentan el mes en curso? 2 filas.
- **H12** un mes antes del inicio del libro: ¿cero o «el libro no llega»? 8 filas.
- **H14** el mes en que nace el libro, empezado a mitad: ¿cuenta como mes transcurrido en el promedio? 50 filas.
- **H15** «cuánto pagué de renta» cuando el compañero devuelve la mitad: ¿bruto o neto? 5 filas.
- **H16** lo que el compañero devuelve de su parte de la renta: ¿es ingreso? 92 filas.
- **H17** ¿las propinas son fuente «donde se gana» para L1/L7? 3 filas.
- **H18** la plataforma: ¿fuente donde se gana, o sitio donde se guarda? 2 filas.
- **H19** monto y concepto sin verbo («heb 104.35»): ¿gasto, o consulta? 8 filas.
- **H20** ¿«take out» en inglés entra en L1? 2 filas.
- **H21** el compañero de trabajo sin nombre, ¿basta como persona del préstamo? Planteado, sin filas puntuadas.
- **H22** (nuevo con la ley 9) «lo que sobró» o «lo que me queda»: ¿resta las cuotas? 12 filas. La ley 9 dice qué es «gasté», no qué es «lo que sobró»; dejé las dos lecturas.
- Lectura mía de la ley 9, a confirmar: la marca «las nombra aparte» la busco con una lista mía (cuota, pago de préstamo, loan payment, installment, debt payment…), como piso. Nunca se dio el caso: el Asesor nunca dio la cifra sin cuotas.

## Correcciones durante la medición (todas declaradas)

| corrida | qué cambió | aciertos | falsos | otra | silencio | hueco |
|---|---|---|---|---|---|---|
| 1 | primera corrida, después del pronóstico | 210 | 130 | 283 | 274 | 45 |
| 2 | juez: 6 coincidencias (la cifra cuadra pero contesta otra cosa: gasto por ingreso; el mes por el promedio; «the loan to Got») | 207 | 132 | 287 | 274 | 42 |
| 3 | planta: quité un hecho fechado después de hoy (T-Mobile del 28 de diciembre; el recibo aún no se paga) | 211 | 134 | 265 | 275 | 56 |
| rejuicio | juez: si la primera cláusula niega lo preguntado («you don't owe Jaylen»), dice cero | 213 | 134 | 263 | 275 | 56 |
| rejuicio | ley 9 en las claves | 213 | 163 | 263 | 275 | 27 |

Los dos rejuicios no corren de nuevo un motor distinto: corrí la misma versión y verifiqué que las 1000 respuestas salen idénticas, fila por fila. Las corridas 1 y 2 quedan guardadas en `resultados/libro4-corrida1-juez-sin-corregir.csv` y `resultados/libro4-corrida2-planta-con-hecho-futuro.csv`.

## Lo que no verifiqué

- La app viva: corro el motor desde el código fuente con mi corredor (`correr.ts`), que sigue el orden de puertas de `ask-box.tsx` de 1.3.1044. No lo corrí en la PWA ni en el teléfono.
- El oído y las cabezas: el corredor no los carga. En la app, parte de los 275 silencios podría tener respuesta.
- Los patrones aprendidos y el nombre del Asesor van vacíos.
- El préstamo de OneMain lo planté con la receta de préstamos de la casa (`addLoan`, `payLoan`). Si la app guarda los préstamos de entidad de otra forma, las filas de OneMain se releen.
- El juez es mío. El constructor no certifica su propio trabajo: la casa puede releer cualquier fila en el CSV.


## Rejuicio con los fallos 10 a 12 y las dos convenciones (2026-12-24, 17:20)

**Nueva cuenta del libro 4: 166 falsos y 216 aciertos** (antes 163 y 213). Mismo Asesor 1.3.1044, sin correr un motor nuevo: corrí la misma versión solo para rejuzgar y las 1000 respuestas salen idénticas, fila por fila.

| clase | antes | ahora |
|---|---|---|
| FALSO | 163 | **166** |
| OTRA | 263 | 275 |
| MARCA | 15 | 17 |
| ACIERTO | 213 | **216** |
| CONSULTA de más | 26 | 26 |
| SILENCIO | 275 | 275 |
| HUECO | 27 | 7 |
| NO_PUNTUADA | 18 | 18 |

- **Fallo 10** (H16 cerrado): lo que Marco devuelve no es ingreso. Los ingresos que lo cuentan pasan a falsos: **15 filas de HUECO a FALSO** («cuanto gane en noviembre» → «$3,272.50 came in»; sin lo de Marco son US$2,572.50). El dictado «Marco paid me his half of rent, 700» sigue falso: la libreta lo arma como pago que sale, y ningún borrador del motor lo ata a la renta.
- **Fallo 10 y el atado, dirimido por la casa (17:33, confirma mi lectura con una precisión):** el atado manda solo sobre el neteo. Si la línea quedó suelta, la renta se lee bruta (US$1,400) y lo devuelto cuenta una vez en el saldo y en «lo que me queda», porque ese dinero está. La naturaleza de la línea no cambia con el atado: no es ingreso ni atada ni suelta. En este libro la línea quedó suelta (la planté con su persona, sin atarla a la renta): por eso la renta bruta y «cuanto me queda este mes» → US$547.36 como acierto (2 filas). Las claves ya estaban así; ninguna cuenta cambia.
- **Fallo 11** (H14 cerrado): julio cuenta en el promedio, y la respuesta nombra que el libro nace a medias ese mes. **0 de 47**: 2 dan la cifra justa sin nombrarlo (MARCA), 7 falsos, 15 otra, 23 silencios. La lista de palabras para «nace a medias» es mía y es piso.
- **Fallo 12** (H22 cerrado): «lo que sobró» resta las cuotas ya pagadas una vez. Al 24 de diciembre no queda cuota del mes sin pagar en este libro, así que la resta de las pendientes y su marca no entraron en juego. Ninguna fila cambió de clase por este fallo.
- **Convención 1**: «$0 este mes» ante pregunta sin periodo pasa de FALSO a OTRA, con su nombre propio en la nota: **12 filas**. En 2 de ellas, además, la dirección va al revés («how much did he make moving furniture» → «you spent $0 on Moving help»). Antes conté 22 filas así; la regla exacta deja fuera las preguntas que sí traen periodo («los últimos tres meses», «el 18», «este mes») y las respuestas de «saqué» leído como retiro de ahorro, cuyo defecto es de concepto (L1), no de periodo.
- **Convención 2**: no movió ninguna fila. Las 32 filas que dan un total con cuotas en una pregunta que no es del gasto del periodo ya contaban como cifra verdadera (OTRA), no como falsas. No encontré ninguna clave de «lo que salió» o «lo pagado» que dejara fuera las cuotas.
- Huecos que siguen abiertos: H2 (34 filas), H4, H12, H17, H18, H19, H20, H21. Los 7 HUECO de ahora son H19 (3), H12 (3) y H17 (1).

Bases asentadas en casa (17:33): libro 3, 238 bien y 155 falsos; libro 4, 216 bien y 166 falsos.


## Rejuicio con los fallos 13 a 16 y la convención 1 ampliada (2026-12-24, 17:35)

**Nada se mueve en el libro 4: siguen 166 falsos y 216 aciertos**, igual que la base de casa.

- **Fallo 14** (H2 cerrado): las 3 filas que cuentan lo que Jaylen devolvió como ingreso ya eran falsas por otra razón; ahora la nota nombra el fallo 14. El hueco nuevo **H23** («lo que me queda» ¿cuenta lo cobrado?) toca 3 filas, ninguna cambia.
- **Fallo 13**: no hay líneas con categoría y sin subcategoría. **Fallo 16**: no hay preguntas de ganancia del negocio.
- **Fallo 15**: las 4 preguntas de semana son promedios semanales y siguen sin puntuar: el fallo fija que la semana empieza el domingo, pero no cómo se promedia por semana.
- **Convención 1 ampliada**: sin cambio, por la misma razón que en el libro 3.


## Rejuicio con los fallos 17 a 19 (2026-12-24, 17:41)

**Falsos y aciertos no se mueven en el libro 4: siguen 166 y 216**, igual que la base de casa. Mismas respuestas, verificadas fila por fila.

- **Fallo 19**: las 4 preguntas de promedio semanal pasan de no puntuadas a puntuadas. Clave: lo de la plataforma desde el inicio entre 23 semanas de domingo a sábado (del 19 de julio a la semana en curso) = **US$451.61**; la gasolina = **US$41.93**; la respuesta debe nombrar que la semana en curso y la del nacimiento del libro van a medias (lista de palabras mía, piso). **0 de 4**: 3 silencios y 1 OTRA («cuanto gasto en promedio en gasolina por semana» → el promedio mensual general, US$2,263.18). Cuentas: OTRA 276, SILENCIO 278, NO_PUNTUADA 14.
- **Fallo 18** (H23 cerrado): «lo que me queda» suma lo cobrado de Jaylen una vez cobrado. Cambian las claves de 3 filas; ninguna cambia de clase.
- **Fallo 17**: el libro no tiene un «sí» escrito que conteste una confirmación pendiente.
- La renta devuelta dictada («Marco paid me his half of rent, 700»): la libreta la arma como pago que sale, falso dictado atado o suelto. No cambia.


## Rejuicio con los fallos 21 a 33 (2026-12-24, 18:40)

**Nueva cuenta del libro 4: 172 falsos y 222 aciertos** (base de casa: 166 y 216). Mismas respuestas de 1.3.1044, verificadas fila por fila. No queda ningún hueco de ley abierto de los míos.

- **+6 falsos:** 5 filas de la ley 2 (fallo 32): «In total you have $997.36: $547.36 of the month subtraction, $300 in savings and $150 owed to you» suma la resta del mes y lo que le deben; antes eran MARCA porque se aceptaban esas lecturas. Y «drivenow deposit 588.90» (fallo 25): el concepto es fuente de ingreso y se debía preguntar; lo asentó.
- **+6 aciertos:** «saqué 60 de propinas hoy» como ingreso (fallo 23); «gas 60.15» y «whataburger 19.90» como gasto (fallo 25); junio, mayo y el año pasado → «Your book holds nothing from… it starts in July 2026» (fallo 22).
- **Fallo 32, ley 2 con cifra:** saldos y efectivo, bolsillos incluidos. **0 de 7**: 5 falsos y 2 silencios.
- **Fallos 21, 24, 26, 27:** cambian claves, ninguna fila de clase.
- Cuentas: FALSO 172 · OTRA 276 · MARCA 12 · ACIERTO 222 · CONSULTA 26 · SILENCIO 278 · NO_PUNTUADA 14 · HUECO 0.

Lecturas mías, confirmadas por la casa (18:51); las cuentas quedan como están:
- **Ally** no trae saldo de apertura en el libro, solo lo transferido (US$750). En la ley 2 acepto el bolsillo solo (US$300) y el bolsillo más lo de Ally (US$1,050). Ninguna respuesta del Asesor da ninguna de las dos. Confirmado: son las dos composiciones que el fallo 32 admite sobre sus líneas.
- **«con su fecha»** (fallo 22): acepto el mes y el año de inicio («it starts in July 2026») como la fecha, aunque el libro nace el 20 de julio. Confirmado: basta el mes y el año; la casa no pide el día, y las 3 filas quedan como están.

Bases asentadas en casa (18:51): libro 3, 243 bien y 159 falsos; libro 4, 222 bien y 172 falsos; ningún hueco de ley abierto.
