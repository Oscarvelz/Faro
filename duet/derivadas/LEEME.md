# Derivadas del libro de Faro · primera tajada (duet/derivadas)

Módulo autocontenido que computa tres cantidades derivadas del libro de movimientos: el ritmo (D1), la parte de un total (D2) y la diferencia entre dos periodos (D3). Calcula solo desde las líneas asentadas y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj**. Lo que falta se nombra. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `derivadas.ts` | La boca del módulo: `responderDerivada(libro, pregunta, { hoy, tasas })`. Valida la entrada, saca los supuestos por la puerta de no reconocido y reparte entre D3, D2 y D1, en ese orden. |
| `ritmo.ts` | Forma D1. Exporta `DIAS_UNIDAD`. |
| `parte.ts` | Forma D2. |
| `diferencia.ts` | Forma D3. |
| `comun.ts` | Contexto, formato, ventana única (D1, D2), ventana por omisión, cerca de la clase sin líneas, cerca del historial, suma en una sola moneda, declaraciones comunes. |
| `texto.ts` | Lectura de la frase: normalización, idioma, supuestos, forma, unidad, clase (gasto, ingreso, ahorro), base del total, moneda pedida, marcas de búsqueda. |
| `periodo.ts` | Todos los periodos de la frase con su posición, los periodos que no se fijan, los elípticos, la ventana de tres meses. |
| `libro.ts` | Copia de lectura del libro, tasa exacta, suma con tasas dadas, redondeos, casar marcas, moneda de la suma. |
| `fechas.ts` | Aritmética de fechas en días UTC. |
| `tipos.ts` | Tipos de entrada y de salida. |
| `libro-prueba.ts` | Libro sintético de las pruebas (más tres variantes: con un café en córdobas, corto, sin ingreso en la ventana). |
| `derivadas.test.ts` | 54 pruebas: los 12 especímenes del encargo (4 por forma, 2 por idioma), cada uno con signos, sin signos y dictado, más unidades, periodos de la frase, clases y casos de cero. Cuatro expectativas movidas por el toque 1 y una por el toque 2, marcadas. |
| `cercas.test.ts` | 58 pruebas: ventana no cubierta, categoría ausente y su orden, total en cero o fuera del libro, periodo sin resolver, dos monedas sin tasa, tasa invertida o encadenada, «pesos», redondeo, «hoy», entrada intacta, módulo autocontenido, puerta de no reconocido. |
| `toque1.test.ts` | 16 pruebas del toque 1 (ley de la casa del 19 dic): división por meses en ventana de meses completos, fórmula de días en las demás, la declaración de la división en cada ritmo, `mesesCompletos`. Una expectativa movida por el toque 2, marcada. |
| `toque2.test.ts` | 8 pruebas del toque 2 (ley de la casa del 19 dic): el ritmo anual con ventana de meses completos es el mensual por 12; fórmula de días en las ventanas partidas, en el mes y en el año. |
| `frontera.test.ts` | 49 pruebas: 16 de «si hubiera / si no hubiera / si dejo de» que salen de derivadas, 11 de derivadas que sí entran, 22 de derivadas que no entran en los contrafactuales (estas 22 se saltan si `duet/contrafactual/` no está; ver «La frontera»). |
| `LEEME.md` | Este archivo. |

Uso:

```ts
import { responderDerivada } from './duet/derivadas/derivadas.ts';
const r = responderDerivada(libro, '¿Cuánto gasto en café por semana?', { hoy: '2026-12-19' });
// r.estado === 'calculado'    → r.forma: 'ritmo' (r.ritmo, r.unidad, r.diasUnidad, r.total)
//                                        'parte' (r.parte, r.total, r.porcentaje)
//                                        'diferencia' (r.a, r.b, r.diferencia, r.sentido)
//                               y siempre r.clase, r.marcas, r.supuesto, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato'   → r.faltantes: [{ dato, detalle }] en el orden de las cercas
// r.estado === 'no_reconocida'→ r.razon: 'supuesto' | 'sin_forma', r.motivo
```

Cada cifra (`r.total`, `r.parte`, `r.a`, `r.b`) trae su `cifra` (monto y moneda), su `ventana` (desde, hasta, días, origen, texto) y cuántas `lineas` entraron.

## Los especímenes del encargo, en el libro de prueba (hoy = 2026-12-19)

Ventana por omisión: 2026-09-01 al 2026-11-30, 91 días.

| Frase | Resultado |
|---|---|
| ¿Cuánto gasto en café por semana? | 120.00 USD ÷ 91 × 7 = **9.23 USD por semana** |
| ¿Cuál es mi gasto promedio al mes en gasolina? | 140.00 USD ÷ 3 meses = **46.67 USD por mes** *(toque 1; antes 46.79)* |
| How much do I spend on groceries per week? | 600.00 USD ÷ 91 × 7 = **46.15 USD per week** |
| What's my average monthly spend on gas? | **46.67 USD per month** *(toque 1; antes 46.79)* |
| ¿Qué porcentaje de mi ingreso se va en la renta? | 1,500.00 de 4,700.00 USD = **31.9 %** |
| ¿Qué parte de lo que gasté fue en comida? | 300.00 de 2,660.00 USD = **11.3 %** |
| What share of my income goes to rent? | **31.9%** |
| What percentage of my spending is food? | **11.3%** |
| ¿Cuánto más gasté en gasolina este mes que el mes pasado? | 100.00 (dic 1–19) − 80.00 (nov) = **20.00 USD más** |
| ¿Cuánto menos entró en noviembre que en octubre? | 1,500.00 − 1,700.00 = **200.00 USD menos** |
| How much more did I spend on gas this month than last month? | **20.00 USD more** |
| How much less came in in November than in October? *(espécimen mío; el encargo trae tres para D3)* | **200.00 USD less** |

## Decisiones y supuestos

Lo que sigue lo decidí yo; donde no hay ley de la casa lo marco como hueco abajo, no como ley.

1. **Base de la rama: `main`** (c9f830e), como los contrafactuales. El PR trae solo `duet/derivadas/`. Ningún archivo fuera, nada de `src/`, nada de `duet/contrafactual/`, sin dependencias ni configuración nuevas.
2. **Reparto:** primero los supuestos (puerta de no reconocido), luego D3 («cuánto más/menos», «how much more/less»), luego D2 («porcentaje», «qué parte», «share», «percentage», «how much of my…»…), luego D1 (una unidad: «por semana», «al mes», «weekly»…, o «promedio», «average»). Lo demás sale como `sin_forma`.
3. **Clase de las líneas:** D1 y D3 miden gasto si la frase nombra gasto; si no, ahorro si nombra ahorro; si no, ingreso si nombra ingreso; si no nombra ninguna, gasto (declarado). Cada clase es el tipo exacto de la línea: `gasto`, `ingreso`, `ahorro`. D2: el total es la clase que sigue a «de mi… / of my…» (ingreso o gasto); la parte es ahorro si la frase dice ahorro, si no gasto.
4. **Marcas de búsqueda:** las palabras de contenido de la frase, quitando periodos, unidad, base, moneda pedida y una lista de palabras vacías. Una línea entra si su cuenta/destino o su nota contienen **todas** las marcas (como la forma 6 de los contrafactuales). Sin marcas entra toda la clase (declarado).
5. **Ventana de D1 y D2:** la del periodo de la frase; sin periodo, los tres meses completos antes del mes de hoy. Si el periodo pasa de hoy («en diciembre», con hoy 19 de diciembre), la ventana se corta en hoy y se declara. «Este mes» y «este año» van hasta hoy.
6. **Cobertura:** la ventana está cubierta si la primera línea del libro (cualquier tipo, hasta hoy) cae en su primer día o antes, como el cese.
7. **Ritmo (ley de la casa del 19 dic, toques 1 y 2):** con ventana de meses completos (empieza un día 1 y termina el último día de un mes, sin recorte en hoy), el ritmo mensual = total ÷ meses y el anual = ese mensual × 12, sin redondear el mensual antes. En cualquier otro caso, total ÷ días de la ventana × días de la unidad: día = 1, semana = 7, mes = 365/12 = 30.4167, año = 365. Cada resultado trae `division` ('meses' o 'dias'), `meses` cuando dividió entre meses, y una declaración que dice qué división usó.
8. **Cero:** si la categoría tiene líneas en el libro pero ninguna en una ventana cubierta, la cifra de esa ventana es cero, y se declara. En D3 lo pide el encargo; en D1 y D2 lo apliqué igual.
9. **Moneda:** la que pide la frase («en córdobas», «in dollars»); si no pide, la única de las líneas del cálculo; si hay varias, la que más líneas trae (empate: orden alfabético), declarado. Cualquier otra moneda necesita su tasa exacta dada; si falta, se nombra el par (`NIO→USD`). Las tasas nunca se invierten ni se encadenan. «Pesos» queda `PESOS` y nunca se convierte por sí solo.
10. **D3:** diferencia = primer periodo − segundo, en el orden de la frase, siempre. Si la pregunta dice «más» y el libro da menos (o al revés), el resumen lo dice: «Al revés de lo que dice la pregunta: …». Si los periodos tienen distinto largo (19 contra 30 días), se comparan los totales tal cual y se declara.
11. **Orden de los faltantes:** la clase sin ninguna línea en todo el libro (`gasto`, `ingreso` o `ahorro`) va primero; en D2 después va el total que falta en la frase o en el libro; luego la unidad (D1); luego el periodo; luego el historial; la tasa y el total en cero salen al sumar, porque antes no se saben.
12. **Futuro:** líneas con fecha posterior a hoy quedan fuera de toda cifra y se declaran.
13. **Puerta de no reconocido:** sale como `supuesto` una frase con las marcas de los contrafactuales («si hubiera», «si no hubiera», «si dejo de», «if I had», «if I hadn't», «if I stop»…) y también cualquier otro supuesto o condicional («si …», «supongamos», «tendría», «ahorraría», «what if», «if I», «would»).
14. **Después de mis sondas** (frases mías, no un banco de la casa) agregué a la lista de vacías «am», «im», «i'm», «portion», «porción», y «portion / porción» como palabras de D2.

## Toque 1 · ley de la casa del 19 dic (hueco 1)

- **La ley:** ventana de meses completos → el ritmo mensual es el total entre los meses; cualquier otra ventana → la fórmula de días (mes = 365/12, año = 365). Cada resultado declara qué división usó. El café de la casa queda en 40.00 al mes, como en el cese de los contrafactuales.
- **Código:** solo `ritmo.ts` (función nueva `mesesCompletos`, la división, la declaración, el paso) y `tipos.ts` (campos `division` y `meses`). `duet/contrafactual/` no se tocó.
- **Pruebas nuevas:** `toque1.test.ts`, 16.
- **Expectativas movidas (4, en `derivadas.test.ts`, marcadas «TOQUE 1» en la prueba):**
  1. «¿Cuál es mi gasto promedio al mes en gasolina?»: 46.79 → 46.67 (140 ÷ 3). Son 3 pruebas: con signos, sin signos, dictado.
  2. «What's my average monthly spend on gas?»: 46.79 → 46.67. 3 pruebas.
  3. «¿Cuánto gano al mes?»: 1,570.97 → 1,566.67 (4,700 ÷ 3). 1 prueba.
  4. La prueba «mes y año declaran cuántos días valen» esperaba «365/12 = 30.4167 días» en el ritmo mensual de la ventana por omisión; ahora espera la división por meses. Reescrita y renombrada; la parte del año no cambió. 1 prueba.
  En total, 8 de las 161 pruebas anteriores cambiaron lo que esperan; las otras 153 no.
- **Antes de correrlas registré qué se movería:** las 6 de gasolina y gas, la de ingreso y la de la declaración. Fallaron esas 8 y ninguna otra.

## Toque 2 · ley de la casa del 19 dic (el borde anual)

- **La ley:** sobre una ventana de meses completos, el ritmo anual es el ritmo mensual por 12 (el café: 480.00). La fórmula de días queda para las ventanas que no son de meses enteros, en el mes y en el año.
- **Código:** solo `ritmo.ts` (el anual usa `mesesCompletos` y × 12, su declaración, su paso) y el comentario de `division` en `tipos.ts`. `duet/contrafactual/` no se tocó.
- **Decisión mía, declarada:** el × 12 va sobre el mensual sin redondear; solo se redondea el resultado. Gasolina: 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04.
- **Pruebas nuevas:** `toque2.test.ts`, 8.
- **Pronóstico registrado antes de correr:** cambiarían exactamente 2 de las 177 pruebas, las dos de abajo; la de «cada ritmo declara su división» con «al año» seguiría pasando. Fallaron esas 2 y ninguna otra.
- **Expectativas movidas (2, marcadas «TOQUE 2» en la prueba):**
  1. `derivadas.test.ts`, «mes declara la división por meses…; año declara sus 365 días»: el café al año pasa de 481.32 (120 ÷ 91 × 365) a 480.00 (120 ÷ 3 × 12). 1 prueba.
  2. `toque1.test.ts`, «año con ventana de meses completos»: esperaba la fórmula de días (481.32, división 'dias'); ahora espera el mensual × 12 (480.00, división 'meses'). Reescrita y renombrada. 1 prueba.
  Las otras 175 pruebas no cambiaron lo que esperan.

## Lo copiado (el módulo no importa nada de `duet/contrafactual/`)

Copiado de la rama `duet/contrafactual-v3` (821ed9b), con estos cambios:

- `fechas.ts`: copia entera; solo cambia el comentario de cabecera.
- `texto.ts`: `normalizar`, `codigoMoneda` y `contienePalabra` sin cambios; las marcas `MARCA_ES/EN`, `NEGATIVA_ES/EN`, `CESE_ES/EN` copiadas para rechazar esas frases. El resto es nuevo.
- `periodo.ts`: los patrones de `leerRango`, con tres cambios: se leen todos los periodos (no solo el primero); un mes nombrado se acepta también tras «que», «than», «y», «and», «vs»; «a fin de mes» no entra (es futuro). `RE_PERIODO_NO_RESUELTO` sin cambios.
- `libro.ts`: `leerLibro`, `buscarTasa`, `sumar`, `redondear` sin cambios.
- `tipos.ts`: `Linea` y `Tasa` iguales; lo demás es nuevo.
- `comun.ts`: `fmt` y `falta` siguen a los del módulo hermano; lo demás es nuevo.

Cuando la casa integre los dos módulos, estas copias pueden quedar duplicadas; juntarlas es trabajo de la casa, no de esta tajada.

## La frontera con los contrafactuales

- **Derivadas → no reconocido:** `frontera.test.ts` prueba 8 frases de contrafactual (4 en español, 4 en inglés, con y sin signos = 16 pruebas), incluidas dos con forma de ritmo o de diferencia. Todas salen como `no_reconocida`, razón `supuesto`.
- **Ritmo sin «si» → no entra en los contrafactuales:** el código de los contrafactuales no está en `main`. La prueba lo importa de forma dinámica desde `../contrafactual/contrafactual.ts` solo si existe; si no, sus 22 pruebas se saltan con el motivo escrito. Es el único archivo que toca esa carpeta, solo en pruebas, y no la modifica. La prueba de autocontenido de `cercas.test.ts` excluye ese archivo a propósito.
- **Cómo la corrí entera:** en una copia de trabajo aparte, fuera del repo, con `duet/derivadas/` de esta rama y `duet/contrafactual/` de `duet/contrafactual-v3` (821ed9b) lado a lado. Ahí las 185 pasan, y las 133 de los contrafactuales siguen 133 de 133. Nada de eso se subió.

## Huecos

1. **Días del mes y del año: resuelto por ley de la casa (toques 1 y 2).** El mensual y el anual con ventana de meses completos dividen entre meses; el resto, fórmula de días.
2. **«Este mes que el pasado».** Tomé «el pasado» suelto como periodo sin resolver, como dice el encargo. Si tu ley es que hereda la unidad del otro periodo («el [mes] pasado»), es un cambio chico.
3. **Un solo periodo en D3.** «¿Cuánto más gasté en gasolina que el mes pasado?» nombra uno y falta el otro. No supuse «este mes».
4. **Base del ingreso en D2.** Solo líneas de tipo `ingreso`, como tu base de la forma 4. Venta y remesa recibida quedan fuera. No hay ley para esta forma.
5. **Ahorro en D2 como parte del gasto.** «¿Qué parte de lo que gasté fue ahorro?» mide líneas de ahorro contra el total de gasto; no sé si el ahorro debe contar como gasto.
6. **Cero fuera de D3.** Apliqué la regla del cero en ventana cubierta también a D1 y D2.
7. **Moneda mayoritaria.** Con varias monedas y sin moneda pedida, sumo en la de más líneas. No hay ley; el cese hace lo mismo.
8. **Cobertura por la primera línea.** Un libro que dejó de llevarse a mitad de la ventana se ve cubierto. El módulo no puede saberlo.
9. **Palabras desconocidas se vuelven marcas.** «¿Cuánto gasto por semana en café y gasolina?» busca líneas con las dos palabras a la vez y nombra que no hay; no suma dos categorías. Lo mismo con un adverbio que no está en la lista de vacías.
10. **«Si» en una frase de derivadas.** «¿Cuánto gasto en café por semana, si cuento noviembre?» sale por la puerta de supuesto. Prefiero ese error al contrario, pero es un error.
11. **Formas que no entran:** «difference between … and …» / «diferencia entre … y …» salen `sin_forma`; también «¿Cuánto gasté en café en noviembre?», un total sin unidad: este módulo no da totales sueltos.
12. **D3 compara totales, no ritmos.** «¿Cuánto más gasto por semana este mes que el pasado mes?» da la diferencia de totales, no de ritmos.
13. **Marcas sin tilde en el resumen:** «cafe», no «café», porque las marcas salen de la frase normalizada.
14. **Ventana de «últimos N meses».** Copiada del módulo hermano: va de hoy menos N meses + 1 día hasta hoy, no N meses completos.
15. **Propiedad declarada por la casa, no defecto:** las marcas casan literales contra las notas. Una pregunta en un idioma solo encuentra líneas cuya nota trae esa palabra; el libro de prueba lleva notas en los dos idiomas («café / coffee»). El banco de la casa lo precia al integrar.

## Lo que no verifiqué

- No corrí nada contra el libro real de la app ni contra `src/` (rama `source`): solo el libro sintético.
- No corrí sondas de la casa ni ningún banco sellado. Las sondas mías están descritas en la decisión 14.
- Las 16 pruebas del toque 1 y las 8 del toque 2 pasaron en la primera corrida.
- En la entrega v1, dos expectativas mías estaban mal en la primera corrida y las corregí a la salida del código después de rehacer la cuenta a mano: el ritmo mensual de ingreso (escribí 1,571.06; la cuenta da 4,700 ÷ 91 × 30.4167 = 1,570.97) y el libro sin ingreso (esperaba solo `total`; sin esas líneas el libro empieza el 2026-09-03 y también falta `historial`). Ninguna otra expectativa se movió.

## Cómo correr las pruebas

```
npx tsx --test --test-reporter=spec "duet/derivadas/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/derivadas/*.test.ts` (mismos números). Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022` sobre los 16 archivos `.ts`, salida 0 (TypeScript 5.9.3, `@types/node` 22, instalados fuera del repo). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/contrafactual/`)

185 pruebas: 163 pasan, 0 fallan, 22 saltadas (la mitad de la frontera que necesita el módulo de contrafactuales).

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (12.82353ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (2.579003ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (2.898876ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.469196ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.027296ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.915918ms)
  ✔ parte: «What share of my income goes to rent?» (0.584801ms)
  ✔ parte: «What share of my income goes to rent» (0.409762ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.597233ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.764093ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.510564ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.351659ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.513711ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.409683ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.336884ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (29.012958ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.746352ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.340241ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.403138ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.415579ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.447807ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.340746ms)
  ✔ parte: «What percentage of my spending is sushi?» (1.124907ms)
  ✔ parte: «What percentage of my spending is sushi» (0.700357ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.549494ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.467135ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.389937ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.356243ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.323552ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.46471ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.545066ms)
  ✔ el ingreso ausente se nombra como ingreso (0.693003ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (8.869446ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (1.735486ms)
  ✔ el libro no trae ninguna línea de ingreso (0.51263ms)
  ✔ la frase no dice de qué total (0.510631ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.571257ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (3.522801ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (3.456148ms)
  ✔ D3 con un solo periodo (es y en) (0.786718ms)
  ✔ D3 sin ningún periodo (0.410831ms)
  ✔ D1 con un periodo que no se fija en fechas (0.564784ms)
  ✔ D1 con dos periodos (0.457975ms)
  ✔ D2 con un periodo elíptico (0.362562ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (6.895444ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (2.651359ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.714882ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.577843ms)
  ✔ con la tasa dada se suma, y se declara (1.056248ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.515157ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.67034ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.599285ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.508432ms)
✔ cerca · dos monedas sin tasa: falta la tasa (7.600556ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.478457ms)
✔ cerca · redondeo declarado (1.564604ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.498409ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.907757ms)
  ✔ ninguna fuente del módulo lee el reloj (0.930494ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (2.618992ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (2.007559ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (2.606527ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (1.114729ms)
✔ cerca · el módulo no toca la entrada ni enruta (5.927875ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.37837ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.147528ms)
✔ puerta de no reconocido (0.62801ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (17.506967ms)
  ✔ es: «Cuánto gasto en café por semana» (3.139186ms)
  ✔ es: «cuanto gasto en cafe por semana» (2.370303ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (0.979296ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.576508ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.502038ms)
  ✔ en: «How much do I spend on groceries per week?» (0.851739ms)
  ✔ en: «How much do I spend on groceries per week» (0.617951ms)
  ✔ en: «how much do i spend on groceries per week» (1.007464ms)
  ✔ en: «What's my average monthly spend on gas?» (1.302502ms)
  ✔ en: «What's my average monthly spend on gas» (0.687658ms)
  ✔ en: «what's my average monthly spend on gas» (0.65863ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.894995ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (1.13589ms)
  ✔ día: «al día» / «per day» (1.1025ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (1.060437ms)
  ✔ «este mes» corta la ventana en hoy (0.4571ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.537483ms)
  ✔ ingreso y ahorro también tienen ritmo (0.971061ms)
  ✔ sin categoría: entra toda la clase, y se declara (1.157676ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.652157ms)
✔ D1 · el ritmo: especímenes del encargo (40.499999ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.975726ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (1.868221ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.390919ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.181798ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.963009ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.807792ms)
  ✔ en: «What share of my income goes to rent?» (2.687773ms)
  ✔ en: «What share of my income goes to rent» (0.801052ms)
  ✔ en: «what share of my income goes to rent» (0.66684ms)
  ✔ en: «What percentage of my spending is food?» (0.935686ms)
  ✔ en: «What percentage of my spending is food» (0.633213ms)
  ✔ en: «what percentage of my spending is food» (0.749643ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.873821ms)
  ✔ periodo de la frase: «en noviembre» (0.918601ms)
  ✔ ahorro como parte del ingreso (0.626715ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (6.450554ms)
✔ D2 · la parte de un total: especímenes del encargo (23.206442ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.248449ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.5053ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (0.476129ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.5097ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.541149ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.411848ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.684663ms)
  ✔ en: «How much more did I spend on gas this month than last month» (1.257005ms)
  ✔ en: «how much more did i spend on gas this month than last month» (0.654105ms)
  ✔ en: «How much less came in in November than in October?» (0.436896ms)
  ✔ en: «How much less came in in November than in October» (0.452955ms)
  ✔ en: «how much less came in in november than in october» (0.266489ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.554346ms)
  ✔ «menos» con resultado: entraron 200 menos (0.288106ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.672019ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.4679ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.50346ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (10.534676ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (1.758713ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.397284ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.372121ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.290614ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.245808ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.162632ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.333665ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.299511ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.40942ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.489102ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.323682ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.149243ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.066169ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.048308ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.045328ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.10086ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (6.524188ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (7.179692ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (2.0168ms)
  ✔ «How much do I spend on groceries per week?» (0.625259ms)
  ✔ «What's my average monthly spend on gas?» (5.991897ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.018826ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.434405ms)
  ✔ «What share of my income goes to rent?» (0.682564ms)
  ✔ «What percentage of my spending is food?» (0.728272ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.177089ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.679424ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.446729ms)
✔ frontera · las frases de derivadas sí entran en derivadas (23.371161ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ﹣ «¿Cuánto gasto en café por semana?» (0.1448ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto gasto en café por semana» (0.041093ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.031919ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuál es mi gasto promedio al mes en gasolina» (0.074976ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week?» (0.049501ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week» (0.032864ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas?» (0.032988ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas» (0.085487ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.036613ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué porcentaje de mi ingreso se va en la renta» (0.029727ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué parte de lo que gasté fue en comida?» (0.028094ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué parte de lo que gasté fue en comida» (0.028089ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent?» (0.027414ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent» (0.030557ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food?» (0.027289ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food» (0.028414ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.029426ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.026255ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto menos entró en noviembre que en octubre?» (0.026217ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto menos entró en noviembre que en octubre» (0.620396ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.05052ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month» (0.036723ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (1.904212ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (10.898102ms)
  ✔ los pasos muestran la división entre meses (0.637924ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (0.598472ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (0.628621ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (13.389542ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (2.15146ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (0.730662ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (0.545209ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (0.589786ms)
  ✔ año con ventana de meses completos: el mensual por 12 (toque 2) (0.493888ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (4.901066ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (0.551868ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.268879ms)
  ✔ «¿Cuánto gasto en café al día?» (0.296615ms)
  ✔ «¿Cuánto gasto en café al año?» (0.419585ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.48102ms)
  ✔ «What is my average monthly spend on gas?» (0.381466ms)
✔ toque 1 · cada ritmo declara su división (2.569142ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.111758ms)
✔ toque 1 · mesesCompletos (0.157142ms)
▶ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12
  ✔ el café de la casa: 120 ÷ 3 × 12 = 480.00 al año (es y en, con signos, sin signos y dictado) (13.898503ms)
  ✔ el anual es exactamente el mensual por 12 en la misma ventana (0.997352ms)
  ✔ el por 12 va sobre el mensual sin redondear: gasolina 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04 (2.100081ms)
  ✔ los pasos y la declaración muestran la división entre meses por 12 (0.723828ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 × 12 = 540.00 (0.50615ms)
✔ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12 (19.252501ms)
▶ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días
  ✔ «este mes» (19 días): gasolina 100 ÷ 19 × 365 = 1,921.05 (0.545777ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días también en el año (0.607831ms)
  ✔ el mes con la misma ventana partida sigue igual: fórmula de días (sin cambio del toque 1) (0.520463ms)
✔ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días (2.006622ms)
ℹ tests 185
ℹ suites 21
ℹ pass 163
ℹ fail 0
ℹ cancelled 0
ℹ skipped 22
ℹ todo 0
ℹ duration_ms 567.392177
```

## Salida completa junto a `duet/contrafactual/` (copia de trabajo aparte, no subida)

185 pruebas: 185 pasan, 0 fallan, 0 saltadas. En la misma copia, las pruebas de los contrafactuales: 133 de 133.

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (16.047408ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (3.349599ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.433639ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.302293ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (3.685744ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.620496ms)
  ✔ parte: «What share of my income goes to rent?» (0.566025ms)
  ✔ parte: «What share of my income goes to rent» (2.417252ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.722835ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.774225ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.455513ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.489326ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.499248ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.304075ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.354937ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (35.593823ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.70337ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.55463ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.453921ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.388097ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.35075ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.290053ms)
  ✔ parte: «What percentage of my spending is sushi?» (0.908701ms)
  ✔ parte: «What percentage of my spending is sushi» (0.729728ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.51357ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.478012ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.389716ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.286742ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.388114ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.454187ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.517814ms)
  ✔ el ingreso ausente se nombra como ingreso (0.566239ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (8.470793ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (5.05499ms)
  ✔ el libro no trae ninguna línea de ingreso (0.367857ms)
  ✔ la frase no dice de qué total (0.344813ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.393106ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (6.343874ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (1.458917ms)
  ✔ D3 con un solo periodo (es y en) (0.759519ms)
  ✔ D3 sin ningún periodo (0.314912ms)
  ✔ D1 con un periodo que no se fija en fechas (0.437317ms)
  ✔ D1 con dos periodos (1.260682ms)
  ✔ D2 con un periodo elíptico (0.487131ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (5.400686ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (2.117285ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.593615ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.529319ms)
  ✔ con la tasa dada se suma, y se declara (0.989163ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.673794ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.564812ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.417981ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.437298ms)
✔ cerca · dos monedas sin tasa: falta la tasa (6.703794ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.257626ms)
✔ cerca · redondeo declarado (1.334923ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.587447ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.712881ms)
  ✔ ninguna fuente del módulo lee el reloj (0.843008ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (2.270671ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (3.203766ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (1.405201ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (0.87346ms)
✔ cerca · el módulo no toca la entrada ni enruta (5.614231ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.283927ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.108259ms)
✔ puerta de no reconocido (0.460906ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (10.548964ms)
  ✔ es: «Cuánto gasto en café por semana» (2.416043ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.534882ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (2.366909ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.775547ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.664809ms)
  ✔ en: «How much do I spend on groceries per week?» (0.75444ms)
  ✔ en: «How much do I spend on groceries per week» (0.716735ms)
  ✔ en: «how much do i spend on groceries per week» (1.062135ms)
  ✔ en: «What's my average monthly spend on gas?» (1.010615ms)
  ✔ en: «What's my average monthly spend on gas» (0.612764ms)
  ✔ en: «what's my average monthly spend on gas» (0.348425ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.901286ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (0.962711ms)
  ✔ día: «al día» / «per day» (1.019216ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (1.218903ms)
  ✔ «este mes» corta la ventana en hoy (0.635337ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.67235ms)
  ✔ ingreso y ahorro también tienen ritmo (1.077254ms)
  ✔ sin categoría: entra toda la clase, y se declara (0.67313ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.692551ms)
✔ D1 · el ritmo: especímenes del encargo (31.586445ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.264241ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (0.948846ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (4.566053ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.277247ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.732972ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.563791ms)
  ✔ en: «What share of my income goes to rent?» (2.088184ms)
  ✔ en: «What share of my income goes to rent» (0.630846ms)
  ✔ en: «what share of my income goes to rent» (0.445953ms)
  ✔ en: «What percentage of my spending is food?» (0.679463ms)
  ✔ en: «What percentage of my spending is food» (0.584516ms)
  ✔ en: «what percentage of my spending is food» (0.822289ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.576684ms)
  ✔ periodo de la frase: «en noviembre» (0.721714ms)
  ✔ ahorro como parte del ingreso (0.425277ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (5.259225ms)
✔ D2 · la parte de un total: especímenes del encargo (23.138875ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (5.260859ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.663633ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (0.529219ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.566341ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.822077ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.434294ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (1.216399ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.588555ms)
  ✔ en: «how much more did i spend on gas this month than last month» (1.029047ms)
  ✔ en: «How much less came in in November than in October?» (1.296046ms)
  ✔ en: «How much less came in in November than in October» (0.36389ms)
  ✔ en: «how much less came in in november than in october» (0.335784ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.5348ms)
  ✔ «menos» con resultado: entraron 200 menos (0.439377ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.60444ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.570072ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (2.887022ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (18.873734ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (1.902942ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.352021ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.440828ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.199354ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.397555ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.22457ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.386103ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.254983ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.376393ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.337145ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.291772ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.142174ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.060542ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.044222ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.044773ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.040456ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (6.663338ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (13.427214ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (2.041024ms)
  ✔ «How much do I spend on groceries per week?» (0.712189ms)
  ✔ «What's my average monthly spend on gas?» (0.714488ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.001448ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.484428ms)
  ✔ «What share of my income goes to rent?» (0.644961ms)
  ✔ «What percentage of my spending is food?» (0.681714ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.270674ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.717107ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.561283ms)
✔ frontera · las frases de derivadas sí entran en derivadas (24.724976ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ✔ «¿Cuánto gasto en café por semana?» (46.843213ms)
  ✔ «Cuánto gasto en café por semana» (0.51657ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.323859ms)
  ✔ «Cuál es mi gasto promedio al mes en gasolina» (0.433136ms)
  ✔ «How much do I spend on groceries per week?» (0.361028ms)
  ✔ «How much do I spend on groceries per week» (0.390571ms)
  ✔ «What's my average monthly spend on gas?» (0.382564ms)
  ✔ «What's my average monthly spend on gas» (0.410906ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.402222ms)
  ✔ «Qué porcentaje de mi ingreso se va en la renta» (0.291891ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.198045ms)
  ✔ «Qué parte de lo que gasté fue en comida» (0.154506ms)
  ✔ «What share of my income goes to rent?» (0.177974ms)
  ✔ «What share of my income goes to rent» (0.14009ms)
  ✔ «What percentage of my spending is food?» (0.273508ms)
  ✔ «What percentage of my spending is food» (0.437138ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.346562ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.324826ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.181887ms)
  ✔ «Cuánto menos entró en noviembre que en octubre» (0.238211ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.31433ms)
  ✔ «How much more did I spend on gas this month than last month» (0.380133ms)
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (54.081024ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (15.690895ms)
  ✔ los pasos muestran la división entre meses (0.702418ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (0.735978ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (0.747164ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (18.763151ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (1.139187ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (0.824475ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (0.731917ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (0.754583ms)
  ✔ año con ventana de meses completos: el mensual por 12 (toque 2) (0.764121ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (4.582578ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (0.721839ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.423962ms)
  ✔ «¿Cuánto gasto en café al día?» (0.390401ms)
  ✔ «¿Cuánto gasto en café al año?» (0.361315ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.401671ms)
  ✔ «What is my average monthly spend on gas?» (0.444405ms)
✔ toque 1 · cada ritmo declara su división (2.935265ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.22192ms)
✔ toque 1 · mesesCompletos (0.281369ms)
▶ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12
  ✔ el café de la casa: 120 ÷ 3 × 12 = 480.00 al año (es y en, con signos, sin signos y dictado) (14.144189ms)
  ✔ el anual es exactamente el mensual por 12 en la misma ventana (2.379213ms)
  ✔ el por 12 va sobre el mensual sin redondear: gasolina 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04 (1.277019ms)
  ✔ los pasos y la declaración muestran la división entre meses por 12 (0.68865ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 × 12 = 540.00 (0.61428ms)
✔ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12 (19.959359ms)
▶ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días
  ✔ «este mes» (19 días): gasolina 100 ÷ 19 × 365 = 1,921.05 (0.670163ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días también en el año (0.536285ms)
  ✔ el mes con la misma ventana partida sigue igual: fórmula de días (sin cambio del toque 1) (0.618675ms)
✔ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días (2.127526ms)
ℹ tests 185
ℹ suites 21
ℹ pass 185
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 781.113755
```
