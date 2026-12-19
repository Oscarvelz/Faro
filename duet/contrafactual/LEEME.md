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
| Bilingüe | Español e inglés, con y sin signos. | 40 corridas de especímenes (10 especímenes × 2 idiomas × con/sin signos) y variantes |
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
- `nota`: texto libre; **en la tajada 2 sí se lee**, para las marcas de las formas 5 y 6. No hay campo de categoría: la categoría se busca en cuenta/destino y nota.

## Huecos: dónde no conozco la ley de la casa

Cada uno está aislado en un solo lugar del código.

**Del encargo de la tajada 2**

1. **Categoría en la forma 5**: «si no hubiera gastado en comida rápida» casa con varias líneas y hoy se pregunta cuál, como pide la regla. ¿Quiere la casa que una categoría niegue todas sus líneas juntas (la suma)?
2. **Cuenta de origen en la forma 5**: el libro tiene un solo campo «cuenta o destino». Si el préstamo está asentado con destino «Carlos», no sé de qué cuenta salió y se pregunta. ¿El adaptador dará la cuenta de origen?
3. **Ventana de la forma 6**: ¿«completos del libro» son los tres meses antes del mes de hoy (lo que hace) o los tres últimos meses completos que el libro trae, aunque sean más viejos?
4. **«Tendría a fin de año» en la forma 6**: ¿lo dejado de gastar (lo que hace) o el saldo total más eso?
5. **Cese en pasado** («si hubiera dejado de gastar en café») queda fuera. ¿Es forma 5 por categoría, forma 6 hacia atrás, o una forma nueva?
6. **Verbos de cese**: solo gastar, pagar, comprar, pedir (y sus equivalentes en inglés). «Dejar de ir al gimnasio» queda fuera.

**De la tajada 3**

7. **Forma 7 con líneas repartidas entre cuentas**: hoy se pregunta. ¿Devuelve la casa a la cuenta nombrada solo las suyas?
8. **Forma 8, gastos con tarjeta**: ¿una línea `gasto` asentada en la cuenta de la tarjeta sube la deuda? Hoy hace preguntar.
9. **Forma 8, sobrante**: ¿el sobrante de un abono que pasa la deuda debe aparecer como saldo a favor?
10. **Mes nombrado sin año**: se toma el más reciente que ya empezó (en diciembre, «en noviembre» es el de este año; «en enero» también; «en marzo del año que viene» no se lee).

**Que siguen abiertos de la tajada 1**

11. ¿Qué mide «cuánto hubiera tenido» en la forma 1: lo apartado (lo que hace) o el saldo total + lo apartado?
12. ¿Se puede usar la inversa de una tasa dada? (Hoy no.)
13. ¿El periodo por omisión es el mes en curso hasta hoy o hasta fin de mes?
14. ¿«Quincenal» es cada 15 días (lo que hace) o los días 15 y último?
15. En la forma 3 con «ahorrado», ¿todo lo ganado de más cuenta como ahorro?
16. Ahorro periódico con cuenta nombrada: hoy se ignora la cuenta.
17. Números en palabras: solo para horas, «últimos N meses/semanas» y horizontes (uno a veinte); no para montos.

Respondidos por la casa el 19 dic: «pesos» (nunca se convierte solo; sin tasa, falta la tasa), el signo de la remesa, la base de la forma 4, la frontera 5/7 sin monto ni periodo (un hecho → forma 5; una clase → forma 7, falta el periodo), y la expectativa cambiada del contrafactual negativo (se queda; la cláusula del contrato quedó enmendada: una expectativa vieja cambia solo cuando un encargo posterior mete la forma en alcance expresamente, marcado en la prueba y en el LEEME).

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
▶ forma 1 · ahorro periódico
  ✔ espécimen es (7.323622ms)
  ✔ espécimen es sin signos (1.262967ms)
  ✔ espécimen en (0.419916ms)
  ✔ espécimen en sin signos (0.268036ms)
  ✔ semanal desde octubre, real no disponible por ahorro en córdobas sin tasa (4.086702ms)
  ✔ semanal desde octubre con tasa NIO→USD dada: real disponible (1.389195ms)
  ✔ inglés, mensual este año, sin signo (0.42636ms)
  ✔ córdobas quincenal el mes pasado (0.3692ms)
  ✔ sin periodo: mes en curso hasta hoy, declarado (1.088249ms)
✔ forma 1 · ahorro periódico (18.108398ms)
▶ forma 2 · depósito único a una cuenta nombrada
  ✔ espécimen es: pesos sin tasa → falta la tasa (1.822986ms)
  ✔ espécimen es sin signos: pesos sin tasa → falta la tasa (0.525185ms)
  ✔ espécimen es con tasa dada (0.517439ms)
  ✔ espécimen en: pesos sin tasa → falta la tasa (0.940337ms)
  ✔ espécimen en sin signos: pesos sin tasa → falta la tasa (0.552838ms)
  ✔ espécimen en con tasa dada (0.319589ms)
  ✔ misma moneda, sin tasa necesaria (0.305265ms)
  ✔ una tasa dada al revés no se invierte (0.31162ms)
✔ forma 2 · depósito único a una cuenta nombrada (5.67497ms)
▶ forma 3 · ingreso hipotético
  ✔ espécimen es: faltan las horas (1.400564ms)
  ✔ espécimen es sin signos: faltan las horas (0.498161ms)
  ✔ espécimen en: faltan las horas (0.179437ms)
  ✔ espécimen en sin signos: faltan las horas (0.149229ms)
  ✔ con horas: ahorro real de la semana pasada hasta hoy más lo ganado de más (0.97695ms)
  ✔ inglés, horas en palabras, «earned» compara con ingresos de la semana (0.313989ms)
  ✔ horas por día sin número de días → falta horas (0.390377ms)
  ✔ sin tarifa → falta tarifa (0.207789ms)
  ✔ sin periodo → falta periodo (0.176723ms)
  ✔ tarifa en córdobas y ahorro en dólares sin tasa → falta tasa (0.204062ms)
✔ forma 3 · ingreso hipotético (4.778429ms)
▶ forma 4 · porcentaje de los ingresos
  ✔ espécimen es: mes en curso declarado (1.148241ms)
  ✔ espécimen es sin signos: mes en curso declarado (0.391752ms)
  ✔ espécimen en: mes en curso declarado (0.214627ms)
  ✔ espécimen en sin signos: mes en curso declarado (0.227423ms)
  ✔ ahorro del 10 % del sueldo el mes pasado (0.462027ms)
  ✔ inglés con símbolo % y sin signo (0.363926ms)
  ✔ ingresos en dos monedas sin tasa → falta tasa (0.325898ms)
  ✔ sin ingresos en el periodo → falta la base (0.187761ms)
✔ forma 4 · porcentaje de los ingresos (3.584971ms)
▶ cercas
  ✔ moneda ausente en el monto → falta moneda (0.431013ms)
  ✔ cuenta desconocida → falta cuenta, con el nombre (0.4357ms)
  ✔ cuenta sin nombre → falta cuenta (0.502095ms)
  ✔ nombre que casa con dos cuentas → falta cuenta (0.23028ms)
  ✔ cuenta con línea de signo desconocido (préstamo) → falta saldo (0.321928ms)
  ✔ periodo ausente con «hasta ahora» sin inicio → falta periodo (0.209204ms)
  ✔ varios datos faltan a la vez → se nombran todos (0.286742ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo (0.918763ms)
  ✔ sin «hoy» o con «hoy» inválido lanza error en vez de leer el reloj (0.475508ms)
  ✔ no lee el reloj: Date() sin argumentos y Date.now() rotos no cambian nada (1.922751ms)
  ✔ no modifica la entrada (libro congelado y comparado byte a byte) (2.318101ms)
  ✔ no asienta: solo exporta funciones de cálculo y el resultado es dato plano (1.593975ms)
  ✔ líneas ilegibles quedan fuera y se declaran (0.257322ms)
✔ cercas (10.381895ms)
▶ lo que no es de esta familia
  ✔ pregunta de hecho, sin «si hubiera» (0.537181ms)
  ✔ hipotético futuro («si guardo…») no es contrafactual (0.086234ms)
  ✔ contrafactual negativo: fuera en la tajada 1, forma 5 desde la tajada 2 (2.858545ms)
  ✔ contrafactual sin ninguna de las cuatro formas (0.163563ms)
✔ lo que no es de esta familia (3.796825ms)
▶ números y montos
  ✔ formatos de número (0.843355ms)
  ✔ monedas (3.474068ms)
  ✔ porcentaje y horas (1.375133ms)
✔ números y montos (6.711416ms)
▶ fechas y periodos
  ✔ la semana va de lunes a domingo (0.535244ms)
  ✔ sumar meses recorta al último día (0.264487ms)
  ✔ periodos de la frase (5.982814ms)
  ✔ cuotas (0.44289ms)
✔ fechas y periodos (7.768289ms)
▶ «pesos»: nunca se convierte solo; sin tasa, falta la tasa
  ✔ ni con la cuenta en MXN: falta PESOS→MXN; con la tasa dada, calcula (18.107455ms)
  ✔ sin cuenta: falta la cuenta, no la moneda (1.197382ms)
  ✔ forma 1: la cifra queda en PESOS y la real pide su tasa (1.248157ms)
  ✔ una tasa dada al revés no se invierte (córdobas) (0.586982ms)
✔ «pesos»: nunca se convierte solo; sin tasa, falta la tasa (22.087776ms)
▶ remesa: el signo sale de la dirección
  ✔ recibida suma (0.504725ms)
  ✔ enviada resta (0.367325ms)
  ✔ sin dirección: falta el saldo, no se supone (0.43327ms)
✔ remesa: el signo sale de la dirección (1.647254ms)
▶ forma 4: la base son solo líneas de ingreso
  ✔ ventas y remesas recibidas no entran, y se declara (3.318556ms)
✔ forma 4: la base son solo líneas de ingreso (3.503736ms)
▶ forma 5 · el hecho que no ocurrió
  ✔ espécimen préstamo es: saldo de Chase más lo prestado (14.380426ms)
  ✔ espécimen préstamo es sin signos: saldo de Chase más lo prestado (2.499453ms)
  ✔ espécimen préstamo en: saldo de Chase más lo prestado (1.02997ms)
  ✔ espécimen préstamo en sin signos: saldo de Chase más lo prestado (0.426719ms)
  ✔ espécimen moto es: ahorro real más la compra (1.231961ms)
  ✔ espécimen moto es sin signos: ahorro real más la compra (0.499837ms)
  ✔ espécimen moto en: ahorro real más la compra (0.597719ms)
  ✔ espécimen moto en sin signos: ahorro real más la compra (0.380726ms)
  ✔ moto sin tasa NIO→USD → falta la tasa (el ahorro trae córdobas) (0.803758ms)
  ✔ moto medida como gasto: gasto real menos la compra (1.015229ms)
  ✔ marcas que casan con varias líneas de gasto → forma 7, falta el periodo (antes: forma 5 ambigua) (1.258989ms)
  ✔ marcas que casan con varias líneas que no son de gasto → la forma 5 sigue preguntando cuál (0.339378ms)
  ✔ el monto desempata: una sola línea de café de 30 (0.536716ms)
  ✔ ninguna línea casa → falta el hecho, con las marcas (0.356304ms)
  ✔ las marcas se leen tal cual: una palabra que no está en la línea no casa (0.370578ms)
  ✔ el hecho no está asentado en la cuenta preguntada → falta cuenta (0.423112ms)
  ✔ otra línea sin signo en la cuenta → falta saldo (0.345037ms)
  ✔ sin dónde medirlo (ni cuenta, ni ahorro, ni gasto) → falta cuenta (0.268579ms)
  ✔ sin marcas para hallar el hecho → falta el hecho (0.212463ms)
  ✔ no modifica la entrada (2.077021ms)
✔ forma 5 · el hecho que no ocurrió (30.71676ms)
▶ forma 6 · el cese
  ✔ espécimen café es: 120 en la ventana → 40 por mes × 3 (3.948666ms)
  ✔ espécimen café es sin signos: 120 en la ventana → 40 por mes × 3 (0.797518ms)
  ✔ espécimen café en: 120 en la ventana → 40 por mes × 3 (0.555106ms)
  ✔ espécimen café en sin signos: 120 en la ventana → 40 por mes × 3 (0.39376ms)
  ✔ espécimen gimnasio es: tasa diaria × días hasta el 31 de diciembre (0.85869ms)
  ✔ espécimen gimnasio es sin signos: tasa diaria × días hasta el 31 de diciembre (0.569915ms)
  ✔ espécimen gimnasio en: tasa diaria × días hasta el 31 de diciembre (1.508815ms)
  ✔ espécimen gimnasio en sin signos: tasa diaria × días hasta el 31 de diciembre (0.314236ms)
  ✔ al mes (0.602274ms)
  ✔ en un año (0.416146ms)
  ✔ en dos semanas, con la tasa diaria (0.545136ms)
  ✔ el libro no trae ese gasto → lo dice (0.422793ms)
  ✔ categoría sin ninguna línea en todo el libro y libro corto → nombra primero el gasto, luego el historial (0.364956ms)
  ✔ categoría con líneas en el libro pero fuera de la ventana → falta el gasto de la ventana (1.081957ms)
  ✔ sin horizonte → falta periodo (0.346393ms)
  ✔ el libro no cubre la ventana entera → falta historial (0.34145ms)
  ✔ gasto en dos monedas sin tasa → falta tasa (0.852176ms)
  ✔ las líneas fuera de la ventana no cuentan (0.417347ms)
  ✔ cese que no es de gasto («dejo de trabajar») queda fuera (0.227888ms)
  ✔ cese en pasado («si hubiera dejado de…») queda fuera (0.086411ms)
  ✔ plan futuro genérico («si guardo $50 al mes») sigue fuera (0.558739ms)
✔ forma 6 · el cese (15.90658ms)
▶ forma 7 · el hecho negado por categoría y periodo
  ✔ espécimen es: devuelve a Chase el gasto de noviembre (12.897357ms)
  ✔ espécimen es sin signos: devuelve a Chase el gasto de noviembre (1.995695ms)
  ✔ espécimen en: devuelve a Chase el gasto de noviembre (1.184925ms)
  ✔ espécimen en sin signos: devuelve a Chase el gasto de noviembre (0.492676ms)
  ✔ pregunta de ahorro: las suma como ahorro (1.021549ms)
  ✔ el mes pasado y este año también fijan el periodo (0.986655ms)
  ✔ categoría sin líneas en el periodo → falta el hecho, con la categoría y el periodo (0.674051ms)
  ✔ periodo que no se fija en fechas → falta el periodo y se nombra (2.292618ms)
  ✔ frontera con la forma 5: con monto manda la 5, sin monto con periodo manda la 7 (1.730354ms)
  ✔ sin monto y sin periodo, marcas que nombran una clase → forma 7, falta el periodo (3.173523ms)
  ✔ sin monto y sin periodo, marcas que señalan exactamente un hecho → forma 5 lo niega (0.839937ms)
  ✔ el faltante de la forma 7 no dobla la palabra del periodo (0.461224ms)
  ✔ una línea de la categoría asentada en otra cuenta → falta la cuenta (0.431556ms)
  ✔ no modifica la entrada (3.837033ms)
✔ forma 7 · el hecho negado por categoría y periodo (33.411021ms)
▶ forma 8 · el abono contrafactual a una deuda
  ✔ espécimen es: 650 − 200 = 450, sin intereses (0.704523ms)
  ✔ espécimen es sin signos: 650 − 200 = 450, sin intereses (0.485076ms)
  ✔ espécimen en: 650 − 200 = 450, sin intereses (0.322307ms)
  ✔ espécimen en sin signos: 650 − 200 = 450, sin intereses (0.430241ms)
  ✔ el abono pasa de la deuda → deuda en cero, con el sobrante declarado (0.623463ms)
  ✔ la deuda o la tarjeta no está en el libro → falta la deuda y se nombra (0.508469ms)
  ✔ sin decir qué deuda → falta la deuda (0.276675ms)
  ✔ abono en córdobas y deuda en dólares sin tasa → falta la tasa (0.296426ms)
  ✔ pesos: nunca se convierten solos; con tasa dada, calcula (4.042943ms)
  ✔ una línea de otro tipo en la cuenta de la deuda → falta la deuda (no sé cómo cuenta) (0.411792ms)
  ✔ dos deudas que casan con el nombre → falta la deuda, con las dos (0.356316ms)
✔ forma 8 · el abono contrafactual a una deuda (8.905583ms)
ℹ tests 133
ℹ suites 15
ℹ pass 133
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 581.059661
```
