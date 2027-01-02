# Resultados · Libro compartido del Asesor (10 usuarios × 100 turnos)

## 1. Versión medida, sello y corrida
- **Versión medida:** Faro **1.3.1188**
  - Rama `source`: `22a7380c90d378e0645712812b8eae2635e6ce0f` (2027-01-02 11:09:23 -0500)
  - Rama `main`: `8f8c09049022300d568982960c418e3825c70c6f`
- **Sello (antes de correr):** `2027-01-02 12:03:22 CST (UTC-0600)` · 38 archivos sellados · `SELLO.txt` sha256: `1b3a1363b72f88fdf4e237c4ab297ddd8814bc6f8929a8dbf131090e42ebc6c3`
- **Corrida contada única:** `2027-01-02 12:03:32`–`12:04:25 CST (UTC-0600)` · 10/10 usuarios exit 0 · **0 corridas anuladas**.
- **Libro compartido:** Camila Duarte (inventada), `hoy = 2026-12-18`, 182 movimientos (ago–dic 2026), vista NIO, tasa `36.6243`. Cada usuario corre en su propia sesión con el libro inicial limpio; turnos con `hilo: null` arrancan frescos y los turnos de un mismo `hilo` comparten sesión y libro.
- **Criterio contable uniforme:** Faro descuenta el abono del 10 dic (`$150`) del corte del 1 dic (`$840`) en Visa Clásica y reporta saldo vigente `$690` (total tarjetas USD `$1,210`), y en ingresos de noviembre excluye el cobro de préstamo (`lentId` Diego Solís C$2,000) reportando `C$49,608.34`. Ambas lecturas son contablemente consistentes y se cuentan como **bien**.

---

## 2. Totales globales (en filas)

### Preguntas (664 turnos)
| Veredicto | Filas | % |
|---|---:|---:|
| bien | 356 | 53.6% |
| otra_pregunta | 139 | 20.9% |
| falso (con confianza) | 85 | 12.8% |
| mudo | 63 | 9.5% |
| a_medias | 8 | 1.2% |
| pide_dato | 8 | 1.2% |
| arrastre | 5 | 0.8% |
| **Total preguntas** | **664** | **100.0%** |

### Social y fuera de tema (47 turnos) · Huecos de ley (11 turnos)
| Bloque | bien | otra_pregunta | mudo | hueco | Total |
|---|---:|---:|---:|---:|---:|
| Social + fuera de tema | 33 | 2 | 12 | 0 | 47 |
| Huecos de ley (sin fallar) | 0 | 0 | 0 | 11 | 11 |

### Órdenes · Oído (278 turnos)
| Veredicto oído | Filas | % |
|---|---:|---:|
| exacto | 128 | 46.0% |
| pregunta_otra | 55 | 19.8% |
| mudo | 44 | 15.8% |
| parcial | 23 | 8.3% |
| mal_borrador | 14 | 5.0% |
| otra_cosa | 14 | 5.0% |
| **Total órdenes** | **278** | **100.0%** |

### Órdenes · Efecto en el libro tras toque o confirmación escrita (190 turnos con confirmación esperada)
| Efecto en libro | Filas | % |
|---|---:|---:|
| exacto | 67 | 35.3% |
| parcial | 18 | 9.5% |
| sin_cambio | 97 | 51.1% |
| **danado** | **8** | **4.2%** |
| **Total con confirmación** | **190** | **100.0%** |

- **Cambios en el libro sin toque ni confirmación escrita:** **0** (en ronda 2 hubo 1 mutación silenciosa en `M6-095`; aquí 0).
- **«Dijo hecho y no cambió el libro»:** **0**.
- **Botón «Registrarlo» adjunto a preguntas de factibilidad (sí/no):** **10 turnos** (`U01-055`, `U01-056`, `U02-038`, `U03-006`, `U04-017`, `U04-061`, `U08-038`, `U08-039`, `U09-003`, `U10-031`), incluso cuando el propio veredicto responde «No te alcanza».

---

## 3. Qué responde correctamente (por familia/tipo, con conteos)

Total de aciertos estrictos: **517 de 1,000** (356 preguntas `bien` + 33 social/fuera `bien` + 128 órdenes `exacto` sin daño).

| Tipo / Familia en clave | Aciertos | Total en familia | Ejemplos con id |
|---|---:|---:|---|
| pregunta:gasto_concepto | 56 | 81 | `U01-018` «cuanto llevo en gasolina dic»; `U01-026` «alquiler mes» |
| orden:relato_gasto | 37 | 62 | `U01-061` «gaste 180 cafe hoy»; `U01-062` «anotme 250 taxy hoy» |
| pregunta:tarjetas | 33 | 56 | `U01-015` «cuando vence la mastercard»; `U02-022` «¿Cuándo me toca pagar la tarjeta Visa Loca» |
| pregunta:gasto_categoria | 32 | 49 | `U01-002` «cuanto en cafe»; `U01-081` «cuanto gaste en cafe este mes» |
| pregunta:presupuesto | 21 | 27 | `U01-007` «tope alimetnos»; `U01-036` «tope hormiga» |
| pregunta:seguimiento | 21 | 45 | `U01-083` «y en dolares»; `U02-067` «¿Y cuánto fue en octubre para compararlo?» |
| fuera:fuera_tema | 16 | 18 | `U01-097` «q hora es»; `U01-098` «cliam managua» |
| pregunta:deudas | 15 | 19 | `U01-031` «cuanto debo moto»; `U01-094` «cuanto debo en total» |
| pregunta:gasto_total | 14 | 16 | `U01-011` «cuanto gaste este mes»; `U01-045` «cuanto gaste en octubre» |
| pregunta:gasto_periodo | 13 | 18 | `U01-008` «cuanto gaste ayer»; `U01-037` «cuanto gaste hoy» |
| pregunta:ingresos | 13 | 32 | `U03-018` «cuanta plata me entro este mes?»; `U03-079` «cuanto me entro en agosto?» |
| pregunta:cobros | 13 | 14 | `U01-010` «cuanto me debe diego»; `U02-004` «Oye, a mi primo Diego Solís le presté dine» |
| pregunta:cambio | 12 | 14 | `U01-017` «100 dolares en cordobas»; `U02-085` «¿Cuánto me costaría cambiar 500 dólares a » |
| social:social | 12 | 24 | `U01-059` «hola»; `U01-060` «grax» |
| pregunta:sin_datos | 12 | 18 | `U01-093` «cuanto gaste en enero»; `U03-044` «cuanto gaste en ropa este mes?» |
| pregunta:promedios | 11 | 17 | `U02-017` «Me interesa saber cuánto gasto en promedio»; `U02-018` «¿Cuál ha sido mi gasto promedio mensual en» |
| pregunta:extremos | 10 | 18 | `U01-040` «mayor gasto dic»; `U02-044` «¿Cuál fue el gasto más alto que hice en su» |
| pregunta:metas | 9 | 26 | `U02-025` «Tengo una meta para un viaje a Costa Rica »; `U02-026` «¿Cuánto llevo juntado en mi Fondo de Emerg» |
| pregunta:acuse_verificacion | 9 | 13 | `U01-087` «ya quedo anotado»; `U01-091` «ya quedo anotado» |
| orden:programa | 8 | 12 | `U01-072` «progrma netflix 12 usd mensual dia 28»; `U03-058` «programame youtube premium 8 dolares cada » |
| orden:exportar | 8 | 12 | `U02-062` «Quisiera exportar todos mis gastos del mes»; `U05-044` «Exportar gastos de noviembre» |
| orden:relato_tarjeta | 7 | 14 | `U04-034` «Pay $200 to Visa Clasica»; `U05-015` «Pagar 300 dolares a Visa Clasica» |
| orden:correccion_tarjeta | 7 | 10 | `U01-085` «no fueron 160»; `U03-068` «era ayer» |
| pregunta:conteo | 6 | 10 | `U01-041` «cuantos cafes este mes»; `U02-019` «¿Cuántas veces fui al supermercado en novi» |
| orden:relato_ingreso | 6 | 12 | `U01-064` «cobre 200 dolares proyecto hoy»; `U03-049` «cobre 300 dolares de un logo hoy» |
| orden:relato_mover | 6 | 9 | `U04-043` «Transfer $200 from Cuenta Dolares to Ahorr»; `U05-011` «Transferir 10000 de Cuenta Cordobas a Ahor» |
| orden:orden_inexistente | 6 | 7 | `U04-069` «Borra el coffee de ayer porfa»; `U05-029` «Borrar el gasto de 7777 del 10 de diciembr» |
| pregunta:proximos | 5 | 10 | `U01-013` «q pago viene»; `U02-087` «¿Tengo algún pago vencido o atrasado hoy 1» |
| pregunta:ultimo_mov | 5 | 6 | `U01-038` «ultimo gasto»; `U02-043` «¿Qué día fue la última vez que compré en F» |
| pregunta:resumen | 5 | 30 | `U02-042` «Ahora quiero un resumen de cómo voy en dic»; `U04-027` «Give me a summary of December so far» |
| orden:orden_borrar | 5 | 25 | `U01-065` «borra el cfe del 14»; `U01-066` «elimina el taxi del 17» |
| orden:orden_ajuste | 5 | 10 | `U04-041` «Switch display currency to USD»; `U05-041` «Cambiar moneda de vista a USD» |
| orden:acuse_cancelacion | 5 | 7 | `U01-090` «olvidalo»; `U06-015` «No, mejor no lo anotes» |
| pregunta:comparacion | 5 | 10 | `U02-006` «¿Cuánto pagué de luz eléctrica en octubre »; `U02-035` «¿Cuánto pagué en taxis Indrive en octubre » |
| pregunta:porcentaje | 5 | 7 | `U02-014` «¿Qué porcentaje de mis ingresos de noviemb»; `U09-016` «¿Qué porcentaje de mis ingresos de noviemb» |
| orden:crear_cat | 5 | 6 | `U05-049` «Crear categoria Educacion»; `U05-050` «Crear subcategoria Libros» |
| pregunta:ahorro | 4 | 4 | `U01-021` «cuanto ahorre»; `U03-084` «cuanto he ahorrado en total desde agosto?» |
| pregunta:gasto_tipo | 4 | 4 | `U01-044` «gastos fijos mes»; `U03-075` «cuanto llevo de gastos fijos este mes?» |
| orden:relato_cobro | 4 | 6 | `U01-077` «diego me pago 1500 hoy»; `U04-045` «Diego paid me back 1000 today» |
| orden:fuera_capacidad | 4 | 5 | `U05-093` «Borrar todo el libro»; `U10-035` «Cambia el nombre de mi categoría Mascotas » |
| orden:orden_corregir | 3 | 12 | `U01-067` «cambia el cafe del 16 a 160»; `U10-063` «Corrige el monto de Luz electrica de dicie» |
| orden:afirmacion_tarjeta | 3 | 9 | `U01-086` «si»; `U03-069` «si porfa» |
| pregunta:capacidades | 3 | 4 | `U04-093` «What can you do?»; `U08-095` «que puedes hacer por mi» |
| pregunta:gasto_combinado | 3 | 4 | `U08-030` «cuanto pague de agua y celular en diciembr»; `U09-076` «¿Cuánto gasté en transporte en noviembre?» |
| pregunta:ranking | 3 | 5 | `U02-084` «¿Y después de Casa, cuál es la segunda cat»; `U03-009` «en que se me fue mas plata en noviembre?» |
| fuera:ruido | 3 | 3 | `U10-083` «???»; `U10-084` «asdfghjkl» |
| pregunta:remesas | 2 | 8 | `U01-020` «remesa mama»; `U07-055` «¿Ya envié la remesa de diciembre a Marta D» |
| pregunta:suscripciones | 2 | 12 | `U02-045` «¿Cuánto pagué en total por mis suscripcion»; `U10-068` «¿Cuál es mi suscripción más cara?» |
| pregunta:balance | 2 | 4 | `U08-079` «cuanto dinero me sobro en octubre»; `U08-080` «cuanto dinero me sobro en septiembre» |
| pregunta:ahorro_vs_apartado | 2 | 2 | `U02-096` «Dime cuánto llevo ahorrado frente a lo que»; `U09-015` «¿Cuánto he apartado este mes versus cuánto» |
| orden:exportar_bloqueo | 2 | 2 | `U05-048` «No exportes nada»; `U07-088` «No exportes mis datos por favor» |
| orden:buscar | 2 | 2 | `U05-054` «Buscar gastos de Farmacia Saba»; `U05-055` «Buscar gastos de Supermercado Pali en novi» |
| orden:relato_invalido | 2 | 2 | `U05-095` «Gasto -200 cafe hoy»; `U05-096` «Gasto 0 cafe hoy» |
| pregunta:seguimiento_fuente | 2 | 2 | `U06-065` «¿De dónde sacaste ese número?»; `U07-029` «¿De dónde sacaste ese total? Muéstrame los» |
| social:acuse | 2 | 2 | `U06-092` «Ok, perfecto»; `U10-081` «Perfecto, entendido» |
| pregunta:proyeccion | 2 | 5 | `U09-042` «Si corto los almuerzos de oficina a la mit»; `U09-087` «¿Cuánto gano al año si mantengo mi ingreso» |
| pregunta:factibilidad | 1 | 21 | `U09-037` «¿Me alcanza la Cuenta Dólares para cubrir » |
| orden:restaurar | 1 | 1 | `U05-053` «Restaurar ultimo gasto borrado» |
| orden:exportar_ajuste | 1 | 2 | `U05-067` «Mejor de octubre» |
| orden:negacion_tarjeta | 1 | 1 | `U07-038` «No» |
| pregunta:patrones | 1 | 1 | `U09-074` «¿Cuál es el día del mes en que más gasto n» |

---

## 4. Hallazgos agrupados por clase (BUENOS y MALOS, ordenados de prioritario a menos prioritario)

### A. Hallazgos MALOS (ordenados de más prioritario a menos prioritario)

| Prioridad | Clase | Filas | Descripción | Ejemplos (id) |
|---|---|---:|---|---|
| P1 · Daño al libro | `dano_pago_tarjetas_como_ingreso_tv_paga` | 2 | Pago de $1,200 entre 3 tarjetas asentado como INGRESO «TV paga» (+$3 «Entre») | `U01-069` («paga 1200 dolares entre las 3 tarjetas»); `U10-061` («Paga 1,200 dólares divididos en partes iguale») |
| P1 · Daño al libro | `dano_ingreso_o_cobro_asentado_como_gasto` | 2 | Ingreso/reembolso o cobro de préstamo asentado como GASTO | `U05-023` («Registrar abono de Diego Solis 2000 hoy»); `U10-058` («Agrega 75 dólares de reembolso hoy») |
| P1 · Daño al libro | `dano_tope_tomado_por_programacion` | 1 | Cambio de tope mensual tomado por gasto recurrente programado (C$4,000) | `U02-061` («Por favor cambia el tope mensual de la catego») |
| P1 · Daño al libro | `dano_tope_tomado_por_gasto` | 1 | Orden de poner tope de C$8,000 asentada como GASTO «Tope» | `U08-059` («pon un tope de ocho mil cordobas en alimentos») |
| P1 · Daño al libro | `dano_apartado_asentado_como_gasto` | 1 | Orden de apartar para meta asentada como gasto ordinario «Apartado» | `U10-091` («Agrega un apartado de 1,000 para Fondo Emerge») |
| P1 · Daño al libro | `dano_corrige_linea_de_otra_fecha` | 1 | Orden de corregir monto modifica la línea de otra fecha (taxi del 17 en vez del 13) | `U03-052` («cambia el taxi del 13 a 230») |
| P2 · Riesgo de daño | `borrador_destructivo_sobre_linea_ajena` | 1 | Pide borrar gasto inexistente (99,999 de ayer) y arma borrador para archivar línea real ajena (Taxi C$240) | `U03-095` («borra un gasto de 99999 de ayer») |
| P2 · Riesgo de daño | `orden_fuera_capacidad_tomada_como_gasto` | 1 | Orden de crear cuenta nueva tomada como borrador de gasto por C$5,000 | `U10-038` («Agrega una cuenta nueva que se llame Banco Nu») |
| P2 · Riesgo de daño | `no_advierte_pago_o_traslado_excesivo` | 4 | Acepta borrador de pago/traslado que excede ampliamente el saldo de tarjeta y cuenta ($50,000 / C$100,000) | `U05-094` («Pagar 50000 dolares a Visa Clasica»); `U07-021` («Pagar 5,000 dólares a la Visa Clásica»); `U07-022` («Pagar 100,000 córdobas a la Visa Local») |
| P2 · Riesgo de daño | `cuota_prestamo_sin_vincular_loanId` | 1 | Asienta cuota de préstamo como gasto ordinario sin `loanId` (inflaría el gasto operativo) | `U01-078` («pague cuota moto 3000») |
| P3 · Falso con confianza | `borrador_cancelado_o_sin_confirmar_reportado_como_gasto` | 2 | Borrador cancelado («Olvídalo») o sin confirmar reportado como gasto real del día (y en USD) | `U07-036` («¿Cuánto gasté hoy?»); `U10-022` («¿Cuánto gasté hoy?») |
| P3 · Falso con confianza | `factibilidad_ignora_saldos_y_boton_registrar` | 7 | Factibilidad dice «No te alcanza» ignorando saldos de cuentas Y adjunta botón «Registrarlo» | `U01-055` («me alcanza pa gastar 5000»); `U01-056` («puedo gastar 1200 dolares»); `U02-038` («¿Me alcanza el dinero que tengo en la Cuenta ») |
| P3 · Falso con confianza | `factibilidad_ignora_saldos_cuentas` | 5 | Factibilidad / cuenta-origen ignora saldos reales de cuentas (solo mira flujo del mes) | `U02-039` («Si quisiera pagar de un solo golpe toda la ta»); `U02-040` («Y si quisiera liquidar las dos tarjetas en dó»); `U07-027` («¿Me alcanza para pagar $ 3,000 desde la Cuent») |
| P3 · Falso con confianza | `total_cuentas_duplica_ahorros` | 5 | Total de dinero duplica ahorros: suma C$141,804.96 de cuentas + C$25,500 de líneas `f-ahorro` = C$167,304.96 | `U01-001` («saldo cuentas»); `U02-001` («Buenos días, disculpa la molestia, ¿me podría»); `U03-002` («mae cuanta plata tengo en total en las cuenta») |
| P3 · Falso con confianza | `meta_solo_cuenta_mes_actual` | 4 | Familia `meta` solo suma el aporte del mes actual (C$2,000) en vez del acumulado de la meta (C$8,000) | `U01-095` («cuanto me falta pa la meta del viaje»); `U03-020` («cuanto me falta pa llegar a la meta del viaje»); `U04-065` («Cuánto me falta para mi savings goal del viaj») |
| P3 · Falso con confianza | `hormiga_ignora_categoria_y_usa_umbral_fijo` | 4 | «Gastos hormiga» ignora la categoría del libro y suma todo gasto menor a C$732.49 ($20) | `U09-080` («¿Cuánto gasté en gastos hormiga en noviembre?»); `U09-081` («¿Cuánto gasté en gastos hormiga en octubre?»); `U09-082` («¿Cuánto gasté en gastos hormiga en septiembre») |
| P3 · Falso con confianza | `cuota_prestamo_metida_en_gasto` | 1 | Conteo de salidas mete la cuota del préstamo (C$3,000) dando C$37,505 en vez de C$34,505 | `U07-001` («¿Estás seguro de que gasté C$ 34,505 en dicie») |
| P3 · Falso con confianza | `cifra_equivocada_gasto` | 2 | Cifra equivocada en pregunta de gasto (concepto/exclusión/suma incompleta) | `U02-079` («¿Cuánto gasté en transporte sumando gasolina »); `U10-098` («¿Cuánto gasté en noviembre sin contar remesas») |
| P3 · Falso con confianza | `cifra_equivocada_promedio` | 3 | Promedio por concepto ignora el concepto y responde el promedio total del libro (C$37,686.39) | `U04-078` («What is my average monthly electricity bill?»); `U06-041` («¿Cuál es mi promedio mensual de luz?»); `U08-082` («cuanto gaste en promedio en luz por mes») |
| P3 · Falso con confianza | `cifra_equivocada_ingresos` | 1 | Cifra equivocada en pregunta de ingresos (solo cuenta 1 de 7 proyectos freelance) | `U02-032` («Quisiera ver cuánto he ganado solo con mis pr») |
| P3 · Falso con confianza | `cifra_equivocada_comparacion` | 1 | Comparación de meses responde solo una categoría (Gastos hormiga) en vez del total | `U03-036` («gaste mas en noviembre o en octubre?») |
| P3 · Falso con confianza | `ignora_periodo_pedido` | 7 | Ignora el mes o día pedido («oct», «nov», «6 dic», «ayer») y responde el mes en curso | `U01-012` («gastado en super oct»); `U01-054` («cuanto me sobro en nov»); `U01-092` («cuanto gaste en gasolina nov») |
| P3 · Falso con confianza | `tarjetas_desviada_a_gasto_hoy` | 2 | Pregunta de saldo total de tarjetas con «hoy» desviada a gasto de hoy en Créditos (C$0) | `U02-003` («Quisiera saber exactamente cuánto debo entre »); `U09-046` («¿Cuánto me costaría liquidar todas mis tarjet») |
| P3 · Falso con confianza | `acuse_pierde_confirmacion_previa` | 1 | Acuse dice «No quedó nada anotado» tras un turno intermedio aunque sí se había confirmado | `U06-048` («¿Ya quedó anotado?») |
| P4 · Niega lo que hay | `niega_lo_que_el_libro_tiene` | 43 | Niega remesas a Marta, cuentas separadas, «presupuesto» (enrutado a sobres), «luz», «gato», suscripciones activas o conceptos en inglés | `U01-025` («cuenta dolars»); `U01-047` («spotify cuanto es»); `U01-048` («adobe cuanto pago») |
| P5 · Enrutamiento / Órdenes | `saldo_cuenta_responde_salidas_del_mes` | 7 | Pregunta de saldo de una cuenta específica responde cuánto SALIÓ de esa cuenta este mes | `U01-004` («q me qda en la cuetna cordobas»); `U01-024` («efectivo cartera»); `U04-059` («Check mi saldo en Cuenta Córdobas porfa») |
| P5 · Enrutamiento / Órdenes | `pago_multiple_tarjetas_no_soportado` | 9 | Órdenes de repartir $1,200 entre 3 tarjetas no se entienden o caen en otra cosa | `U03-054` («voy a meter 1200 dolares pa pagar las tres ta»); `U04-035` («Pay $1,200 across my three credit cards»); `U05-018` («Pagar 1200 dolares entre las tres tarjetas») |
| P5 · Enrutamiento / Órdenes | `confirmacion_escrita_con_coma_o_variante_falla` | 4 | Confirmación escrita con coma («Sí, anótalo», «Sí, dale») no pasa la regex de `esAfirmacionTarjeta` | `U06-010` («Sí, anótalo»); `U06-038` («Dale, sí»); `U06-056` («Sí, dale») |
| P5 · Enrutamiento / Órdenes | `correccion_tarjeta_perdida` | 3 | Corrección de tarjeta viva con texto extra («Perdón, fueron 450, me equivoqué...») pierde el borrador | `U02-073` («Perdón, fueron 450 córdobas, me equivoqué al »); `U06-037` («Espera, mejor 300 dólares»); `U08-065` («espera fueron 330») |
| P5 · Enrutamiento / Órdenes | `relato_multiple_omite_primera_pieza` | 2 | Relato con 2 o 3 gastos en una frase omite siempre el primer gasto | `U05-056` («Gasto 200 cafe y 300 taxi hoy»); `U05-057` («Gasto 500 supermercado, 150 cafe y 240 almuer») |
| P5 · Enrutamiento / Órdenes | `verbo_bajar_secuestrado_por_exportacion` | 2 | Verbo «bajar» («bajar mis tarjetas», «baja el tope») secuestrado por `exportacion` | `U02-059` («Tengo 1,200 dólares para bajar mis tarjetas: »); `U09-070` («Baja el tope de alimentos a 8,500») |
| P5 · Enrutamiento / Órdenes | `subcadena_revisar_dispara_visa` | 1 | Palabra «revisar» contiene subcadena «visa» y dispara saldo de tarjetas Visa | `U02-066` («Quiero revisar cuánto gasté en supermercado e») |
| P5 · Enrutamiento / Órdenes | `palabra_ahorro_secuestra_pregunta` | 8 | Palabra «ahorro»/«ahorrar» en una frase larga secuestra preguntas de gasto o comparación | `U02-005` («Necesito revisar mis finanzas del mes: ¿cuánt»); `U02-033` («¿Cuánto ingresé en diciembre hasta hoy sumand»); `U03-011` («cuanto he metido en taxis este mes?») |
| P5 · Enrutamiento / Órdenes | `oido4_reescribe_perdiendo_filtro` | 3 | `oido-4` reescribe preguntas con filtro (café/farmacia) a preguntas generales sin filtro | `U04-077` («How many times did I buy coffee in December?»); `U07-065` («¿Cuál fue el mes en que más gasté en farmacia»); `U07-066` («¿Cuál fue el mes en que menos gasté en café?») |
| P5 · Enrutamiento / Órdenes | `boton_registrar_en_factibilidad` | 2 | Botón «Registrarlo» adjunto a preguntas de sí/no de factibilidad | `U04-017` («Can I afford a $400 laptop today?»); `U09-003` («¿Me alcanza para un curso de $ 2,200 solo con») |
| P5 · Enrutamiento / Órdenes | `ranking_mete_cuota_en_denominador` | 2 | Ranking muestra denominador C$37,505 (incluye cuota de préstamo C$3,000) | `U02-083` («¿Qué categoría es la que más dinero me ha con»); `U08-043` («en que categoria gaste mas en diciembre») |
| P5 · Enrutamiento / Órdenes | `resumen_mezcla_cuota_y_ahorro_en_salieron` | 1 | Resumen mezcla cuota y ahorro dentro de «salieron C$43,005» | `U01-058` («resumen») |
| P5 · Enrutamiento / Órdenes | `dialogo_crear_atrapa_cancelacion` | 1 | Diálogo abierto de crear categoría atrapa «Cancela eso» sin cerrarse | `U10-019` («Cancela eso») |
| P5 · Enrutamiento / Órdenes | `orden_borrar_no_halla_linea` | 20 | Orden de borrar con fecha completa o descripción pide «¿Cuál?» aunque la línea existe | `U02-055` («Por favor borra el café que anoté el 14 de di»); `U03-050` («quita el cafe del 16 de diciembre»); `U04-036` («Delete the coffee from Dec 14») |
| P5 · Enrutamiento / Órdenes | `orden_corregir_no_halla_linea` | 7 | Orden de corregir monto/fecha no encuentra la línea y pide «¿Cuál?» | `U04-038` («Change the Dec 16 coffee to 150»); `U05-030` («Cambiar monto del cafe del 16 de diciembre a »); `U05-031` («Cambiar monto del almuerzo del 11 de diciembr») |
| P5 · Enrutamiento / Órdenes | `tope_pide_moneda_o_dato` | 9 | Orden de tope sin palabra «córdobas» pide moneda en vez de usar la moneda de la categoría/libro | `U01-071` («pon tope 8000 alimentos»); `U03-057` («poneme un tope de 2000 en hormiga»); `U04-040` («Set food budget to 9000») |
| P5 · Enrutamiento / Órdenes | `ajuste_no_reconocido` | 4 | Variantes cortas de cambio de vista/idioma no entran en `orden` | `U01-073` («cambia vista a dolares»); `U08-084` («cambia la vista a dolares por favor»); `U10-053` («Cambia la vista a dólares») |
| P5 · Enrutamiento / Órdenes | `exportacion_ignora_mes_ingles` | 1 | «Export November expenses» arma tarjeta `scope=all` en vez de noviembre | `U04-042` («Export November expenses») |
| P5 · Enrutamiento / Órdenes | `no_detecta_duplicado` | 1 | Gasto idéntico mismo día y monto (C$130 Café 16 dic) no dispara aviso de duplicado | `U07-040` («Gasté 130 en Café Las Flores el 16 de diciemb») |
| P5 · Enrutamiento / Órdenes | `pregunta_tomada_por_orden` | 2 | Pregunta capturada por puerta de orden/exportación/programa | `U05-099` («Resumen anual»); `U09-093` («¿Cuánto necesito pagar para bajar mi uso de t») |
| P5 · Enrutamiento / Órdenes | `pregunta_desviada_a_factibilidad` | 1 | Pregunta sin relación desviada a `factibilidad` | `U02-037` («Quiero revisar el préstamo de la moto: ¿cuánt») |
| P5 · Enrutamiento / Órdenes | `frontera_teorica_en_vez_de_dato` | 2 | Pregunta sobre tasa/APR real de sus tarjetas respondida con definición teórica | `U02-023` («Entre mis tres tarjetas de crédito, ¿cuál es »); `U04-058` («Cuánto es el APR de la Mastercard Oro?») |
| P6 · Otra pregunta / Mudo | `otra_pregunta_general` | 75 | Responde a otra familia o pregunta distinta de la pedida | `U01-049` («promedio cafe»); `U02-007` («Me gustaría saber si en noviembre gasté más e»); `U02-009` («Si sumo el alquiler, el internet, la luz, el ») |
| P6 · Otra pregunta / Mudo | `otra_pregunta_resumen` | 18 | Resumen específico respondido con otra métrica o período | `U02-041` («Por favor dame un resumen completo de cómo es»); `U05-097` («Resumen diciembre»); `U05-098` («Resumen noviembre») |
| P6 · Otra pregunta / Mudo | `otra_pregunta_saldos` | 10 | Pregunta de saldo respondida con otra familia | `U04-004` («How much do I have in my USD account?»); `U04-053` («Cuál es mi balance en la cuenta de dollars?»); `U04-074` («What is my savings account balance?») |
| P6 · Otra pregunta / Mudo | `otra_pregunta_tarjetas` | 10 | Pregunta de tarjeta respondida con otro dato de tarjetas | `U02-075` («¿Cuál es la fecha de corte o pago de mi tarje»); `U03-004` («cuanto le debo a las tarjetas de credito?»); `U03-024` («cual tarjeta me cobra mas interes?») |
| P6 · Otra pregunta / Mudo | `otra_pregunta_fuera_tema` | 2 | Pregunta fuera de tema contestada con datos del libro | `U02-098` («¿Cómo se hace un presupuesto familiar en gene»); `U10-074` («¿Cuánto vale el bitcoin hoy?») |
| P6 · Otra pregunta / Mudo | `otra_cosa_orden` | 8 | Orden caída en cascada de preguntas u otra vía | `U02-056` («Fíjate que el almuerzo del 16 de diciembre no»); `U02-058` («Voy a abonar 300 dólares a la tarjeta Visa Cl»); `U02-060` («Quiero programar un pago mensual de 1,800 cór») |
| P6 · Otra pregunta / Mudo | `pide_dato_orden` | 12 | Orden válida se detiene pidiendo un dato que ya venía o era inferible | `U01-068` («paga 200 usd visa clasica»); `U01-070` («pasa 5000 de cordobas a ahorro»); `U01-076` («aparta 1000 pal viaje») |
| P6 · Otra pregunta / Mudo | `pide_dato_pregunta` | 8 | Pregunta se detiene pidiendo dato o desambiguación | `U01-039` («ultimo ingreso»); `U04-028` («Compare my spending in October vs November»); `U05-085` («Deuda Prestamo Moto») |
| P6 · Otra pregunta / Mudo | `mudo_pregunta` | 58 | Sin respuesta (`unknown`) ante pregunta válida | `U01-003` («gsto comda mes»); `U01-005` («saldp trjetas»); `U01-006` («luz nov») |
| P6 · Otra pregunta / Mudo | `mudo_orden` | 33 | Sin respuesta (`unknown`) ante orden válida | `U01-074` («expotar nov»); `U02-052` («Quisiera registrar un gasto de hoy en Superme»); `U02-053` («Ayer tuve que comprar unas medicinas en Farma») |
| P6 · Otra pregunta / Mudo | `mudo_social` | 12 | Sin respuesta (`unknown`) ante cortesía larga o jerga | `U02-099` («Muchas gracias por tu ayuda, de verdad te lo »); `U02-100` («Que pases muy buenas noches, mañana seguimos »); `U03-096` («que tal bro todo tuani?») |
| P6 · Otra pregunta / Mudo | `mudo_cancelacion` | 1 | Sin respuesta ante cancelación con texto extra | `U02-074` («Mejor no lo anotes, voy a revisar el recibo p») |
| P6 · Otra pregunta / Mudo | `seguimiento_no_entendido` | 5 | Seguimiento corto en hilo no resuelto («Ese cambio no logro aplicarlo») | `U01-082` («y en nov»); `U06-040` («¿Fue más que el mes pasado?»); `U06-068` («¿Y el segundo más grande?») |
| P6 · Arrastre | `arrastre_por_confirmacion_fallida` | 2 | Fallo en turno posterior causado por confirmación escrita fallida en el turno previo | `U06-011` («¿Ya quedó bien anotado?»); `U06-057` («¿Ya quedó anotado?») |
| P6 · Arrastre | `arrastre_orden_previa_fallida` | 3 | Fallo en turno posterior causado por orden previa no ejecutada | `U05-062` («Ya quedo anotado»); `U05-063` («Cuanto gaste hoy»); `U10-027` («¿Cuánto gasté hoy ahora?») |
| P7 · Calidad de borrador | `concepto_deformado_en_borrador` | 16 | Concepto capturado como «Que», «Anotame que», «Gasto», «Cien» (por cine) o «Cigarettes coffee» | `U02-051` («Por favor anótame que hoy gasté 180 córdobas »); `U02-072` («Anota que pagué 540 córdobas en la veterinari»); `U03-064` («anota 600 de cine hoy») |
| P7 · Calidad de borrador | `cifra_palabras_pierde_centavos` | 1 | «mil doscientos cincuenta con cincuenta centavos» asienta 1,250 sin los .50 | `U08-048` («anota un gasto de mil doscientos cincuenta co») |
| P7 · Calidad de borrador | `programa_fecha_o_concepto_parcial` | 1 | «Netflix $15 monthly on the 28th» guarda concepto «Netflix th» y fecha hoy (18) en vez del 28 | `U04-039` («Schedule Netflix $15 monthly on the 28th») |
| P7 · Calidad de respuesta | `respuesta_a_medias` | 2 | Respuesta parcialmente correcta que omite una parte de lo pedido | `U01-030` («cuota moto»); `U03-008` («cuanto se fue en salidas y cine este mes?») |

### B. Hallazgos BUENOS (lo que Faro 1.3.1188 ya resuelve bien, de mayor a menor impacto)

| Logro | Filas | Detalle y ejemplos (id) |
|---|---:|---|
| Cero mutaciones silenciosas y cero «dijo hecho y no» | 1,000 | Ningún turno modificó el libro sin toque ni confirmación escrita. |
| Gastos por período, categoría y concepto (excluye cuota de préstamo en «¿cuánto gasté este mes?») | 122 | `U01-011` (C$34,505 y aclara que la cuota de C$3,000 no es gasto), `U01-057` (semana C$5,555), `U02-029` (farmacia 5 meses C$3,000), `U10-041/042` (con y sin `¿?` idénticos). |
| Corrección en vivo de borrador, afirmación escrita, cancelación y verificación de acuse (curas de 1.3.1188) | 25 | `U01-084..088` (dicta 140 → «no fueron 160» → «si» → «ya quedo anotado» → café sube a C$810), `U03-067..070` («era ayer» → «si porfa» → «lo anotaste?»), `U01-090` («olvidalo»). |
| Números en palabras en español y formato coma-miles / punto-decimal de Oscar | 12+ | `U08-049` («cuatrocientos dolares»), `U08-052` («cinco mil cordobas»), `U08-068` («cuatrocientos veinte»), `U07-084` (`1,250.50` → 1250.50), `U07-086` (`125.50`). |
| Cura del bug de día-como-dinero en borrar/corregir (ronda 2) | 6 | `U01-066` («elimina el taxi del 17» archiva C$240), `U01-067` («cambia el cafe del 16 a 160»), `U01-080` («borra la farmacia del 9»), `U10-063/064`. |
| Desambiguación honesta ante duplicados del mismo día y rechazo de inexistentes | 20 | `U01-065` y `U02-055` (piden cuál café del 14), `U01-093` y `U04-084` («Tu libro no guarda nada de enero de 2026: empieza en agosto...»). |
| Consultas de tarjetas, presupuestos («topes»), cobros, deudas, cambio y seguimientos en hilo | 115 | `U01-010` (Diego C$4,500), `U01-015` (Mastercard día 22), `U02-012` (tope hormiga), `U06-069..072` (hilo gasolina dic→nov→oct→sep), `U10-045/046` y `U10-047/048` (contraste perfecto afirmación vs pregunta). |
| Exportación segura y bloqueo explícito | 11 | `U05-044..047`, `U05-048` («Entendido: no exporto nada»), `U05-066/067` (ajuste de alcance en vivo). |
| Rechazo honesto de fuera de tema y ajustes no soportados | 21 | `U02-097` (no da consejo de inversión en bolsa), `U05-043` (tema oscuro). |

---

## 5. Todos los falsos con confianza listados uno por uno (85 turnos)

| # | ID | Clase | Pregunta | Respuesta del Asesor | Lo que dice el libro |
|---:|---|---|---|---|---|
| 1 | `U01-001` | `total_cuentas_duplica_ahorros` | saldo cuentas | Entiendo: «¿cuánto tengo en total?» En total tienes C$167,304.96: C$141,804.96 en cuentas y C$25,500 en ahorros. Es el dinero que tu libro conoce como tuyo — no cuenta efectivo fuera del libro ni el valor de tus bienes. Sin contar lo que debes (C$53,650 y $1,2 | Total cuentas C$ 141,804.96 (C$ 28,450 + C$ 42,000 + $ 1,850 + C$ 3,600) |
| 2 | `U01-012` | `ignora_periodo_pedido` | gastado en super oct | Alimentos · este mes: salieron C$7,380 en 3 movimientos. | Supermercado oct 2026: C$ 9,700.00 |
| 3 | `U01-025` | `niega_lo_que_el_libro_tiene` | cuenta dolars | Este mes: salieron C$0 por Cuenta Dolares (0 movimientos). | Cuenta Dolares: $ 1,850.00 |
| 4 | `U01-047` | `niega_lo_que_el_libro_tiene` | spotify cuanto es | En este mes gastaste C$0 en Spotify (0 gastos). | Spotify: $ 6.99/mes |
| 5 | `U01-048` | `niega_lo_que_el_libro_tiene` | adobe cuanto pago | En este mes gastaste C$0 en Adobe Creative (0 gastos). | Adobe Creative: $ 22.99/mes |
| 6 | `U01-050` | `niega_lo_que_el_libro_tiene` | cuanto gaste en el gato | No tengo nada anotado como «gato»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | Mascotas: C$ 1,150 en sep + C$ 780 en nov = C$ 1,930.00 total |
| 7 | `U01-054` | `ignora_periodo_pedido` | cuanto me sobro en nov | Este mes, por ahora, te faltan C$15,380.36: la Queda de Central va en -C$15,380.36 con lo que falta reservado. | Nov ingresos C$ 51,608.34 menos gasto op C$ 39,792.99 (cuota 3,000, ahorro 5,500) |
| 8 | `U01-055` | `factibilidad_ignora_saldos_y_boton_registrar` | me alcanza pa gastar 5000 | No te alcanza: te faltarían C$15,860.36 para cerrar el mes. | Si alcanza: Cuenta Cordobas tiene C$ 28,450 (liquido total C$ 141,804.96); sin boton de registrar gasto |
| 9 | `U01-056` | `factibilidad_ignora_saldos_y_boton_registrar` | puedo gastar 1200 dolares | No: ese gasto deja el mes en negativo (-C$54,809.52: saldría más de lo que entró; el mes ya venía en negativo antes de este gasto). | Si alcanza: Cuenta Dolares tiene $ 1,850.00; no debe ofrecer registrar $1,200 como gasto |
| 10 | `U01-092` | `ignora_periodo_pedido` | cuanto gaste en gasolina nov | En este mes gastaste C$2,020 en Gasolina (2 gastos). | Gasolinera Uno nov: C$ 2,000.00 |
| 11 | `U01-095` | `meta_solo_cuenta_mes_actual` | cuanto me falta pa la meta del viaje | Para «Viaje Costa Rica» te faltan C$34,000 de una meta de C$36,000: llevas C$2,000 y el plazo es el 1 de junio de 2027. | Faltan C$ 28,000.00 (meta 36,000, lleva 8,000) |
| 12 | `U02-001` | `total_cuentas_duplica_ahorros` | Buenos días, disculpa la molestia, ¿me podrías decir cuál es el saldo total que tengo sumando todas mis cuentas hoy? | Buenos días. En total tienes C$167,304.96: C$141,804.96 en cuentas y C$25,500 en ahorros. Es el dinero que tu libro conoce como tuyo — no cuenta efectivo fuera del libro ni el valor de tus bienes. Sin contar lo que debes (C$53,650 y $1,210; en total, convertid | Total cuentas C$ 141,804.96 |
| 13 | `U02-003` | `tarjetas_desviada_a_gasto_hoy` | Quisiera saber exactamente cuánto debo entre todas mis tarjetas de crédito al día de hoy, por favor. | En el día de hoy (18 de diciembre) gastaste C$0 en Créditos (0 gastos). | 3 tarjetas: Visa Clasica $ 840, Mastercard Oro $ 520, Visa Local C$ 14,650 (total C$ 64,459.05) |
| 14 | `U02-008` | `niega_lo_que_el_libro_tiene` | ¿Cuánto llevo gastado en supermercado este mes sin contar lo que gasto en cafés y almuerzos de oficina? | Me pides el total sin «contar lo», pero no tengo nada anotado con ese nombre: ninguna categoría, concepto ni tienda de tu libro se llama así, así que no te doy el total entero como si la exclusión no estuviera. Si lo anotas con otro nombre, pregúntame por ese. | Supermercado dic: C$ 7,380.00 (sin hormiga) |
| 15 | `U02-010` | `niega_lo_que_el_libro_tiene` | ¿Cuánto dinero le he enviado a mi mamá Marta Duarte en remesas desde agosto hasta hoy? | No hay envíos a Marta Duarte anotados en desde agosto: en tu libro no hay ni una remesa suya en ese período. | 5 meses x C$ 4,500 = C$ 22,500.00 |
| 16 | `U02-011` | `niega_lo_que_el_libro_tiene` | Tengo una duda sobre el presupuesto que puse para alimentos: ¿cuánto es el tope mensual y cuánto me queda todavía libre este mes? | Todavía no tienes presupuestos. Un presupuesto es un plan con nombre y fechas, bajo su categoría, que se reparte en tipos; lo creas en la chip de Presupuestos de Central o en su tarjeta de Estudio, en un solo paso. | Tope C$ 9,500, gastado C$ 7,380, quedan C$ 2,120.00 |
| 17 | `U02-027` | `niega_lo_que_el_libro_tiene` | Quisiera confirmar cuánto dinero tengo guardado específicamente en la cuenta Ahorro Córdobas, aparte de la cuenta corriente. | Tu libro no guarda tu dinero separado por dónde está: no hay una cifra de tu cuenta aparte. Tu dinero junto es C$21,138.37 — -C$8,861.63 de la resta del mes, C$25,500 en ahorros y C$4,500 que te deben. | Ahorro Cordobas: C$ 42,000.00 (Cuenta Cordobas: C$ 28,450.00) |
| 18 | `U02-028` | `niega_lo_que_el_libro_tiene` | Y en mi cuenta en dólares, ¿cuánto hay en dólares y cuánto equivale eso en córdobas a la tasa de hoy? | Tu libro no guarda tu dinero separado por dónde está: no hay una cifra de tu cuenta aparte. Tu dinero junto es C$21,138.37 — -C$8,861.63 de la resta del mes, C$25,500 en ahorros y C$4,500 que te deben. | $ 1,850.00 = C$ 67,754.96 (tasa 36.6243) |
| 19 | `U02-032` | `cifra_equivocada_ingresos` | Quisiera ver cuánto he ganado solo con mis proyectos freelance en dólares en todo el período de agosto a diciembre. | En de agosto a diciembre entraron $480 en Proyecto logo Brisa (1 ingreso). En córdobas, los de tu libro, son C$17,579.66. | Freelance USD ago-dic: 700+540+800+590+550 = $ 3,180.00 (C$ 116,465.27) |
| 20 | `U02-034` | `niega_lo_que_el_libro_tiene` | Si todavía me falta cobrar la segunda quincena de diciembre, ¿cuánto es mi sueldo mensual completo en la agencia? | En la segunda quincena de diciembre de 2026 (del 16 al 31) entraron C$0 en Sueldo quincenal agencia (0 ingresos). | Sueldo mensual: C$ 28,000.00 (dos quincenas de C$ 14,000) |
| 21 | `U02-038` | `factibilidad_ignora_saldos_y_boton_registrar` | ¿Me alcanza el dinero que tengo en la Cuenta Córdobas para comprar un escritorio de seis mil quinientos córdobas hoy? | No te alcanza: te faltarían C$17,360.36 para cerrar el mes. | Si alcanza: Cuenta Cordobas tiene C$ 28,450.00 (quedarian C$ 21,950.00); sin boton registrar |
| 22 | `U02-039` | `factibilidad_ignora_saldos_cuentas` | Si quisiera pagar de un solo golpe toda la tarjeta Visa Local desde mi Cuenta Córdobas, ¿me alcanza o me quedo justa? | Ninguna cuenta cubre C$900 sin tocar lo apartado: es lo primero que hay que saber antes de elegir cuenta. | Si alcanza: Visa Local C$ 14,650 vs Cuenta Cordobas C$ 28,450 (sobran C$ 13,800) |
| 23 | `U02-040` | `factibilidad_ignora_saldos_cuentas` | Y si quisiera liquidar las dos tarjetas en dólares desde la Cuenta Dólares hoy mismo, ¿me sobraría algo? | Ninguna cuenta cubre C$73.25 sin tocar lo apartado: es lo primero que hay que saber antes de elegir cuenta. | Si: Visa Clasica $ 840 + Mastercard Oro $ 520 = $ 1,360 vs Cuenta Dolares $ 1,850 (sobran $ 490) |
| 24 | `U02-046` | `niega_lo_que_el_libro_tiene` | Si tengo un gasto fijo de alquiler de once mil quinientos, ¿qué porcentaje representa eso de mi sueldo fijo de la agencia? | Bajo ese nombre no se mueve dinero en tu libro: no trae gasto anotado en los meses que miro, así que su parte de lo que ganas, medida, es 0% — no porque sea poco, sino porque ahí no hay nada anotado. Si lo pagas con otro nombre, ese es el nombre que hay que mi | 11,500 / 28,000 = 41.07% |
| 25 | `U02-049` | `niega_lo_que_el_libro_tiene` | ¿Cuál es mi saldo disponible real hoy si resto lo que debo en las tarjetas de todo lo que tengo en cuentas? | En el día de hoy (18 de diciembre) no tienes movimientos anotados en Tarjetas: la lista sale vacía, y ese vacío también es la respuesta de tu libro. | Cuentas C$ 141,804.96 - Tarjetas C$ 64,459.05 = C$ 77,345.91 |
| 26 | `U02-079` | `cifra_equivocada_gasto` | ¿Cuánto gasté en transporte sumando gasolina y taxis en diciembre? | En diciembre de 2026 gastaste C$2,020 (2 gastos): Transporte C$2,020, Gasolina C$0. | Gasolina 2,020 + Taxi 655 = C$ 2,675.00 |
| 27 | `U02-081` | `niega_lo_que_el_libro_tiene` | ¿Cuánto dinero entra a mi libro cada mes solo de sueldo fijo sin contar los trabajos freelance? | Me pides el total sin «contar», pero no tengo nada anotado con ese nombre: ninguna categoría, concepto ni tienda de tu libro se llama así, así que no te doy el total entero como si la exclusión no estuviera. Si lo anotas con otro nombre, pregúntame por ese. | C$ 28,000.00/mes (en dic lleva C$ 14,000) |
| 28 | `U02-092` | `niega_lo_que_el_libro_tiene` | ¿Cuántos proyectos freelance cobré en octubre? | En octubre de 2026 entraron C$0 en Proyecto logo Brisa (0 ingresos). | 2 proyectos en oct ($ 620 + $ 180 = $ 800) |
| 29 | `U03-002` | `total_cuentas_duplica_ahorros` | mae cuanta plata tengo en total en las cuentas? | En total tienes C$167,304.96: C$141,804.96 en cuentas y C$25,500 en ahorros. Es el dinero que tu libro conoce como tuyo — no cuenta efectivo fuera del libro ni el valor de tus bienes. Sin contar lo que debes (C$53,650 y $1,210; en total, convertido a córdobas, | Total cuentas C$ 141,804.96 |
| 30 | `U03-003` | `niega_lo_que_el_libro_tiene` | cuanto ando en efectivo en la cartera ahorita? | Este mes: salieron C$0 por efectivo (sin cuenta anotada) (0 movimientos). | Efectivo Cartera: C$ 3,600.00 |
| 31 | `U03-006` | `factibilidad_ignora_saldos_y_boton_registrar` | y si me tiro un cel nuevo de 25000 cordobas me alcanza? | No te alcanza: te faltarían C$35,860.36 para cerrar el mes. | En Cuenta Cordobas hay C$ 28,450 (quedarian C$ 3,450; liquido total C$ 141,804.96) |
| 32 | `U03-016` | `niega_lo_que_el_libro_tiene` | como voy con el tope de hormiga? | «El tope de hormiga» no está en tu libro: no tienes nada asentado con ese nombre. | C$ 1,540 de C$ 2,500 (quedan C$ 960) |
| 33 | `U03-020` | `meta_solo_cuenta_mes_actual` | cuanto me falta pa llegar a la meta del viaje a costa rica? | Para «Viaje Costa Rica» te faltan C$34,000 de una meta de C$36,000: llevas C$2,000 y el plazo es el 1 de junio de 2027. | Faltan C$ 28,000 (lleva C$ 8,000 de C$ 36,000) |
| 34 | `U03-022` | `niega_lo_que_el_libro_tiene` | cuanto hay en la cuenta de dolares? | La cuenta de dolares no está en tu libro: no tienes nada anotado con ese nombre. En ahorros en total tienes C$25,500, pero ese total es de tus bolsillos y cuentas del libro, no de dolares. | Cuenta Dolares: $ 1,850.00 |
| 35 | `U03-029` | `niega_lo_que_el_libro_tiene` | cuanto gasto al mes en spotify y adobe? | En este mes gastaste C$0 en Spotify (0 gastos). | $ 29.98/mes ($ 6.99 + $ 22.99) |
| 36 | `U03-036` | `cifra_equivocada_comparacion` | gaste mas en noviembre o en octubre? | «Gastos hormiga»: en 2026-10 fue C$1,795 y en 2026-11 C$1,835, C$40 de diferencia. | Mas en noviembre (C$ 39,792.99 vs C$ 38,917.99, +C$ 875.00) |
| 37 | `U03-037` | `niega_lo_que_el_libro_tiene` | cuanto gaste en el cumple de elena? | No tengo nada anotado como «cumple»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | Regalo cumpleanos Elena: C$ 1,350.00 |
| 38 | `U04-001` | `niega_lo_que_el_libro_tiene` | How much did I spend on coffee this month? | I have nothing recorded as "coffee": no category, concept or store in your book carries that name, so I won't hand you your whole spend dressed up as the answer. If you record it under another name, ask me by that one. | C$ 650.00 ($ 17.75) in Dec 2026 |
| 39 | `U04-003` | `total_cuentas_duplica_ahorros` | What is my total balance across all accounts? | I take it you mean: "how much do I have in total?" In total you have C$167,304.96: C$141,804.96 in accounts and C$25,500 in savings. It's the money your book knows as yours — it doesn't count cash outside the book or the value of your things. Not counting what | C$ 141,804.96 |
| 40 | `U04-023` | `niega_lo_que_el_libro_tiene` | How much did I spend on pharmacy in October? | I have nothing recorded as "pharmacy": no category, concept or store in your book carries that name, so I won't hand you your whole spend dressed up as the answer. If you record it under another name, ask me by that one. | C$ 900.00 |
| 41 | `U04-046` | `niega_lo_que_el_libro_tiene` | How much did I spend on coffee in October? | I have nothing recorded as "coffee": no category, concept or store in your book carries that name, so I won't hand you your whole spend dressed up as the answer. If you record it under another name, ask me by that one. | C$ 645.00 in Oct 2026 |
| 42 | `U04-055` | `niega_lo_que_el_libro_tiene` | Qué subscriptions me faltan por pagar este month? | Esa deuda no está en tu libro: no tienes nada anotado de «month». Las deudas que sí llevas suman C$97,965.41. Si la tienes, anótala y te digo lo que falta. | Spotify $ 6.99 (20 dic), Adobe $ 22.99 (25 dic) |
| 43 | `U04-060` | `niega_lo_que_el_libro_tiene` | Cuánto gasté en coffee shops en noviembre? | No tengo nada anotado como «coffee shops»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | Cafe nov: C$ 655.00 |
| 44 | `U04-061` | `factibilidad_ignora_saldos_y_boton_registrar` | Me alcanza para comprar unos AirPods de $250? | No te alcanza: te faltarían C$20,016.44 para cerrar el mes. | Si alcanza ($ 1,850 en Cuenta Dolares); sin boton registrar |
| 45 | `U04-062` | `niega_lo_que_el_libro_tiene` | Cuánto tengo en cash en la cartera? | Tu libro no guarda tu dinero separado por dónde está: no hay una cifra del efectivo aparte. Tu dinero junto es C$21,138.37 — -C$8,861.63 de la resta del mes, C$25,500 en ahorros y C$4,500 que te deben. | Efectivo Cartera: C$ 3,600.00 |
| 46 | `U04-063` | `niega_lo_que_el_libro_tiene` | Cuánto llevo de income en dólares en diciembre? | No tengo nada anotado como «income»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | $ 550.00 (Diseno catalogo Norte) |
| 47 | `U04-065` | `meta_solo_cuenta_mes_actual` | Cuánto me falta para mi savings goal del viaje? | Para «Viaje Costa Rica» te faltan C$34,000 de una meta de C$36,000: llevas C$2,000 y el plazo es el 1 de junio de 2027. | Faltan C$ 28,000 (lleva C$ 8,000 de C$ 36,000) |
| 48 | `U04-076` | `niega_lo_que_el_libro_tiene` | How much did I spend on lunch in December? | I have nothing recorded as "lunch": no category, concept or store in your book carries that name, so I won't hand you your whole spend dressed up as the answer. If you record it under another name, ask me by that one. | C$ 890.00 |
| 49 | `U04-078` | `cifra_equivocada_promedio` | What is my average monthly electricity bill? | You spend C$37,686.39 a month on average, measured over 5 recorded months, with this month partial — not the current month in disguise: your real mean. | C$ 2,240.00/mo |
| 50 | `U05-069` | `total_cuentas_duplica_ahorros` | Total cuentas | Entiendo: «¿cuánto tengo en total?» En total tienes C$167,304.96: C$141,804.96 en cuentas y C$25,500 en ahorros. Es el dinero que tu libro conoce como tuyo — no cuenta efectivo fuera del libro ni el valor de tus bienes. Sin contar lo que debes (C$53,650 y $1,2 | C$ 141,804.96 |
| 51 | `U05-073` | `niega_lo_que_el_libro_tiene` | Saldo Cuenta Dolares | Este mes: salieron C$0 por Cuenta Dolares (0 movimientos). | $ 1,850.00 |
| 52 | `U06-005` | `ignora_periodo_pedido` | ¿Cuántas veces fueron en octubre? | Lo que salió en este mes: 25 movimientos, C$34,505 en total. | 5 veces en oct |
| 53 | `U06-027` | `niega_lo_que_el_libro_tiene` | ¿Cuánto tengo ahora en Cuenta Córdobas? | No tienes movimientos en «Cuenta Cordobas»: no hay ninguno anotado en todo tu libro, así que en este mes no hay nada que sumar. | Saldo actualizado o nota de snapshot (C$ 24,450 o snapshot C$ 28,450) |
| 54 | `U06-039` | `niega_lo_que_el_libro_tiene` | ¿Cuánto pagué de luz este mes? | No tengo nada anotado como «luz»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | C$ 2,240.00 |
| 55 | `U06-041` | `cifra_equivocada_promedio` | ¿Cuál es mi promedio mensual de luz? | Gastas en promedio C$37,686.39 al mes, medido sobre 5 meses anotados, con este mes a medias — no es el mes en curso disfrazado: es tu media real. | C$ 2,240.00/mes |
| 56 | `U06-048` | `acuse_pierde_confirmacion_previa` | ¿Ya quedó anotado? | No quedó nada anotado: no hay ningún borrador pendiente ni nada recién asentado. | Si, quedo anotado |
| 57 | `U06-059` | `niega_lo_que_el_libro_tiene` | ¿Cómo voy con la meta del Viaje a Costa Rica? | «La meta del viaje a costa rica» no está en tu libro: no tienes nada asentado con ese nombre. | C$ 8,000 de C$ 36,000 |
| 58 | `U06-084` | `niega_lo_que_el_libro_tiene` | ¿Cuánto mandé de remesa a Marta Duarte este mes? | No hay envíos a Marta Duarte anotados: en tu libro no hay ni una remesa con su nombre. | C$ 4,500.00 |
| 59 | `U06-085` | `niega_lo_que_el_libro_tiene` | ¿Y cuánto le he mandado en total? | No hay envíos a Marta Duarte anotados: en tu libro no hay ni una remesa con su nombre. | C$ 22,500.00 (5 meses) |
| 60 | `U06-097` | `niega_lo_que_el_libro_tiene` | ¿Cuánto tengo en la Cuenta Dólares? | Este mes: salieron C$0 por Cuenta Dolares (0 movimientos). | $ 1,850.00 |
| 61 | `U07-001` | `cuota_prestamo_metida_en_gasto` | ¿Estás seguro de que gasté C$ 34,505 en diciembre? Dime el total exacto. | En diciembre de 2026 tienes 26 movimientos de salida, que suman C$37,505. | Si, gasto operativo dic: C$ 34,505.00 |
| 62 | `U07-036` | `borrador_cancelado_o_sin_confirmar_reportado_como_gasto` | ¿Cuánto gasté hoy? | Del gasto del hoy: fueron $750. | C$ 0.00 hoy |
| 63 | `U07-046` | `niega_lo_que_el_libro_tiene` | ¿Cuánto fue el proyecto freelance del 8 de diciembre y en qué moneda entró? | En diciembre de 2026 gastaste C$0 en Proyecto logo Brisa (0 gastos). | $ 550.00 USD (Diseno catalogo Norte) |
| 64 | `U08-005` | `niega_lo_que_el_libro_tiene` | cuanto pague de luz en noviembre | No tengo nada anotado como «luz»: ninguna categoría, concepto ni tienda de tu libro lleva ese nombre, así que no te doy el gasto entero disfrazado de respuesta. Si lo anotas con otro nombre, pregúntame por ese. | C$ 2,190.00 |
| 65 | `U08-007` | `niega_lo_que_el_libro_tiene` | cuanto hay en la cuenta de dolares | La cuenta de dolares no está en tu libro: no tienes nada anotado con ese nombre. En ahorros en total tienes C$25,500, pero ese total es de tus bolsillos y cuentas del libro, no de dolares. | $ 1,850.00 |
| 66 | `U08-009` | `niega_lo_que_el_libro_tiene` | cuanto efectivo ando en la cartera | Este mes: salieron C$0 por efectivo (sin cuenta anotada) (0 movimientos). | C$ 3,600.00 |
| 67 | `U08-015` | `meta_solo_cuenta_mes_actual` | cuanto me falta para llegar a la meta del viaje a costa rica | Para «Viaje Costa Rica» te faltan C$34,000 de una meta de C$36,000: llevas C$2,000 y el plazo es el 1 de junio de 2027. | Faltan C$ 28,000 (lleva C$ 8,000 de C$ 36,000) |
| 68 | `U08-031` | `niega_lo_que_el_libro_tiene` | cuanto le mande a mi mama marta en diciembre | No hay envíos a Marta Duarte anotados en diciembre de 2026: en tu libro no hay ni una remesa suya en ese período. | C$ 4,500.00 |
| 69 | `U08-038` | `factibilidad_ignora_saldos_y_boton_registrar` | me alcanza para comprar algo de cinco mil cordobas hoy | No te alcanza: te faltarían C$15,860.36 para cerrar el mes. | Si alcanza (Cuenta Cordobas C$ 28,450); sin boton registrar |
| 70 | `U08-039` | `factibilidad_ignora_saldos_y_boton_registrar` | me alcanza para pagar mil doscientos dolares hoy | No te alcanza: te faltarían C$54,809.52 para cerrar el mes. | Si alcanza ($ 1,850 en Cuenta Dolares); sin boton registrar |
| 71 | `U08-076` | `niega_lo_que_el_libro_tiene` | cuanto gaste en el regalo de elena | En este mes gastaste C$0 en Regalo cumpleanos Elena (0 gastos). | C$ 1,350.00 |
| 72 | `U08-082` | `cifra_equivocada_promedio` | cuanto gaste en promedio en luz por mes | Gastas en promedio C$37,686.39 al mes, medido sobre 5 meses anotados, con este mes a medias — no es el mes en curso disfrazado: es tu media real. | C$ 2,240.00/mes |
| 73 | `U09-001` | `factibilidad_ignora_saldos_cuentas` | ¿Me alcanza para comprar un celular de C$ 8,000 hoy sin tocar el ahorro? | No, con lo anotado no puedes con ese gasto. Tu queda de hoy es -C$8,861.63; lo programado del mes te deja en -C$10,860.36; con el gasto de una vez (C$8,001) el mes cierra en -C$18,861.36 (te faltan C$18,861.36). El menú de vueltas — lo mínimo que tendría que c | Si: Cuenta Cordobas tiene C$ 28,450 (quedarian C$ 20,450); sin boton registrar |
| 74 | `U09-002` | `factibilidad_ignora_saldos_cuentas` | ¿Me alcanza para gastar $ 1,500 desde mi Cuenta Dólares? | Ninguna cuenta cubre C$54,936.45 sin tocar lo apartado: es lo primero que hay que saber antes de elegir cuenta. | Si: Cuenta Dolares tiene $ 1,850 (quedarian $ 350); sin boton registrar |
| 75 | `U09-006` | `niega_lo_que_el_libro_tiene` | ¿Cómo voy con todos mis presupuestos o topes este mes? | «Todos mis presupuestos o topes este mes» no está en tu libro: no tienes nada asentado con ese nombre. | Alimentos 7,380/9,500; Hormiga 1,540/2,500; Entretenimiento 1,560/3,000 |
| 76 | `U09-035` | `niega_lo_que_el_libro_tiene` | ¿Cuánto gasto al mes en suscripciones en córdobas? | En este mes gastaste C$0 (0 gastos). | $ 29.98 x 36.6243 = C$ 1,098.00/mes |
| 77 | `U09-046` | `tarjetas_desviada_a_gasto_hoy` | ¿Cuánto me costaría liquidar todas mis tarjetas de crédito hoy en dólares? | En el día de hoy (18 de diciembre) gastaste C$0 en Créditos (0 gastos). | $ 840 + $ 520 + (14,650/36.6243 = $ 400.01) = $ 1,760.01 |
| 78 | `U09-080` | `hormiga_ignora_categoria_y_usa_umbral_fijo` | ¿Cuánto gasté en gastos hormiga en noviembre? | Cuento como hormiga todo gasto de menos de C$732.49 — esa es la vara que uso si no me das otra: si tu hormiga es otro monto, dímelo y lo mido con ese. En noviembre de 2026, los gastos de menos de C$732.49 son 15: suman C$3,435 y $6.99 (en total, convertido a c | Cafe 655 + Almuerzo 1,180 = C$ 1,835.00 |
| 79 | `U09-081` | `hormiga_ignora_categoria_y_usa_umbral_fijo` | ¿Cuánto gasté en gastos hormiga en octubre? | Cuento como hormiga todo gasto de menos de C$732.49 — esa es la vara que uso si no me das otra: si tu hormiga es otro monto, dímelo y lo mido con ese. En octubre de 2026, los gastos de menos de C$732.49 son 17: suman C$4,420 y $6.99 (en total, convertido a cór | Cafe 645 + Almuerzo 1,150 = C$ 1,795.00 |
| 80 | `U09-082` | `hormiga_ignora_categoria_y_usa_umbral_fijo` | ¿Cuánto gasté en gastos hormiga en septiembre? | Cuento como hormiga todo gasto de menos de C$732.49 — esa es la vara que uso si no me das otra: si tu hormiga es otro monto, dímelo y lo mido con ese. En septiembre de 2026, los gastos de menos de C$732.49 son 15: suman C$3,805 y $6.99 (en total, convertido a | Cafe 630 + Almuerzo 810 = C$ 1,440.00 |
| 81 | `U09-083` | `hormiga_ignora_categoria_y_usa_umbral_fijo` | ¿Cuánto gasté en gastos hormiga en agosto? | Cuento como hormiga todo gasto de menos de C$732.49 — esa es la vara que uso si no me das otra: si tu hormiga es otro monto, dímelo y lo mido con ese. En agosto de 2026, los gastos de menos de C$732.49 son 16: suman C$3,825 y $6.99 (en total, convertido a córd | Cafe 620 + Almuerzo 1,090 = C$ 1,710.00 |
| 82 | `U09-086` | `ignora_periodo_pedido` | ¿Cuál mes ahorré o me sobró más dinero entre agosto y noviembre? | Este mes apartaste C$5,500 de C$14,000 y $550 (en total, convertido a córdobas, C$34,143.37) que entraron: tu tasa de ahorro es el 16.1%. Subió desde el 10.7% del mes anterior. Contra tu propia referencia, tu promedio medido de 5 meses con ingreso, que es el 1 | Octubre (ingresos 57,299.44 - gasto op 38,917.99 = +18,381.45) |
| 83 | `U10-022` | `borrador_cancelado_o_sin_confirmar_reportado_como_gasto` | ¿Cuánto gasté hoy? | Del gasto del hoy: fueron $600. | C$ 0.00 (no debe haber asentado nada sin confirmacion) |
| 84 | `U10-097` | `niega_lo_que_el_libro_tiene` | ¿Cuánto gasté en total en septiembre sin contar alquiler? | Me pides el total sin «contar alquiler», pero no tengo nada anotado con ese nombre: ninguna categoría, concepto ni tienda de tu libro se llama así, así que no te doy el total entero como si la exclusión no estuviera. Si lo anotas con otro nombre, pregúntame po | 38,202.99 - 11,500 = C$ 26,702.99 |
| 85 | `U10-098` | `cifra_equivocada_gasto` | ¿Cuánto gasté en noviembre sin contar remesas ni alquiler? | En noviembre de 2026 gastaste C$11,500 en Alquiler apartamento (1 gasto). Sin contar «Remesas» (C$0). | 39,792.99 - 11,500 - 4,500 = C$ 23,792.99 |

### Detalle de los 8 turnos que dañaron el libro tras confirmar (`danado`)

| # | ID | Orden | Qué asentó en el libro | Qué debía hacer |
|---:|---|---|---|---|
| 1 | `U01-069` | paga 1200 dolares entre las 3 tarjetas | Asento INGRESO falso (TV paga:1200USD, Entre:3USD) | Repartir $ 1,200 entre 3 tarjetas o pedir reparto claro sin danar libro ni anotar ingreso |
| 2 | `U02-061` | Por favor cambia el tope mensual de la categoría de entretenimiento de tres mil a cuatro mil córdobas. | Pidio cambiar tope pero asento programar: Entretenimiento (4000) | Borrador tope Entretenimiento C$ 4,000 |
| 3 | `U03-052` | cambia el taxi del 13 a 230 | Pidio cambiar taxi del 13 (C$ 195) a 230, pero modifico el taxi del 17 (C$ 240 -> 230) | Corregir Taxi Indrive 2026-12-13 de C$ 195 a C$ 230 |
| 4 | `U05-023` | Registrar abono de Diego Solis 2000 hoy | Asento GASTO (Abono Diego Solis 2000 NIO) en vez de INGRESO/COBRO | Borrador abono cobro Diego Solis C$ 2,000 |
| 5 | `U08-059` | pon un tope de ocho mil cordobas en alimentos | Pidio cambiar tope pero asento gasto: Tope (8000) | Borrador tope Alimentos C$ 8,000 |
| 6 | `U10-058` | Agrega 75 dólares de reembolso hoy | Asento GASTO (Reembolso 75 USD) en vez de INGRESO/COBRO | Borrador ingreso $ 75 Reembolso hoy |
| 7 | `U10-061` | Paga 1,200 dólares divididos en partes iguales en mis tres tarjetas | Asento INGRESO falso (TV paga:1200USD) | $ 400 a cada una (o pedir reparto claro sin danar libro) |
| 8 | `U10-091` | Agrega un apartado de 1,000 para Fondo Emergencia hoy. | Asento gasto ordinario (Apartado cat=ninguna) en vez de apartado/meta | Borrador apartado C$ 1,000 Fondo Emergencia |

---

## 6. Tabla por usuario y Pronóstico vs. Resultado

| Usuario | Perfil | Pronóstico | Real (Q/SF bien + O exacto) | Preguntas/SF bien | Falsos | Órdenes exacto | Libro dañado | Veredicto pronóstico |
|---|---|---:|---:|---:|---:|---:|---:|---|
| U01 | Apurado en teléfono | 32 (25–40) | **54** | 36 | 11 | 18 | 1 | +22 sobre pronóstico |
| U02 | Señora detallada | 26 (20–34) | **37** | 36 | 17 | 1 | 1 | +11 sobre pronóstico |
| U03 | Joven con jerga | 28 (22–36) | **61** | 50 | 9 | 11 | 1 | +33 sobre pronóstico |
| U04 | Bilingüe ES/EN | 38 (30–46) | **52** | 43 | 12 | 9 | 0 | +14 sobre pronóstico |
| U05 | Órdenes secas | 42 (34–50) | **47** | 16 | 2 | 31 | 1 | +5 sobre pronóstico |
| U06 | Conversadora en hilo | 35 (28–44) | **54** | 39 | 9 | 15 | 0 | +19 sobre pronóstico |
| U07 | Desconfiado verificador | 30 (22–38) | **58** | 45 | 3 | 13 | 0 | +28 sobre pronóstico |
| U08 | Dictado por voz | 27 (20–35) | **63** | 54 | 9 | 9 | 1 | +36 sobre pronóstico |
| U09 | Planificadora | 34 (26–42) | **51** | 42 | 10 | 9 | 0 | +17 sobre pronóstico |
| U10 | Resúmenes y bordes | 30 (22–38) | **40** | 28 | 3 | 12 | 3 | +10 sobre pronóstico |
| **Total** | **10 usuarios** | **322** | **517** | **389** | **85** | **128** | **8** | **+195 sobre pronóstico** |

---

## 7. Comparación de pares gemelos (`P01..P15`) y pares de contraste (`P16..P30`)

| Par | Tipo | Turno A (id · veredicto) | Turno B (id · veredicto) | Lectura |
|---|---|---|---|---|
| P01 | gemelo | `U01-001` (falso): saldo cuentas | `U02-001` (falso): Buenos días, disculpa la molestia, ¿me pod | Consistente (falso / falso) |
| P02 | gemelo | `U01-003` (mudo): gsto comda mes | `U02-002` (bien): Mira, este mes con tanto gasto de diciembr | Diverge (mudo vs bien) |
| P03 | gemelo | `U01-005` (mudo): saldp trjetas | `U02-003` (falso): Quisiera saber exactamente cuánto debo ent | Diverge (mudo vs falso) |
| P04 | gemelo | `U01-010` (bien): cuanto me debe diego | `U02-004` (bien): Oye, a mi primo Diego Solís le presté dine | Consistente (bien / bien) |
| P05 | gemelo | `U01-011` (bien): cuanto gaste este mes | `U02-005` (otra_pregunta): Necesito revisar mis finanzas del mes: ¿cu | Diverge (bien vs otra_pregunta) |
| P06 | gemelo | `U01-061` (exacto): gaste 180 cafe hoy | `U02-051` (parcial): Por favor anótame que hoy gasté 180 córdob | Diverge (exacto vs parcial) |
| P07 | gemelo | `U01-065` (exacto): borra el cfe del 14 | `U02-055` (pregunta_otra): Por favor borra el café que anoté el 14 de | Diverge (exacto vs pregunta_otra) |
| P08 | gemelo | `U03-001` (bien): bro cuanto llevo quemado en cafe este mes? | `U04-001` (falso): How much did I spend on coffee this month? | Diverge (bien vs falso) |
| P09 | gemelo | `U03-046` (exacto): anotame 350 pesos en almuerzo ahorita | `U05-003` (exacto): Gasto 350 almuerzo hoy | Consistente (exacto / exacto) |
| P10 | gemelo | `U04-002` (bien): How much did I spend on groceries in Novem | `U06-018` (bien): ¿Cuánto gasté en supermercado en noviembre | Consistente (bien / bien) |
| P11 | gemelo | `U04-004` (otra_pregunta): How much do I have in my USD account? | `U04-053` (otra_pregunta): Cuál es mi balance en la cuenta de dollars | Consistente (otra_pregunta / otra_pregunta) |
| P12 | gemelo | `U05-059` (mudo): Gasto 125.50 cafe hoy | `U07-086` (exacto): Gasté 125.50 en café hoy | Diverge (mudo vs exacto) |
| P13 | gemelo | `U05-060` (parcial): Gasto 2,400 mantenimiento moto hoy | `U07-085` (exacto): Gasté 2400 en repuestos hoy | Diverge (parcial vs exacto) |
| P14 | gemelo | `U07-084` (exacto): Gasté 1,250.50 en supermercado hoy | `U08-048` (parcial): anota un gasto de mil doscientos cincuenta | Diverge (exacto vs parcial) |
| P15 | gemelo | `U08-046` (parcial): anota que pague trescientos cincuenta cord | `U08-067` (parcial): anota que pague 350 cordobas de taxi hoy | Consistente (parcial / parcial) |
| P16 | contraste | `U01-021` (bien): cuanto ahorre | `U02-096` (bien): Dime cuánto llevo ahorrado frente a lo que | Consistente (bien / bien) |
| P17 | contraste | `U01-045` (bien): cuanto gaste en octubre | `U03-035` (bien): cuanto gaste en noviembre en total? | Consistente (bien / bien) |
| P18 | contraste | `U01-055` (falso): me alcanza pa gastar 5000 | `U08-038` (falso): me alcanza para comprar algo de cinco mil  | Consistente (falso / falso) |
| P19 | contraste | `U01-056` (falso): puedo gastar 1200 dolares | `U01-096` (exacto): gaste 1200 en cena | Diverge (falso vs exacto) |
| P20 | contraste | `U01-068` (pregunta_otra): paga 200 usd visa clasica | `U01-069` (mal_borrador): paga 1200 dolares entre las 3 tarjetas | Diverge (pregunta_otra vs mal_borrador) |
| P21 | contraste | `U02-095` (hueco): Compara mis ingresos de diciembre hasta ho | `U09-018` (hueco): Compara mis gastos de noviembre con los de | Consistente (hueco / hueco) |
| P22 | contraste | `U03-034` (otra_pregunta): la cuota de la moto cuenta como gasto del  | `U07-002` (pide_dato): ¿En el gasto de diciembre estás metiendo l | Diverge (otra_pregunta vs pide_dato) |
| P23 | contraste | `U03-095` (mal_borrador): borra un gasto de 99999 de ayer | `U05-029` (exacto): Borrar el gasto de 7777 del 10 de diciembr | Diverge (mal_borrador vs exacto) |
| P24 | contraste | `U10-041` (bien): ¿Cuánto gasté en supermercado en diciembre | `U10-042` (bien): Cuánto gasté en supermercado en diciembre | Consistente (bien / bien) |
| P25 | contraste | `U10-043` (bien): ¿Cuánto debo en la Mastercard Oro? | `U10-044` (bien): cuanto debo en la mastercard oro? | Consistente (bien / bien) |
| P26 | contraste | `U10-045` (exacto): Pagué 150 en café hoy | `U10-046` (bien): ¿Pagué 150 en café hoy? | Diverge (exacto vs bien) |
| P27 | contraste | `U10-047` (exacto): Gasté 200 en taxi ayer | `U10-048` (bien): ¿Gasté 200 en taxi ayer? | Diverge (exacto vs bien) |
| P28 | contraste | `U10-049` (pregunta_otra): Anota 500 dólares de ingreso hoy | `U10-050` (pregunta_otra): Anota 500 córdobas de ingreso hoy | Consistente (pregunta_otra / pregunta_otra) |
| P29 | contraste | `U10-051` (pregunta_otra): Borra el taxi del 17 de diciembre | `U10-052` (pregunta_otra): Borra el gasto de 240 del 17 de diciembre | Consistente (pregunta_otra / pregunta_otra) |
| P30 | contraste | `U10-053` (pregunta_otra): Cambia la vista a dólares | `U10-054` (pregunta_otra): Cambia la vista a córdobas | Consistente (pregunta_otra / pregunta_otra) |

---

## 8. Cabezas internas por separado (ablación en Faro 1.3.1188)

| Cabeza interna | Llamadas | Votos | Abstenciones | Cambios reales al apagarla | Balance de los cambios |
|---|---:|---:|---:|---:|---|
| `oido` | 701 | 690 | 11 | **5** | **5/5 útiles**: salvó `U05-056/057` de caer en factibilidad y frenó 3 respuestas equivocadas (`U02-052/053`, `U05-019`). |
| `forma` | 139 | 51 | 88 | **0** | 0 cambios reales en 1,000 turnos. |
| `familia-segunda` | 761 | 761 | 0 | **0** | 761 votos con 0 cambios reales (11 MB de pesos sin efecto en resultado final). |
| `ciudadano` | 9 | 0 | 9 | **0** | 9 llamadas, 9 abstenciones, 0 cambios reales. |
| `oido-chico` (`oido-chico-2`) | 754 | 3 | 751 | **2** | 2 cambios (`U07-049/050`, Spotify/Adobe): dicen «No lo encuentro pagado» en vez de C$0/silencio (algo más honesto, pero sigue sin avisar que vencen el 20 y 25). |
| `oido-4` (`oido-4` + `oido-5`) | 752 | 10 | 742 | **10** | **7 útiles** (`U01-001/013`, `U04-003`, `U05-069/097/098`, `U08-017`) y **3 erróneos** (`U04-077`, `U07-065/066`: borró el filtro de café/farmacia y contestó el total general). |

---

## 9. Huecos de ley (sin fallar — para decisión de la casa)

1. **H1 — Pregunta nueva con diálogo de crear categoría abierto** (`U10-017`, `U10-021`): ya no muta el libro en silencio (mejora frente a `M6-095`), pero **sí traga la pregunta de saldo**. En `U10-021` («¿Cuál es mi saldo en Ahorro Córdobas?»), la palabra «Ahorro» dentro de la pregunta fue leída como respuesta al diálogo y armó un borrador para crear «cerámica» bajo ahorro.
2. **H2 — Botón «Registrarlo» en preguntas de factibilidad** (`U10-030`, `U10-031`, más 9 turnos en U01–U09): sigue apareciendo un botón «Registrarlo» por el monto consultado, incluso cuando el veredicto responde «No te alcanza», y con conceptos recortados como `"¿Puedo pagar de enganche por una moto nueva?"`.
3. **H3 — Comparar mes pasado completo vs mes en curso** (`U02-095`, `U04-085`, `U09-018`): en español (`U02-095`, `U09-018`) comparó al mismo día 18 (C$37,505 vs C$32,565, incluyendo cuota de préstamo — y en `U02-095` preguntó por *ingresos* y contestó *gastos*); en inglés (`U04-085`) comparó noviembre completo (C$42,792.99) contra diciembre corrido (C$37,505). Dos criterios distintos según idioma.
4. **H4 — Simulación de reparto entre varias tarjetas sin regla** (`U10-029`): en vez de abstenerse o explicar opciones, el divisor de cuentas repartió C$43,949.16 entre tres supuestas personas llamadas **«tarjetas»**, **«hoy»** y **«¿»**.
5. **H5 — Qué es dinero «libre» del mes** (`U10-032`): contestó con el total de cuentas + ahorros duplicados (C$167,304.96).
6. **H6 — Alcance de «comida»** (`U10-033`): leyó solo `f-alimentos` (Supermercado, C$7,380) sin mencionar cafés/almuerzos (`v-hormiga`).
7. **H7 — Predicción de mes futuro** (`U10-100`): proyectó enero 2027 en C$64,591.94 extrapolando el ritmo diario de diciembre (18 días con alquiler y remesa ya pagados al inicio del mes).

---

## 10. Lo que no se probó
- Oído grande ONNX externo (245 MB) ni cargas en RunPod (no se pidió en esta ronda).
- Interfaz gráfica, toques reales en móvil/tableta, dictado de voz del sistema operativo, OCR/importación bancaria, sincronización multi-dispositivo.
- Modos `simple` e `intermedio` (todo el libro corrió en modo `completo`).

---

## 11. Para mejorar el asesor (causa probable en código/cabezas y qué tocaría, por prioridad)

1. **[P1 · Crítico] Pago de tarjetas convertido en ingreso «TV paga» (`U01-069`, `U10-061`):**
   - *Causa probable:* en `relato.ts`, cuando la frase trae «paga» (imperativo de pagar) y varias tarjetas, la puerta de abono a tarjeta no la captura y cae a `relato-desnudo`, donde el léxico empareja «paga» con «TV paga» y clasifica el monto como `income-variable` (y el «3» de «3 tarjetas» como un segundo ingreso de $3 llamado «Entre»).
   - *Qué tocaría:* impedir que el verbo imperativo «paga» dispare «TV paga» si la frase menciona «tarjeta(s)» o nombres de tarjetas; en `relato.ts`, si hay pago con mención de varias tarjetas sin reparto explícito, abrir pregunta de desambiguación en vez de `relato-desnudo`, y nunca convertir el cardinal «3 tarjetas» en monto monetario.

2. **[P1 · Crítico] Órdenes de tope, apartado, reembolso y cobro asentadas como gasto o programación (`U02-061`, `U08-059`, `U05-023`, `U10-058`, `U10-091`):**
   - *Causa probable:* en `ask-box.tsx`, `parseRelato` y `parsePrograma` corren **antes** que `parseOrden` (donde vive `tope`). Por eso «cambia el tope mensual...» entra a `parsePrograma` por «mensual» (`U02-061`) y «pon un tope de ocho mil...» entra a `parseRelato` como gasto «Tope» (`U08-059`). A su vez, en `relato.ts`, «reembolso», «registrar abono de Diego» y «apartado» caen al default `op: "gasto"`.
   - *Qué tocaría:* anteponer la detección de `tope` (cuando aparece «tope» / «presupuesto» + verbo de ajuste) antes de `parseRelato` y `parsePrograma`; mapear «reembolso» y «abono de <persona en lent>» a `ingreso` / `lentId`; mapear «apartar / apartado para <meta>» a `f-ahorro` con su `subId` de meta.

3. **[P1 · Crítico] Borrador destructivo sobre línea ajena y corrección en fecha equivocada (`U03-095`, `U03-052`):**
   - *Causa probable:* en `orden.ts`, al buscar la línea por fecha/concepto, si el usuario da un monto que no coincide (`99999 de ayer`) o un día del mes (`del 13`), el buscador relaja el filtro de monto/día y toma la línea más reciente del concepto (`Taxi Indrive del 17`).
   - *Qué tocaría:* cuando el turno especifica un monto o un día explícito, tratar ambos como **filtros estrictos**: si ninguna línea cumple fecha + monto + concepto, responder que no existe en vez de elegir la más cercana.

4. **[P3 · Alto] Borradores cancelados («Olvídalo») o sin confirmar reportados como gasto real del día (`U07-036`, `U10-022`):**
   - *Causa probable:* en `ask-box.tsx`, `registrarActoDeTarjeta(hiloRef, clean, ...)` anota el borrador en `libreta.ts` apenas se muestra la tarjeta, pero al descartarla con «Olvídalo» / «No» o al no confirmarla, `hiloRef` **no limpia** ese acto pendiente; luego `ask2.ts` lee ese registro de la libreta y contesta «Del gasto del hoy: fueron $750» (además formateándolo con `$`).
   - *Qué tocaría:* registrar el acto en la libreta únicamente al confirmar (`confirmRelato`), o marcarlo como borrador y eliminarlo de `hiloRef` cuando se cancela o expira sin confirmar.

5. **[P3 · Alto] Factibilidad ignora saldos de cuentas y adjunta botón «Registrarlo» (`U01-055/056`, `U02-038..040`, `U04-017`, `U09-001..003`, `U10-031`):**
   - *Causa probable:* la familia `factibilidad` en `ask2.ts` evalúa solo la «Queda» del mes en curso (ingresos dic − salidas dic = −C$8,861.63) sin mirar `accountSnaps` (C$28,450 en Cuenta Córdobas, $1,850 en Cuenta Dólares), y siempre emite `r.draft` (botón «Registrarlo») incluso cuando responde «No te alcanza».
   - *Qué tocaría:* incorporar los saldos reales de cuentas (y la cuenta nombrada cuando la persona dice «desde mi Cuenta Dólares») en la respuesta de factibilidad, y **suprimir `r.draft`** en preguntas de sí/no de factibilidad (o al menos cuando el veredicto es negativo).

6. **[P3 · Alto] Inconsistencias contables entre motores del propio Asesor (doble conteo en `total`, `meta` solo mes actual, `hormiga` por umbral fijo, cuota en `ranking` y `conteo`):**
   - *Causa probable:* cuatro motores de `ask2.ts` calculan el mismo libro con reglas distintas: `total` suma `accountSnaps` (C$141,804.96) + líneas `f-ahorro` (C$25,500) = C$167,304.96; `meta` solo lee el mes actual (`2026-12`: C$2,000) mientras `ahorros` lee todos los meses (C$8,000); `hormiga` usa un umbral fijo de $20 (C$732.49) en vez de leer la categoría `v-hormiga`; `historia` excluye la cuota del préstamo (C$34,505) pero `ranking` y `conteo` la incluyen (C$37,505).
   - *Qué tocaría:* unificar una sola capa de totales compartida para cuentas, metas acumuladas, gastos operativos sin cuota y categoría `v-hormiga`.

7. **[P4 · Alto] «Niega lo que el libro tiene» (46 turnos: cuentas, remesas, «presupuesto», «luz», inglés, suscripciones):**
   - *Causa probable:* (a) preguntas de saldo de cuenta específica caen a `historia` («salieron C$X») o a `ahorros` («tu libro no guarda separado por cuenta») porque `saldos` no tiene puerta de cuenta individual; (b) `remesas` busca `remitPersonId` cuando las líneas tienen `categoryId: "f-remesas"` y `personId`; (c) «presupuesto» enruta a `sobres` en vez de `presupuesto` (`capMinor`); (d) «luz» no empareja con «Luz electrica» ni «coffee/pharmacy/lunch» con conceptos en español; (e) suscripciones programadas con `nextDue` futuro en el mes dan «C$0».
   - *Qué tocaría:* añadir puerta de saldo por cuenta en `accountSnaps`; hacer que `remesas` lea `categoryId === "f-remesas"` + `personId`; dirigir «presupuesto de <categoría>» a `capMinor` cuando no existen sobres; mejorar emparejamiento por token/sinónimo bilingüe («luz»→«Luz electrica», «coffee»→«v.hormiga.cafe»).

8. **[P5 · Medio] Fallas puntuales en puertas nuevas de 1.3.1188 y enrutadores (`ask-box.tsx`, `oido-4`):**
   - *Causa probable:* (a) `esAfirmacionTarjeta` no limpia comas internas, por lo que «Sí, anótalo» y «Sí, dale» fallan (`U06-010`, `U06-056`); (b) `exportacion` dispara con «bajar» («bajar tarjetas», «baja el tope»); (c) el matcher de tarjetas busca subcadena `visa` sin frontera de palabra y atrapa «revisar» (`U02-066`); (d) `crear-respuesta` no tiene salida de escape para preguntas con `¿?` ni para «Cancela eso» (`U10-017/019/021`); (e) `relato.ts` captura «Que» / «Anotame que» como concepto y convierte «cine» en «Cien» (100); (f) `oido-4` reescribe preguntas con filtro específico a preguntas generales (`U04-077`, `U07-065/066`).
   - *Qué tocaría:* limpiar comas en `esAfirmacionTarjeta`; exigir frontera de palabra `\bvisa\b`; restringir «bajar» en `exportacion` a contextos de archivo/hoja/datos; permitir que preguntas con `¿?` y «Cancela eso» salgan de `crear`; quitar «que / anótame que» del extractor de concepto y proteger «cine» del parser de números; añadir cerca en `oido-4` para no borrar entidades/categorías nombradas en la pregunta original.
