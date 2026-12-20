# Contrafactuales de Faro · tajadas 1 a 3 (duet/contrafactual)

Módulo autocontenido que responde preguntas de «si hubiera…», «si no hubiera…» y «si dejo de…» sobre el libro de movimientos, en ocho formas. Calcula y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca crea borradores, nunca modifica el libro ni la entrada**. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada (`Linea`, `Opciones`, `Tasa`) y de salida (`Resultado`: `calculado`, `falta_dato`, `no_es_contrafactual`, `forma_no_reconocida`). |
| `fechas.ts` | Aritmética de fechas en días UTC. No lee el reloj. |
| `frase.ts` | Lectura de la frase: normalización, idioma, marcas (afirmativa, negada, cese), montos y monedas, porcentaje, horas, tarifa, frecuencia, periodo, horizonte, nombre de cuenta, cláusula del supuesto y sus marcas. |
| `libro.ts` | Lectura del libro: copia de lectura, filtros por tipo/fecha/cuenta, sumas, conversión solo con tasas dadas, signo de cada tipo sobre el saldo. |
| `comun.ts` | Piezas comunes: contexto, formato, faltantes, cifra real, cuenta y saldo. *(tajada 2)* |
| `contrafactual.ts` | La boca del módulo: `responderContrafactual(libro, pregunta, { hoy, tasas })`, el reparto entre formas y las formas 1 a 4. Exporta también `contarCuotas`. |
| `negado.ts` | Forma 5, el hecho que no ocurrió. *(tajada 2)* |
| `cese.ts` | Forma 6, el cese. *(tajada 2)* |
| `categoria.ts` | Forma 7, el hecho negado por categoría y periodo. *(tajada 3)* |
| `deuda.ts` | Forma 8, el abono contrafactual a una deuda. *(tajada 3)* |
| `libro-prueba.ts` | El libro sintético de las pruebas nuevas: el de la tajada 1 más gimnasio y café (forma 6), un préstamo y una compra (forma 5), restaurantes en Chase y una tarjeta Visa (tajada 3). |
| `contrafactual.test.ts` | Las 52 pruebas de la tajada 1, con su propio libro. Dos cambios, explicados en «Qué cambió». |
| `negado-cese.test.ts` | 41 pruebas: formas 5 y 6, sus especímenes, cercas y fronteras (2 del arreglo del cese, 1 del fallo 5/7). *(tajada 2)* |
| `leyes-casa.test.ts` | 8 pruebas de las respuestas de la casa: «pesos», remesa con dirección, base de la forma 4. *(tajada 2)* |
| `tajada3.test.ts` | 25 pruebas: formas 7 y 8, sus especímenes, cercas y la frontera con la forma 5. *(tajada 3)* |
| `frase.test.ts` | 7 pruebas de las piezas de lectura y de fechas (tajada 1, sin cambios). |
| `contexto.test.ts` | 14 pruebas del campo de contexto de la casa, traídas sin cambios del toque de la v2. |
| `toque-v3.test.ts` | 13 pruebas del toque de la v3: contexto en la forma 7, clítica, sobrante en el resumen, dos deudas, regla de la remesa. |
| `PRONOSTICO-toque-contexto.md` | Pronóstico del toque del contexto en la v2 (traído con la fusión). |
| `PRONOSTICO-toque-v3.md` | Pronóstico del toque de la v3, en su propio commit antes de correr. |

Uso:

```ts
import { responderContrafactual } from './duet/contrafactual/contrafactual.ts';
const r = responderContrafactual(libro, 'Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?', { hoy: '2026-12-19' });
// r.estado === 'calculado' → r.hipotetica, r.real, r.diferencia, r.periodo, r.supuesto, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato' → r.faltantes: [{ dato: 'hecho' | 'gasto' | 'historial' | 'tasa' | 'cuenta' | 'periodo' | …, detalle }]
```

## Qué cambió en la tajada 2 (rama duet/contrafactual-v2)

- **Formas nuevas:** 5 (el hecho que no ocurrió) en `negado.ts` y 6 (el cese) en `cese.ts`.
- **Piezas movidas:** lo común de las formas pasó de `contrafactual.ts` a `comun.ts` (contexto, formato, faltantes, cifra real, cuenta y saldo). La forma 2 usa ahora esas piezas; su cálculo no cambió.
- **`frase.ts`:** marcas negada y de cese, cláusula del supuesto, marcas de búsqueda, horizonte de la forma 6.
- **`libro.ts`:** la línea leída guarda la nota; signo de `remesa_recibida`, `remesa_enviada` y `remesa` sin dirección.
- **`tipos.ts`:** tipos `remesa_recibida` y `remesa_enviada`; formas `hecho_negado` y `cese`; faltantes `hecho`, `gasto`, `historial`.
- **Las 59 pruebas de la tajada 1 siguen verdes** (52 en `contrafactual.test.ts`, 7 en `frase.test.ts`). Cambié dos cosas en `contrafactual.test.ts`, y nada más:
  1. **Un dato del libro de prueba, no una expectativa:** la línea `remesa` de Chase pasa a `remesa_recibida`. Con la ley de la remesa, una `remesa` sin dirección ya no tiene signo y el saldo de Chase no se podría calcular; con la dirección, el saldo sigue siendo 4,150 y las 8 expectativas de la forma 2 quedan como estaban.
  2. **Una expectativa sí cambió (aprobado por la casa el 19 dic):** la prueba «contrafactual negativo queda fuera de la tajada» esperaba `forma_no_reconocida` para «Si no hubiera gastado en comida rápida…» y «If I hadn't bought coffee…». El encargo de la tajada 2 mete esas frases en la forma 5, así que ahora la prueba espera la forma 5 con el hecho como faltante (ninguna línea casa). Es la única expectativa tocada; si la casa prefiere otra salida para esas dos frases, se cambia ahí.
- **«Pesos»** queda como en la tajada 1 (ley de la casa, abajo).

## Toque de la v3 (19 dic): el contexto restaurado y las fricciones del asiento

### Qué se perdió entre la v2 y la v3, y cómo se restauró

- **Qué pasó:** la v3 salió de la v2 en el commit `627973e` (el arreglo del cese). El toque del contexto llegó después a la v2 (`f1a27ad` pronóstico, `0f6cb50` código) y no pasó a la v3. Lo dije al entregar el toque de la v2, pero no lo traje; la v3 quedó sin `ContextoCasa`, y en el asiento el préstamo a Carlos (filas ES14 y EN14) volvió a pedir el punto de medida.
- **Cómo se restauró:** fusión de la v2 en la v3 (commit `a3a82d2`), sin reescribir historia. Conflictos en `contrafactual.ts` (el reparto ahora pasa por `repartir` y `conAvisos` de la v2, con la forma 8 en su lugar) y en este LEEME (reescrito aquí). `ContextoCasa`, `monedaPorOmision` solo sobre montos sin moneda, la guarda de una sola moneda en todo el libro y el `puntoDeMedida` quedan exactos como se verificaron en la v2; `contexto.test.ts` entra sin cambiar ni una línea.
- **Cableado nuevo:** la forma 7 usa el punto de medida cuando la frase calla (cuenta, o lo ahorrado o gastado). La forma 8 recibe la moneda por omisión por el mismo camino que las formas 1 a 3.

### La forma del campo

```ts
// en Opciones, opcional:
contexto?: {
  monedaPorOmision?: string;                                   // p. ej. 'USD'
  puntoDeMedida?: { cuenta: string } | { medida: 'ahorro' | 'gasto' };
}
```

- **`monedaPorOmision`**: se aplica solo a un monto de la frase **sin moneda** («guardado 50 mensual», «a 15 la hora»), y solo si **todas** las líneas legibles del libro están en esa moneda. Si el libro trae otra moneda, no se usa y sigue faltando la moneda. «Pesos» no es un monto sin moneda: queda como `PESOS` y, sin tasa, falta la tasa (ley de la casa). Sirve en las formas 1, 2, 3 y 8, y en el monto de la forma 5.
- **`puntoDeMedida`**: se usa solo cuando la frase no dice dónde medir. Con `{ cuenta }`, en las formas 2, 5 y 7 la cuenta se busca en el libro como si la frase la nombrara (si no está o casa con varias, falta la cuenta y se nombra). Con `{ medida: 'ahorro' | 'gasto' }`, en las formas 5 y 7. Una cuenta o un verbo de ahorro/gasto en la frase mandan sobre el contexto.
- **Todo uso del contexto se declara** en `declaraciones` («se usó …, la moneda por omisión que dio la casa», «se usó el punto de medida que dio la casa: Chase»). Sin `contexto`, el módulo se comporta igual que antes del toque.

### Las cuatro fricciones del asiento

1. **Clítica antepuesta en las formas afirmativas:** «si le/les/lo/la/los/las/me/te/se/nos hubiera…» abre la marca («Si le hubiera abonado 200 dólares más a la Visa…»). Las formas negadas ya admitían una clítica («si no le hubiera…») y quedan como estaban. Ni las afirmativas ni las negadas admiten dos clíticas seguidas («si se lo hubiera…»): queda como hueco.
2. **Sobrante en el resumen de la forma 8:** cuando el abono pasa de la deuda, el resumen dice «Deberías 0.00 USD en Visa y sobrarían 150.00 USD» / «You would owe 0.00 USD on Visa, with 150.00 USD left over». El sobrante sigue también en `supuesto.sobrante` y en las declaraciones.
3. **Dos deudas nombradas:** si ninguna deuda casa con todas las marcas a la vez, se mira marca por marca. Dos o más deudas del libro nombradas → `falta_dato: deuda` de ambigüedad, con las dos («¿A cuál iría el abono?»). Si una marca no casa con ninguna deuda → «no está en el libro» para esa, nombrando también las que sí están. Una deuda de dos palabras («Visa Oro») sigue casando entera, como antes.
4. **Regla estricta de la remesa (fallo de la casa):**
   - El mes pegado al nombre del hecho («la remesa de noviembre», «la de este mes», «del mes pasado», «November's remittance», «the remittance for last month») es un **nombre**: se busca en la **nota** de la línea (en español o en inglés), nunca en su fecha.
   - «En noviembre», «in November», «el mes pasado» sueltos siguen siendo **periodo**: filtran por la fecha.
   - Sin nota que nombre el mes: `falta_dato: hecho` con **las dos lecturas**: como nombre (ninguna nota dice «diciembre», con «el mes en curso» o «el mes pasado» cuando la frase lo dijo así) y por la fecha (la línea de ese mes que sería, o cuántas casan). Nunca se pasa en silencio a la fecha.
   - El sustantivo del tipo («remesa», «envío», «giro», «remittance», «transfer») ya lo dice el verbo, así que no se exige en la nota.
   - Quedan fuera de la regla los giros de fecha: «a partir de noviembre», «principios de», «el mes de», «15 de noviembre».
   - Solo la forma 5 aplica esta regla; la forma 7 es de gasto y no la trae.

### Pronóstico contra lo medido

- **Pronóstico** (commit `b253eec`, antes de tocar el código): 133 pruebas de la v3 verdes y 0 expectativas movidas; 14 del contexto verdes sin cambios; 13 nuevas verdes; 160 de 160.
- **Tras la fusión, antes de lo demás:** 147 de 147 (133 + 14).
- **Corrida 1 con todo:** 158 de 160. Fallaron 2 pruebas nuevas de la remesa («November's remittance» y «sin nota que nombre el mes»). Causa: error mío en el lector nuevo del mes como nombre, las barras de dos expresiones regulares quedaron dobladas y nunca casaban. El fallo era del código, no de la prueba.
- **Cura:** corregí las barras en `frase.ts`; las pruebas no cambiaron.
- **Corrida 2:** 160 de 160; 0 expectativas anteriores movidas; `tsc` estricto, 0 errores.

## Fallo de la casa del 19 dic sobre la frontera 5/7 (aplicado en la v3)

- **La regla:** sin monto en la frase, si las marcas señalan **exactamente un** hecho asentado, la forma 5 lo niega, como antes. Si nombran **una clase** de líneas de gasto (más de una), manda la forma 7, y su dato faltante es el periodo (`falta_dato: periodo`, con cuántas líneas nombra la clase). Con cero líneas sigue la forma 5 («falta el hecho»). Con verbos que no son de gasto (prestar, enviar…) y varias líneas, la forma 5 sigue preguntando cuál, porque la forma 7 es solo de gasto.
- **Expectativas cambiadas, bajo la enmienda del contrato (2):**
  1. `negado-cese.test.ts` (tajada 2): «marcas que casan con varias líneas → ambiguo, las nombra todas» esperaba forma 5 con faltante `hecho`; ahora espera forma 7 con faltante `periodo`. Marcado en la prueba.
  2. `tajada3.test.ts` (tajada 3): «sin monto y sin periodo sigue en la forma 5» esperaba forma 5; ahora espera forma 7 con faltante `periodo`, en los dos idiomas. Marcado en la prueba.
- **Pruebas nuevas (3):** varias líneas que no son de gasto siguen en la forma 5; exactamente un hecho sin monto ni periodo va a la forma 5 y lo niega; el faltante de la forma 7 no dobla la palabra del periodo.
- **Detalle corregido:** el faltante de la forma 7 decía «en en diciembre» (la palabra del periodo doblada); ahora cita el trozo de la frase entre comillas: «en el periodo «en diciembre» (del … al …)».
- **El resto de las expectativas no se movió:** 131 de las 133 pruebas pasan sin cambio de lo que esperan.

## Qué cambió en la tajada 3 (rama duet/contrafactual-v3)

- **Formas nuevas:** 7 (el hecho negado por categoría y periodo) en `categoria.ts` y 8 (el abono contrafactual a una deuda) en `deuda.ts`. `negado.ts` reparte a la forma 7; `contrafactual.ts` reparte a la forma 8.
- **`frase.ts`:** un mes nombrado fija el periodo («en noviembre», «in November», «en noviembre de 2025»: el mes más reciente que ya empezó, o el del año dado); periodos que no se pueden fijar («en las vacaciones», «over the holidays») se reconocen para nombrarlos como faltantes; las marcas casan también singular con plural español («restaurantes» ↔ «restaurante»).
- **`tipos.ts`:** formas `categoria_negada` y `abono_deuda`; faltante `deuda`.
- **Trae el arreglo del 19 dic** de la v2 (el cese nombra primero el gasto que falta), porque la v3 sale de la v2.
- **Pruebas anteriores:** en la entrega de la tajada 3, las 107 siguieron verdes sin mover expectativas. El fallo 5/7 movió después una de la tajada 2 (ver arriba).

## Arreglo del 19 dic (pedido por la casa tras aprobar la tajada 2)

- **Qué cambió:** en la forma 6, si ninguna línea de gasto del libro, en ninguna fecha, casa con la categoría, el resultado nombra primero el gasto que falta («El libro no trae ningún gasto de «zapatos», en ninguna fecha») y después el periodo o el historial que también falten. Antes, con un libro corto, salía solo el historial. Si la categoría sí tiene líneas pero ninguna en la ventana, sigue como estaba: falta el gasto de la ventana, con sus fechas.
- **Pruebas nuevas:** 2 en `negado-cese.test.ts` (categoría sin líneas con libro corto → `['gasto', 'historial']`; categoría con líneas solo fuera de la ventana → `['gasto']`).
- **Expectativas movidas por el arreglo: ninguna.** La prueba «el libro no trae ese gasto → lo dice» sigue esperando `['gasto']` y el nombre «zapatos»; solo cambió el texto del detalle, que la prueba no fija palabra por palabra.

## Las ocho formas, como las calcula el módulo

1. **Ahorro periódico** (`ahorro_periodico`). Cuota × número de cuotas en el periodo. Real comparable: suma de líneas `ahorro` del periodo (hasta hoy).
2. **Depósito único a una cuenta nombrada** (`deposito_unico`). Saldo de la cuenta según el libro + depósito (convertido con tasa dada si hace falta). Real comparable: ese saldo.
3. **Ingreso hipotético** (`ingreso_hipotetico`). Horas × tarifa. Con «ahorrado»: ahorro real desde el inicio del trabajo hasta el fin de la frase + lo ganado de más. Con «ganado/earned»: ingresos reales del periodo + lo ganado de más.
4. **Porcentaje de los ingresos** (`porcentaje_ingresos`). Porcentaje × suma de líneas `ingreso` del periodo. Real comparable: gasto o ahorro del periodo, según el verbo de la pregunta.
5. **El hecho que no ocurrió** (`hecho_negado`). *(tajada 2)* El verbo dice qué tipo de línea buscar (prestar → `préstamo`; comprar, gastar → `gasto`; pagar → `gasto` o `abono`; abonar → `abono`; enviar, mandar → `remesa_enviada` o `remesa`). Las marcas son el monto (y su moneda), las palabras de contenido de la cláusula (persona, cosa) y el periodo si la frase lo trae; las palabras se buscan en la cuenta/destino y en la nota de la línea. Debe casar **exactamente una** línea hasta hoy; con ninguna o con varias, `falta_dato: hecho` nombra las marcas y, si son varias, las líneas. Luego se mide donde la pregunta dice:
   - **cuenta nombrada**: saldo según el libro + el monto del hecho (la línea negada cuenta como salida porque el verbo lo dice). Si el hecho está asentado en otra cuenta, `falta_dato: cuenta`.
   - **ahorrado/saved**: ahorro real desde la fecha del hecho hasta hoy + el monto del hecho.
   - **gastado/spent**: gasto real desde la fecha del hecho hasta hoy − el monto del hecho (si el hecho es gasto).
   - ninguno de los tres: `falta_dato: cuenta`.
6. **El cese** (`cese`). *(tajada 2)* «Si dejo de / dejara de» + gastar, pagar, comprar, pedir; «if I stop / stopped» + spending, paying, buying, ordering, getting, purchasing; «if I quit / give up / cut out» + la cosa. Tasa = gasto de líneas `gasto` cuya cuenta/destino o nota contiene las marcas, en la **ventana de los tres meses completos antes del mes de hoy**, declarada en `supuesto.ventana` y en `declaraciones`. Proyección = tasa por mes × meses («en tres meses», «al mes», «en un año»), o tasa diaria de la ventana × días («en dos semanas», «a fin de año», «a fin de mes»). Real comparable: el gasto de la ventana (la base de la tasa). Sin intereses, sin inflación, sin supuestos de precio.

7. **El hecho negado por categoría y periodo** (`categoria_negada`). *(tajada 3)* Frase negada con verbo de gasto (gastar, comprar, pagar), **sin monto** y con un periodo. El conjunto negado son las líneas `gasto` del periodo (hasta hoy) cuya cuenta/destino o nota contiene las marcas de la categoría. Se mide donde la pregunta dice:
   - **cuenta nombrada**: saldo según el libro + la suma del conjunto. Si alguna línea del conjunto está asentada en otra cuenta, `falta_dato: cuenta` con cuántas y dónde.
   - **ahorrado/saved**: ahorro real desde el inicio del periodo hasta hoy + la suma del conjunto.
   - **gastado/spent**: gasto real desde el inicio del periodo hasta hoy − la suma del conjunto.
   Sin líneas en el periodo → `falta_dato: hecho` con la categoría y el periodo. Periodo nombrado que no se fija en fechas → `falta_dato: periodo` con el trozo de la frase.
   **Frontera con la forma 5 (asentada por la casa):** con monto en la frase manda la forma 5; sin monto, con categoría y periodo, manda la 7. Sin monto y sin periodo (fallo del 19 dic): exactamente una línea → forma 5; una clase de líneas de gasto → forma 7 con el periodo como faltante; ninguna → forma 5, falta el hecho.
8. **El abono contrafactual a una deuda** (`abono_deuda`). *(tajada 3)* Contrafactual afirmativo con verbo de pago (abonar, pagar, amortizar, pay, put, apply) y palabra de deuda (tarjeta, deuda, préstamo, crédito, card, debt, loan, balance) o pregunta por lo que se debe («debería», «owe»). Deuda de hoy = líneas `deuda` − líneas `abono` que nombran la deuda en su cuenta/destino o nota, hasta hoy. Deuda hipotética = max(0, deuda de hoy − abono). Si el abono pasa de la deuda, la deuda queda en cero y el sobrante se declara (`supuesto.sobrante`). **Sin intereses**, declarado: el libro no trae tasas y la fecha del abono no cambia la cifra. Deuda que no está en el libro, que casa con varias deudas, o cuya cuenta trae líneas de otro tipo → `falta_dato: deuda`.

Orden del reparto: cese en pasado («si hubiera dejado de…») → `forma_no_reconocida`; cese → forma 6; negada → forma 7 si no trae monto y trae periodo con verbo de gasto, o si sin monto ni periodo las marcas nombran varias líneas de gasto; si no, forma 5; abono a una deuda → forma 8; tarifa por hora o «tiempo extra/overtime» → forma 3; porcentaje → forma 4; frecuencia → forma 1; monto con verbo de depósito o mención de cuenta → forma 2; si no, `forma_no_reconocida`. Sin ninguna marca → `no_es_contrafactual`; ahí queda el plan futuro genérico («si guardo $50 al mes»), que es territorio de otra pieza de la app.

## Las cercas y dónde se prueban

| Cerca | Cómo se cumple | Prueba |
|---|---|---|
| No asienta ni modifica | Funciones puras; el libro se lee a una copia; el resultado es dato plano. | «no modifica la entrada» (tajadas 1 y 2), «no asienta» |
| No inventa datos | Cada factor ausente sale en `faltantes` (monto, moneda, horas, tarifa, periodo, cuenta, tasa, base, saldo, hecho, gasto, historial); varios a la vez se nombran todos. | cercas y faltas de cada forma |
| Nunca elige en silencio (formas 5, 7 y 8) | Varias líneas casan → `falta_dato: hecho` con la lista; ninguna → con las marcas; en la 7, líneas en otra cuenta → `falta_dato: cuenta`; en la 8, varias deudas → `falta_dato: deuda`. | «varias líneas», «ninguna línea casa», «el monto desempata», «otra cuenta», «dos deudas» |
| Monedas | Solo se usa una tasa exacta `de → a` dada en `opciones.tasas`; nunca se invierte ni se encadena. «Pesos» queda como `PESOS` y nunca se vuelve otra moneda (ley de la casa, abajo). | especímenes 2, moto sin tasa, «tasa al revés», tarifa en córdobas, ingresos y gasto en dos monedas |
| Periodo | Sale de la frase. Formas 1 y 4 sin periodo usan el mes en curso hasta hoy y lo declaran; forma 3 y forma 6 lo piden; «hasta ahora/hoy» sin inicio lo pide. La ventana de la forma 6 se declara siempre. `hoy` es parámetro obligatorio. | «sin periodo», «sin horizonte», «hoy es parámetro», «no lee el reloj» |
| Ninguna tasa de gasto inventada (forma 6) | La tasa sale solo de líneas asentadas; si no hay, `falta_dato: gasto` (nombrado primero si la categoría no tiene ninguna línea en el libro); si el libro no cubre la ventana, `falta_dato: historial`. | «el libro no trae ese gasto», «gasto antes que historial», «no cubre la ventana» |
| Bilingüe | Español e inglés, con y sin signos; la marca afirmativa admite una clítica antepuesta. | 40 corridas de especímenes (10 especímenes × 2 idiomas × con/sin signos) y variantes |
| Deuda nunca negativa (forma 8) | Piso en cero; el sobrante se declara. | «el abono pasa de la deuda» |
| Cifra real junto a la hipotética | `real` (con `mide` y `lineas`) y `diferencia` cuando las dos existen en la misma moneda (en la forma 6 la real es la base de la tasa y no hay diferencia). | todas las formas |

## Leyes de la casa aplicadas (respuestas del 19 dic)

- **«Pesos»**: nunca se convierte en la moneda de la cuenta por sí solo, porque eso sería una conversión silenciosa uno a uno. Queda como `PESOS` y, sin una tasa dada `PESOS → moneda`, el resultado es `falta_dato: tasa` con el par exacto (p. ej. `PESOS→USD`). Esto vale aunque la cuenta esté en un peso (MXN): falta `PESOS→MXN`. No se pregunta la moneda: la persona ya dijo pesos. En la forma 5, un monto en pesos solo casa con líneas en `PESOS`.
- **Remesa (supuesto actualizado)**: el signo sale de la dirección. El módulo acepta `remesa_recibida` (suma) y `remesa_enviada` (resta); el adaptador de la casa hace el mapeo desde los tipos de la app. Una línea `remesa` sin dirección no tiene signo: si está en la cuenta, `falta_dato: saldo`.
- **Base de la forma 4**: solo líneas `ingreso`; ventas y remesas quedan fuera, declarado en cada resultado.

## Decisiones de forma (mías, no leyes de la casa)

- **Signo sobre el saldo**: `ingreso`, `venta`, `remesa_recibida`, `ahorro` suman; `gasto`, `abono`, `remesa_enviada` restan; `remesa` sin dirección, `deuda` y `préstamo` no tienen signo → `falta_dato: saldo` (salvo la línea negada de la forma 5, cuyo signo da el verbo).
- **Saldo de apertura**: el libro no trae uno; se supone que la cuenta empezó en cero, declarado.
- **«$» es dólar.** «C$» y «córdobas» son NIO.
- **Una cifra sin moneda** es `falta_dato: moneda`; no se toma la moneda del libro.
- **Cuotas (forma 1)**: en `desde`, `desde + 1 paso`, … mientras no pasen de `hasta`. Quincenal = paso de 15 días; «cada dos semanas/biweekly» = 14 días.
- **«A fin de mes»** = del 1 al último día del mes en curso; **«la semana pasada»** = lunes a domingo anterior; **«los últimos N meses»** = desde (hoy − N meses + 1 día) hasta hoy.
- **«La vez pasada»** (forma 2) = fecha de la última línea de esa cuenta; sin intereses no cambia la cifra.
- **Forma 3, ahorro**: todo lo ganado de más se supone guardado; sin impuestos ni recargo.
- **Forma 4**: si los ingresos vienen en varias monedas, se suman en la más frecuente (empate: orden alfabético) con tasas dadas.
- **Forma 5, marcas**: todas las palabras de contenido deben aparecer (palabra entera, se admite plural en -s/-es) en la cuenta/destino o la nota; sin traducción ni sinónimos («motorcycle» casa solo si la nota lo dice).
- **Forma 5, «ahorrado»**: el monto del hecho se supone ahorrado desde su fecha.
- **Forma 6, ventana**: «los últimos tres meses completos del libro» se lee como los tres meses de calendario antes del mes de hoy; el libro debe tener alguna línea en o antes del primer día de la ventana, si no, `falta_dato: historial`.
- **Forma 6, horizonte por fecha** («a fin de año»): cuenta los días de mañana a la fecha, con la tasa diaria de la ventana.
- **Forma 6, «tendría»** se lee como lo que dejarías de gastar, no como un saldo (declarado).
- **Forma 7, cuenta nombrada:** todas las líneas negadas deben estar asentadas en esa cuenta; si no, se pregunta (no se reparten en silencio).
- **Forma 8, qué es la deuda:** solo líneas `deuda` (suben) y `abono` (bajan); otra línea en la cuenta de la deuda (un gasto con tarjeta, por ejemplo) hace preguntar, porque el libro no dice si sube lo que se debe.
- **Forma 8, el sobrante:** si el abono pasa de la deuda, el sobrante no se asigna a nada (ni saldo a favor ni ahorro), solo se declara.
- **Líneas ilegibles** (fecha, monto o moneda inválidos) quedan fuera de toda cifra y se cuentan en `declaraciones`.

## Supuestos sobre los datos de entrada

- `fecha`: cadena que empieza por `AAAA-MM-DD`; solo se leen los 10 primeros caracteres.
- `monto`: número; se toma su valor absoluto y el signo lo da el tipo.
- `moneda`: código (`USD`, `NIO`, `MXN`…); se aceptan alias («$», «C$», «córdobas», «pesos»).
- `tipo`: los ocho del encargo más `remesa_recibida` y `remesa_enviada`; «préstamo» y «prestamo» valen igual.
- `cuenta`: texto libre; se casa sin mayúsculas, sin acentos y sin palabras genéricas («cuenta», «banco», «account», «bank»).
- `nota`: texto libre; **en la tajada 2 sí se lee**, para las marcas de las formas 5 a 8. No hay campo de categoría: la categoría se busca en cuenta/destino y nota. En la forma 5, el mes como nombre se busca solo en la nota.
- `contexto` (opcional): moneda por omisión y punto de medida, como se describe en el toque de la v3.

## Huecos: dónde no conozco la ley de la casa

Cada uno está aislado en un solo lugar del código.

**Del encargo de la tajada 2**

1. **Cuenta de origen en la forma 5**: el libro tiene un solo campo «cuenta o destino». Si el préstamo está asentado con destino «Carlos», no sé de qué cuenta salió y se pregunta. ¿El adaptador dará la cuenta de origen?
2. **Ventana de la forma 6**: ¿«completos del libro» son los tres meses antes del mes de hoy (lo que hace) o los tres últimos meses completos que el libro trae, aunque sean más viejos?
3. **«Tendría a fin de año» en la forma 6**: ¿lo dejado de gastar (lo que hace) o el saldo total más eso?
4. **Cese en pasado** («si hubiera dejado de gastar en café») queda fuera. ¿Es forma 5 por categoría, forma 6 hacia atrás, o una forma nueva?
5. **Verbos de cese**: solo gastar, pagar, comprar, pedir (y sus equivalentes en inglés). «Dejar de ir al gimnasio» queda fuera.

**De la tajada 3**

6. **Forma 7 con líneas repartidas entre cuentas**: hoy se pregunta. ¿Devuelve la casa a la cuenta nombrada solo las suyas?
7. **Forma 8, gastos con tarjeta**: ¿una línea `gasto` asentada en la cuenta de la tarjeta sube la deuda? Hoy hace preguntar.
8. **Forma 8, sobrante**: ¿el sobrante de un abono que pasa la deuda debe aparecer como saldo a favor?
9. **Mes nombrado sin año**: se toma el más reciente que ya empezó (en diciembre, «en noviembre» es el de este año; «en enero» también; «en marzo del año que viene» no se lee).

**Del toque del contexto y del toque de la v3**

10. **«Cuenta de ahorro X»**: el lector toma «de ahorro» como tipo de cuenta y lee el nombre desde X; una cuenta llamada «Ahorro Demo», nombrada así en español, se lee como «demo». Viene de la tajada 1.
11. **Punto de medida en otras formas**: lo usan las formas 2, 5 y 7. ¿Lo necesita alguna más?
12. **Dos clíticas seguidas** («si se lo hubiera…», «si no se lo hubiera…»): no abren la marca.
13. **Mes como nombre fuera de la forma 5**: la forma 7 no lo trae. ¿Lo quiere la casa en otras formas?
14. **«El mes en curso» en la falta de la remesa**: lo leí como el mes que la frase llama «este mes», buscado como nombre en la nota, frente al mes de la fecha de la línea. Si la casa quiso otra cosa, cambia la frase del faltante.

**Que siguen abiertos de la tajada 1**

15. ¿Qué mide «cuánto hubiera tenido» en la forma 1: lo apartado (lo que hace) o el saldo total + lo apartado?
16. ¿Se puede usar la inversa de una tasa dada? (Hoy no.)
17. ¿El periodo por omisión es el mes en curso hasta hoy o hasta fin de mes?
18. ¿«Quincenal» es cada 15 días (lo que hace) o los días 15 y último?
19. En la forma 3 con «ahorrado», ¿todo lo ganado de más cuenta como ahorro?
20. Ahorro periódico con cuenta nombrada: hoy se ignora la cuenta.
21. Números en palabras: solo para horas, «últimos N meses/semanas» y horizontes (uno a veinte); no para montos.

Respondidos por la casa el 19 dic: la regla estricta de la remesa (mes como nombre en la nota, nunca en la fecha); «pesos» (nunca se convierte solo; sin tasa, falta la tasa), el signo de la remesa, la base de la forma 4, la frontera 5/7 sin monto ni periodo (un hecho → forma 5; una clase → forma 7, falta el periodo), y la expectativa cambiada del contrafactual negativo (se queda; la cláusula del contrato quedó enmendada: una expectativa vieja cambia solo cuando un encargo posterior mete la forma en alcance expresamente, marcado en la prueba y en el LEEME).

## Lo que no verifiqué

- No corrí el módulo contra el banco de la casa ni contra preguntas reales; solo contra el libro sintético de las pruebas.
- No lo conecté a los tipos reales de la app ni al Asesor; no toqué `src/` ni ningún archivo existente.
- No leí los bancos ni el libro de la familia contrafactual de la rama `source` (`regla50-familias/`), para no ajustarme a ellos; no comprobé si las formas 5 y 6 dan lo mismo que esa familia.
- Probé solo con Node 22.24.0 y tsx 4.23.16 en Linux.

## Cómo correr las pruebas

Desde la raíz del repo (no hace falta `package.json`; `npx` baja tsx a su caché sin tocar el repo):

```
npx tsx --test --test-reporter=spec "duet/contrafactual/*.test.ts"
```

También corren sin tsx, con el despojo de tipos de Node 22:

```
node --experimental-strip-types --test "duet/contrafactual/*.test.ts"
```

Revisión de tipos que hice aparte (TypeScript 5, modo estricto y sin variables sin usar, instalado fuera del repo; salida vacía, código 0):

```
tsc --noEmit --strict --noUnusedLocals --target es2022 --module nodenext --moduleResolution nodenext --allowImportingTsExtensions --skipLibCheck --types node duet/contrafactual/*.ts
```

### Salida completa (Node v22.24.0, tsx v4.23.16)

```
▶ contexto · moneda por omisión
  ✔ libro de una sola moneda: el monto sin moneda la toma, y se declara (8.195225ms)
  ✔ en inglés y sin signos, igual (0.982762ms)
  ✔ libro de dos monedas: no se usa, sigue faltando la moneda (0.407388ms)
  ✔ libro de una sola moneda distinta: no se usa (0.185892ms)
  ✔ «pesos» no es un monto sin moneda: sigue faltando la tasa PESOS→USD (3.876445ms)
  ✔ sin contexto, igual que antes del toque (1.44955ms)
  ✔ forma 3: la tarifa sin moneda toma la de la casa (1.302034ms)
✔ contexto · moneda por omisión (17.333139ms)
▶ contexto · punto de medida
  ✔ forma 2: la frase no dice la cuenta, se usa la de la casa, y se declara (1.885663ms)
  ✔ forma 2 en inglés (0.736067ms)
  ✔ la cuenta del contexto no está en el libro: falta la cuenta, y se nombra (0.42494ms)
  ✔ la cuenta de la frase manda sobre la del contexto (0.454051ms)
  ✔ forma 5: el préstamo a Carlos se mide en la cuenta de la casa (2.989831ms)
  ✔ forma 5: el punto de medida puede ser lo ahorrado (1.038715ms)
  ✔ no modifica la entrada, ni el contexto (0.819055ms)
✔ contexto · punto de medida (8.686672ms)
▶ forma 1 · ahorro periódico
  ✔ espécimen es (5.798063ms)
  ✔ espécimen es sin signos (1.015005ms)
  ✔ espécimen en (0.271916ms)
  ✔ espécimen en sin signos (0.190426ms)
  ✔ semanal desde octubre, real no disponible por ahorro en córdobas sin tasa (3.258293ms)
  ✔ semanal desde octubre con tasa NIO→USD dada: real disponible (1.014172ms)
  ✔ inglés, mensual este año, sin signo (0.357205ms)
  ✔ córdobas quincenal el mes pasado (0.372411ms)
  ✔ sin periodo: mes en curso hasta hoy, declarado (0.900662ms)
✔ forma 1 · ahorro periódico (14.278348ms)
▶ forma 2 · depósito único a una cuenta nombrada
  ✔ espécimen es: pesos sin tasa → falta la tasa (1.313357ms)
  ✔ espécimen es sin signos: pesos sin tasa → falta la tasa (0.51956ms)
  ✔ espécimen es con tasa dada (0.446815ms)
  ✔ espécimen en: pesos sin tasa → falta la tasa (0.819188ms)
  ✔ espécimen en sin signos: pesos sin tasa → falta la tasa (0.486106ms)
  ✔ espécimen en con tasa dada (0.26487ms)
  ✔ misma moneda, sin tasa necesaria (0.240283ms)
  ✔ una tasa dada al revés no se invierte (0.211636ms)
✔ forma 2 · depósito único a una cuenta nombrada (4.575748ms)
▶ forma 3 · ingreso hipotético
  ✔ espécimen es: faltan las horas (1.312547ms)
  ✔ espécimen es sin signos: faltan las horas (0.510791ms)
  ✔ espécimen en: faltan las horas (0.292437ms)
  ✔ espécimen en sin signos: faltan las horas (0.22761ms)
  ✔ con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más (0.985053ms)
  ✔ inglés, horas en palabras, «earned» compara con ingresos de la semana (0.324973ms)
  ✔ horas por día sin número de días → falta horas (0.335556ms)
  ✔ sin tarifa → falta tarifa (0.186587ms)
  ✔ sin periodo → falta periodo (0.15774ms)
  ✔ tarifa en córdobas y ahorro en dólares sin tasa → falta tasa (0.171914ms)
✔ forma 3 · ingreso hipotético (4.76ms)
▶ forma 4 · porcentaje de los ingresos
  ✔ espécimen es: mes en curso declarado (0.922021ms)
  ✔ espécimen es sin signos: mes en curso declarado (0.451125ms)
  ✔ espécimen en: mes en curso declarado (0.261131ms)
  ✔ espécimen en sin signos: mes en curso declarado (0.165836ms)
  ✔ ahorro del 10 % del sueldo el mes pasado (0.755905ms)
  ✔ inglés con símbolo % y sin signo (0.282025ms)
  ✔ ingresos en dos monedas sin tasa → falta tasa (0.231656ms)
  ✔ sin ingresos en el periodo → falta la base (0.261083ms)
✔ forma 4 · porcentaje de los ingresos (3.530957ms)
▶ cercas
  ✔ moneda ausente en el monto → falta moneda (0.347104ms)
  ✔ cuenta desconocida → falta cuenta, con el nombre (0.276227ms)
  ✔ cuenta sin nombre → falta cuenta (0.402185ms)
  ✔ nombre que casa con dos cuentas → falta cuenta (0.177224ms)
  ✔ cuenta con línea de signo desconocido (préstamo) → falta saldo (0.257725ms)
  ✔ periodo ausente con «hasta ahora» sin inicio → falta periodo (0.228024ms)
  ✔ varios datos faltan a la vez → se nombran todos (7.614412ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo (0.611201ms)
  ✔ sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj (0.460447ms)
  ✔ no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada (0.54668ms)
  ✔ no modifica la entrada (libro congelado y comparado byte a byte) (2.040669ms)
  ✔ no asienta: solo exporta funciones de cálculo y el resultado es dato plano (1.537296ms)
  ✔ líneas ilegibles quedan fuera y se declaran (0.281903ms)
✔ cercas (15.127188ms)
▶ lo que no es de esta familia
  ✔ pregunta de hecho, sin «si hubiera» (0.517662ms)
  ✔ hipotético futuro («si guardo…») no es contrafactual (0.155116ms)
  ✔ contrafactual negativo: fuera en la tajada 1, forma 5 desde la tajada 2 (4.034594ms)
  ✔ contrafactual sin ninguna de las cuatro formas (0.176386ms)
✔ lo que no es de esta familia (5.005216ms)
▶ números y montos
  ✔ formatos de número (1.21313ms)
  ✔ monedas (3.308301ms)
  ✔ porcentaje y horas (1.23663ms)
✔ números y montos (6.671226ms)
▶ fechas y periodos
  ✔ la semana va de lunes a domingo (0.488694ms)
  ✔ sumar meses recorta al último día (0.711751ms)
  ✔ periodos de la frase (5.757512ms)
  ✔ cuotas (0.419548ms)
✔ fechas y periodos (8.077804ms)
▶ «pesos»: nunca se convierte solo; sin tasa, falta la tasa
  ✔ ni con la cuenta en MXN: falta PESOS→MXN; con la tasa dada, calcula (13.183193ms)
  ✔ sin cuenta: falta la cuenta, no la moneda (1.22918ms)
  ✔ forma 1: la cifra queda en PESOS y la real pide su tasa (1.105511ms)
  ✔ una tasa dada al revés no se invierte (córdobas) (0.457816ms)
✔ «pesos»: nunca se convierte solo; sin tasa, falta la tasa (16.777832ms)
▶ remesa: el signo sale de la dirección
  ✔ recibida suma (0.395767ms)
  ✔ enviada resta (0.305748ms)
  ✔ sin dirección: falta el saldo, no se supone (0.468799ms)
✔ remesa: el signo sale de la dirección (6.411906ms)
▶ forma 4: la base son solo líneas de ingreso
  ✔ ventas y remesas recibidas no entran, y se declara (1.712061ms)
✔ forma 4: la base son solo líneas de ingreso (1.838286ms)
▶ forma 5 · el hecho que no ocurrió
  ✔ espécimen préstamo es: saldo de Chase más lo prestado (14.751628ms)
  ✔ espécimen préstamo es sin signos: saldo de Chase más lo prestado (2.573293ms)
  ✔ espécimen préstamo en: saldo de Chase más lo prestado (1.036289ms)
  ✔ espécimen préstamo en sin signos: saldo de Chase más lo prestado (0.498927ms)
  ✔ espécimen moto es: ahorro real más la compra (1.168743ms)
  ✔ espécimen moto es sin signos: ahorro real más la compra (0.548218ms)
  ✔ espécimen moto en: ahorro real más la compra (0.49887ms)
  ✔ espécimen moto en sin signos: ahorro real más la compra (0.486557ms)
  ✔ moto sin tasa NIO→USD → falta la tasa (el ahorro trae córdobas) (0.963271ms)
  ✔ moto medida como gasto: gasto real menos la compra (1.075337ms)
  ✔ marcas que casan con varias líneas de gasto → forma 7, falta el periodo (antes: forma 5 ambigua) (1.61869ms)
  ✔ marcas que casan con varias líneas que no son de gasto → la forma 5 sigue preguntando cuál (0.519276ms)
  ✔ el monto desempata: una sola línea de café de 30 (0.6608ms)
  ✔ ninguna línea casa → falta el hecho, con las marcas (0.588283ms)
  ✔ las marcas se leen tal cual: una palabra que no está en la línea no casa (0.523377ms)
  ✔ el hecho no está asentado en la cuenta preguntada → falta cuenta (0.505946ms)
  ✔ otra línea sin signo en la cuenta → falta saldo (0.429902ms)
  ✔ sin dónde medirlo (ni cuenta, ni ahorro, ni gasto) → falta cuenta (0.289778ms)
  ✔ sin marcas para hallar el hecho → falta el hecho (0.334691ms)
  ✔ no modifica la entrada (2.204272ms)
✔ forma 5 · el hecho que no ocurrió (32.878748ms)
▶ forma 6 · el cese
  ✔ espécimen café es: 120 en la ventana → 40 por mes × 3 (3.850657ms)
  ✔ espécimen café es sin signos: 120 en la ventana → 40 por mes × 3 (0.85473ms)
  ✔ espécimen café en: 120 en la ventana → 40 por mes × 3 (0.621004ms)
  ✔ espécimen café en sin signos: 120 en la ventana → 40 por mes × 3 (1.485288ms)
  ✔ espécimen gimnasio es: tasa diaria × días hasta el 31 de diciembre (0.937534ms)
  ✔ espécimen gimnasio es sin signos: tasa diaria × días hasta el 31 de diciembre (0.515693ms)
  ✔ espécimen gimnasio en: tasa diaria × días hasta el 31 de diciembre (0.378529ms)
  ✔ espécimen gimnasio en sin signos: tasa diaria × días hasta el 31 de diciembre (0.260887ms)
  ✔ al mes (0.622382ms)
  ✔ en un año (0.406345ms)
  ✔ en dos semanas, con la tasa diaria (0.417415ms)
  ✔ el libro no trae ese gasto → lo dice (0.368331ms)
  ✔ categoría sin ninguna línea en todo el libro y libro corto → nombra primero el gasto, luego el historial (0.343881ms)
  ✔ categoría con líneas en el libro pero fuera de la ventana → falta el gasto de la ventana (0.379445ms)
  ✔ sin horizonte → falta periodo (0.323019ms)
  ✔ el libro no cubre la ventana entera → falta historial (0.296376ms)
  ✔ gasto en dos monedas sin tasa → falta tasa (0.267167ms)
  ✔ las líneas fuera de la ventana no cuentan (0.238313ms)
  ✔ cese que no es de gasto («dejo de trabajar») queda fuera (0.199376ms)
  ✔ cese en pasado («si hubiera dejado de…») queda fuera (0.11579ms)
  ✔ plan futuro genérico («si guardo $50 al mes») sigue fuera (0.439614ms)
✔ forma 6 · el cese (13.838873ms)
▶ forma 7 · el hecho negado por categoría y periodo
  ✔ espécimen es: devuelve a Chase el gasto de noviembre (10.972618ms)
  ✔ espécimen es sin signos: devuelve a Chase el gasto de noviembre (1.883102ms)
  ✔ espécimen en: devuelve a Chase el gasto de noviembre (0.997109ms)
  ✔ espécimen en sin signos: devuelve a Chase el gasto de noviembre (0.41608ms)
  ✔ pregunta de ahorro: las suma como ahorro (0.714594ms)
  ✔ el mes pasado y este año también fijan el periodo (0.74789ms)
  ✔ categoría sin líneas en el periodo → falta el hecho, con la categoría y el periodo (0.503715ms)
  ✔ periodo que no se fija en fechas → falta el periodo y se nombra (2.082553ms)
  ✔ frontera con la forma 5: con monto manda la 5, sin monto con periodo manda la 7 (1.580345ms)
  ✔ sin monto y sin periodo, marcas que nombran una clase → forma 7, falta el periodo (2.775785ms)
  ✔ sin monto y sin periodo, marcas que señalan exactamente un hecho → forma 5 lo niega (0.712732ms)
  ✔ el faltante de la forma 7 no dobla la palabra del periodo (0.396221ms)
  ✔ una línea de la categoría asentada en otra cuenta → falta la cuenta (0.409353ms)
  ✔ no modifica la entrada (3.093679ms)
✔ forma 7 · el hecho negado por categoría y periodo (28.415798ms)
▶ forma 8 · el abono contrafactual a una deuda
  ✔ espécimen es: 650 − 200 = 450, sin intereses (0.565109ms)
  ✔ espécimen es sin signos: 650 − 200 = 450, sin intereses (0.413395ms)
  ✔ espécimen en: 650 − 200 = 450, sin intereses (0.255626ms)
  ✔ espécimen en sin signos: 650 − 200 = 450, sin intereses (0.379984ms)
  ✔ el abono pasa de la deuda → deuda en cero, con el sobrante declarado (0.560079ms)
  ✔ la deuda o la tarjeta no está en el libro → falta la deuda y se nombra (0.439991ms)
  ✔ sin decir qué deuda → falta la deuda (1.257688ms)
  ✔ abono en córdobas y deuda en dólares sin tasa → falta la tasa (0.328048ms)
  ✔ pesos: nunca se convierten solos; con tasa dada, calcula (0.911439ms)
  ✔ una línea de otro tipo en la cuenta de la deuda → falta la deuda (no sé cómo cuenta) (0.253214ms)
  ✔ dos deudas que casan con el nombre → falta la deuda, con las dos (0.280102ms)
✔ forma 8 · el abono contrafactual a una deuda (5.986909ms)
▶ toque v3 · contexto en la forma 7
  ✔ la frase no dice la cuenta: se usa la de la casa (12.65835ms)
✔ toque v3 · contexto en la forma 7 (13.396203ms)
▶ toque v3 · clítica antepuesta al auxiliar (formas afirmativas)
  ✔ forma 8 con «le»: es contrafactual y calcula (5.116743ms)
  ✔ forma 8 con «le», sin signos (0.993233ms)
  ✔ forma 2 con «le» (1.760393ms)
✔ toque v3 · clítica antepuesta al auxiliar (formas afirmativas) (8.084091ms)
▶ toque v3 · el sobrante en el resumen de la forma 8
  ✔ español: «y sobrarían …» (0.767533ms)
  ✔ inglés: «… left over» (0.55517ms)
✔ toque v3 · el sobrante en el resumen de la forma 8 (1.570256ms)
▶ toque v3 · dos deudas nombradas
  ✔ las dos en el libro → falta de ambigüedad, nombrando las dos (0.828857ms)
  ✔ una no está en el libro → «no está en el libro» para esa (0.416474ms)
✔ toque v3 · dos deudas nombradas (1.424577ms)
▶ toque v3 · regla estricta de la remesa (mes como nombre → nota)
  ✔ «la remesa de noviembre» busca «noviembre» en la nota, no en la fecha (2.380133ms)
  ✔ inglés: «November's remittance» (1.054058ms)
  ✔ sin nota que nombre el mes → falta el hecho, con las dos lecturas (0.772544ms)
  ✔ «la de este mes»: el mes en curso como nombre; sin nota, las dos lecturas (0.343593ms)
  ✔ «en noviembre» sigue siendo periodo: busca por la fecha (0.41153ms)
✔ toque v3 · regla estricta de la remesa (mes como nombre → nota) (5.240584ms)
ℹ tests 160
ℹ suites 22
ℹ pass 160
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 674.240215
```
