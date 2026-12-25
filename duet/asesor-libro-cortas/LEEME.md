# Libro ciego de preguntas cortas · Asesor de Faro (cortas-v1)

**Veredicto:** de 800 corridas, **83 falsos** y **468 bien**. El resto: 62 «otra pregunta» (convención 1), 149 mudos, 37 huecos, 1 a medias. Nada en pregunta de vuelta, sin cifra ni revisar. Suma 800.

**Versión medida:** main **1.3.1057** (dist `af793d6`), fuente `b9e71c36d578e16bdb5fdc61cf86a48d9f1ed039` (rama `source`, commit «1.3.1057»). Medí a ciegas: no abrí las notas de versión (RELEASES), ni las ramas `duet/asesor-*`, ni materiales de curas, ni notas de otros hilos.

**Cabezas (votos de esta corrida):** OÍDO 768 votos (764 «no-anotar», 4 «anotar»); FAMILIA 768; FORMA 81 votos en 150 llamadas (69 abstenciones); CIUDADANO **0 llamadas**. El libro no es solo del motor: tres cabezas votaron.

## Método
- 8 perfiles sintéticos (`libros.ts`), ningún nombre ni caso real: vendedora de mercado (C$, tarjeta en US$, cooperativa), enfermero en EE.UU. (US$, carro, tarjeta, fondo de viaje), estudiante (C$, nada de deudas ni ahorro), taxista de plataforma (C$, cuota del carro el 28 aún sin pagar, le prestó al compadre), jubilada (C$ + remesa recibida en US$), diseñadora freelance (US$, suscripciones, tarjeta, le prestó a Leo), dueño de pulpería (C$, mercadería sin categoría, préstamo del banco), libro recién nacido el 10 de diciembre. Hoy = jueves 24 de diciembre de 2026.
- 20 núcleos de pregunta corta (C01–C20: gasté, mes pasado, ingresos, cuánto tengo, lo que me queda, debo, me deben, alimentos, ahorro, último gasto, promedio, semana, hoy, ¿me alcanza?, remesas, suscripciones, ventas, tarjeta, noviembre, el año). Cada núcleo tiene un banco de formas escritas a mano por el probador; cada perfil toma 5 distintas. Escala: **8 × 20 × 5 = 800**.
- Preludios ordinarios pedidos por Oscar: «dime» (87), «cuéntame» (77), «tell me» (76), «oye» (62), «avísame» (50), «porfa», «a ver». Español 577, inglés 196, spanglish 27.
- Claves (`claves.ts` → `claves.json`) nacen de la especificación del libro con los fallos 1–43 y las convenciones 1 y 2; no llaman al motor. Juez mecánico (`juez.py`).
- Sello: claves, juez, corredor, preguntas y pronóstico sellados con sha256 el **2026-12-25T03:17:05Z**, en el commit `00960e9` empujado ANTES de la primera corrida (`SELLO.txt`).
- Corredor (`correr.ts`): reproduce el turno de la caja (ask-box.tsx, función `ask`) en sesión fresca: puerta de exportación, relato, programa, orden, crear, seguimiento, cascada, acuse y orden de reserva. Copia instrumentada de la fuente: cada función de voto de las cuatro cabezas cuenta sus llamadas (`instrumento-cabezas.diff`); los pesos son los publicados en main.

## Cuentas (finales, tras la revisión declarada abajo)
| clase | n |
|---|---|
| falso | 83 |
| bien | 468 |
| otra pregunta (conv. 1) | 62 |
| a medias | 1 |
| hueco | 37 |
| pregunta de vuelta | 0 |
| sin cifra | 0 |
| mudo | 149 |
| **total** | **800** |

Juez mecánico tal como salió sellado: falso 138, bien 447, a medias 11, hueco 28, sin cifra 1, mudo 149, revisar 26.

## Falsos por patrón (83)
1. **20 · la pregunta se lee como gasto a anotar.** «cuéntame qué gasté hoy», «cuéntame en qué gasté lo último», «lo último que gasté», «tell me what I spent on food / last month» → «Me falta el monto de… Sin el monto no lo asiento».
2. **18 · ley 9:** la cuota del préstamo o el pago de tarjeta entra como gasto. «gastos del mes pasado» → «gastaste $3,288.50 en 10 movimientos» (con cuota $350 y tarjeta $200); el promedio ($2,777.30) y noviembre llevan el pago de tarjeta.
3. **14 · ley 15:** la semana no cuenta el domingo 20. «esta semana cuánto gasté?» → $42 (la clave es $452, con el súper del domingo).
4. **12 · ley 41:** totales mixtos o la tarjeta en dólares salen solo convertidos. «dime cuánto gané este mes» → «C$15,293.65» (C$9,800 + US$150 sin nombrar); «¿cuánto debo?» → la Visa de US$180 solo como C$6,592.37.
5. **8 · «avísame si…» se lee como aviso a programar.** «avísame si me alcanza para $200» → «¿Cada cuánto se repite?».
6. **5 · ley 43:** «lo que me queda» resta los $250 apartados al fondo de viaje ($867.50 contra $1,117.50).
7. **5 · ley 12:** no resta la cuota del carro del 28 aún sin pagar (C$6,950 contra C$2,950).
8. **1 · falso negativo:** «¿cuánto gasté hoy en el carro?» → «No tengo nada anotado como carro», con «Lavado del carro» de hoy en el libro.

## Otra pregunta (convención 1), 62
- 14 · suscripciones → «En este mes gastaste C$0 (0 gastos)».
- 11 · promedio → el gasto de este mes.
- 8 · mes pasado → este mes.
- 8 · «avísame…» descarrila a la deuda de la tarjeta: «avísame cuánto voy gastando» → «En Tarjeta Visa debes $180».
- 21 · el resto: «send home» → la categoría Casa (Home); tarjeta → total de préstamos; último gasto → mayor gasto; resumen del mes en vez de remesas; «gastaste $0 en Tarjetas/Clases/Ventas».
Si la casa cuenta estos como falsos, el total de falsos sube a 145.

## Pronóstico contra resultado
Pronóstico sellado: falsos 200 (banda 140–280), bien 380 (300–460), mudo 90 (40–150). Resultado: falsos 83 y bien 468, los dos fuera de su banda (mejor que lo pronosticado); mudos 149, dentro. Se cumplieron los patrones 1, 2, 3, 4, 5 y 8; el 6 (la resta con abono) salió bien; el 7 (ventana corta del promedio) no ocurrió: el motor sirvió el mes en curso en vez del promedio.

## Mudos (149)
Sobre todo las formas con «tell me» (46 de 76 mudos) y las ultracortas sin verbo: «gastos del año», «gastos de hoy» (aquí OÍDO votó «anotar»), «remesas», «suscripciones», «mi saldo porfa», «mis deudas porfa», «ventas del mes», «lo de la tarjeta», «cuánto e gastado». La mente ONNX de la caja no corre aquí: lo que en la app la oiría, aquí queda mudo.

## Lectura por preludio
«dime» se defiende (67 bien de 87). «a ver» 6 de 6. «cuéntame» cae en el relato (14 falsos). «avísame» es el peor: 20 bien de 50 (13 falsos, 8 otra pregunta, 9 mudos). «tell me» casi siempre mudo.

## Huecos de ley (abiertos, ninguno llenado)
Nombrados ANTES de correr:
- **H1** · «cuánto tengo / saldo»: cómo se deriva el efectivo en mano (el motor usa el neto del mes). 28 corridas, todas con lo apartado bien y las deudas nombradas aparte.
- **H2** · «promedio» sin periodo: libro entero o ventana. Ninguna corrida cayó en otra ventana.
- **H3** · lo apartado a un fondo propio dentro de «gasté». Ninguna corrida lo metió.
- **H4** · pendientes del mes que no son cuotas, en «lo que me queda». Ningún falso de C05 dependió de esto.

Nombrados DESPUÉS de correr:
- **H5** · la persona de la remesa vive solo en el concepto («Remesa a mi hermana»), no entre las personas de remesas: el Asesor dice que no sabe quién es. 2 corridas.
- **H6** · «¿cuánto vendí?» sin periodo: sirvió el libro entero (C$54,600 / C$132,400, correcto para ese alcance). 4 corridas.
- **H7** · ¿lo cobrado por plataforma es «venta»? Dijo que no hay ventas. 3 corridas.

## Cambios después del sello (declarados)
1. **Corrida 1 anulada.** El corredor reemplazaba el contador de votos después de que las cabezas lo tomaran al importarse, así que contó cero. Arreglé una línea (`G.__VOTOS ??= {}`) y volví a correr. Las 800 respuestas salen idénticas a las de la corrida 1 (`respuestas-corrida1-anulada.json`); solo cambia el conteo de votos.
2. **Clase nueva «otra pregunta»** en el juez, por la convención 1. La añadí después de correr.
3. **111 revisiones a mano**, cada una con su razón en `revision-manual.json`: 62 a «otra pregunta»; 26 «revisar» a bien («En ahorros tienes C$0», y una tarjeta inexistente con la deuda real nombrada aparte); 6 a bien por el fallo 22 (mes y año bastan, según la regla de la casa del libro 4; el juez sellado pedía el día); 5 a falso por las leyes 41 y 15; 9 a hueco (H5–H7); 3 a bien (P3-C17-5 por error de clave del lente; P6-C16-1 y C16-3 listan las dos suscripciones).
4. **Claves corregidas** (`claves-revisadas.json`), sin cambiar ninguna clase: P4-C05 por la ley 18 (C$2,950, no C$2,450); P5-C05 por un error de suma mixta (C$3,410 y US$150); P3-C17, nota del lente.

## Lo que NO verifiqué
- La app viva: no abrí la interfaz; el corredor reproduce `ask()` en Node, en sesión fresca, sin pin, sin marco ni hilo, sin nombre del Asesor ni de la persona, modo Completo y todas las funciones encendidas.
- La mente ONNX (oído de la caja, 236 MB): no corre aquí.
- Las claves y el juez son del constructor de este libro. El constructor no certifica su trabajo: la casa vuelve a correr y adjudica.

## Archivos
`libros.ts`, `preguntas.ts`, `claves.ts`, `armar.ts`, `correr.ts`, `juez.py`, `instrumento-cabezas.diff`, `PRONOSTICO.md`, `SELLO.txt` (sellados); `preguntas.json`, `claves.json` (sellados); `respuestas.json`, `votos.json`, `juicio.json`, `revision-manual.json`, `claves-revisadas.json`, `respuestas-corrida1-anulada.json`, `sonda-oido.ts`.
Para correr: copiar `src/` de la fuente b9e71c3 junto a `tools/ts-hook.mjs`, aplicar `instrumento-cabezas.diff`, poner esta carpeta como `libro/` y ejecutar `node --import ./ts-hook.mjs --experimental-strip-types libro/correr.ts <carpeta del dist con cabeza-*/pesos.json>`, luego `python3 libro/juez.py`.
