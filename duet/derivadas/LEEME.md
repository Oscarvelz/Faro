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
| `derivadas.test.ts` | 54 pruebas: los 12 especímenes del encargo (4 por forma, 2 por idioma), cada uno con signos, sin signos y dictado, más unidades, periodos de la frase, clases y casos de cero. Cuatro expectativas movidas por el toque 1, marcadas. |
| `cercas.test.ts` | 58 pruebas: ventana no cubierta, categoría ausente y su orden, total en cero o fuera del libro, periodo sin resolver, dos monedas sin tasa, tasa invertida o encadenada, «pesos», redondeo, «hoy», entrada intacta, módulo autocontenido, puerta de no reconocido. |
| `toque1.test.ts` | 16 pruebas del toque 1 (ley de la casa del 19 dic): división por meses en ventana de meses completos, fórmula de días en las demás, la declaración de la división en cada ritmo, `mesesCompletos`. |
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
7. **Ritmo (ley de la casa del 19 dic, toque 1):** si la unidad es el mes y la ventana es de meses completos (empieza un día 1 y termina el último día de un mes, sin recorte en hoy), ritmo = total ÷ meses. En cualquier otro caso, total ÷ días de la ventana × días de la unidad: día = 1, semana = 7, mes = 365/12 = 30.4167, año = 365. Cada resultado trae `division` ('meses' o 'dias'), `meses` cuando dividió entre meses, y una declaración que dice qué división usó.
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
- **Cómo la corrí entera:** en una copia de trabajo aparte, fuera del repo, con `duet/derivadas/` de esta rama y `duet/contrafactual/` de `duet/contrafactual-v3` (821ed9b) lado a lado. Ahí las 177 pasan, y las 133 de los contrafactuales siguen 133 de 133. Nada de eso se subió.

## Huecos

1. **Días del mes y del año: resuelto por ley de la casa (toque 1).** Queda un borde: el ritmo **anual** con ventana de meses completos sigue con la fórmula de días (año = 365), porque la ley nombra solo el ritmo mensual. Café: 481.32 al año, no 120 ÷ 3 × 12 = 480.00.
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
- Las 16 pruebas del toque 1 pasaron en la primera corrida.
- En la entrega v1, dos expectativas mías estaban mal en la primera corrida y las corregí a la salida del código después de rehacer la cuenta a mano: el ritmo mensual de ingreso (escribí 1,571.06; la cuenta da 4,700 ÷ 91 × 30.4167 = 1,570.97) y el libro sin ingreso (esperaba solo `total`; sin esas líneas el libro empieza el 2026-09-03 y también falta `historial`). Ninguna otra expectativa se movió.

## Cómo correr las pruebas

```
npx tsx --test --test-reporter=spec "duet/derivadas/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/derivadas/*.test.ts` (mismos números). Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022` sobre los 15 archivos `.ts`, salida 0 (TypeScript 5.9.3, `@types/node` 22, instalados fuera del repo). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/contrafactual/`)

177 pruebas: 155 pasan, 0 fallan, 22 saltadas (la mitad de la frontera que necesita el módulo de contrafactuales).

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (10.064265ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (2.173552ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.581135ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.354716ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.742842ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.575519ms)
  ✔ parte: «What share of my income goes to rent?» (0.505733ms)
  ✔ parte: «What share of my income goes to rent» (0.429975ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.347295ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.695079ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.425986ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.327479ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.45365ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.344746ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.312603ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (23.594644ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.648453ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.371627ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.322661ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.378815ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.314632ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.359546ms)
  ✔ parte: «What percentage of my spending is sushi?» (0.933143ms)
  ✔ parte: «What percentage of my spending is sushi» (0.544358ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.493107ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.343707ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.36364ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.370547ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.289235ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.47127ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.3683ms)
  ✔ el ingreso ausente se nombra como ingreso (0.420824ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (7.501696ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (1.168075ms)
  ✔ el libro no trae ninguna línea de ingreso (0.44687ms)
  ✔ la frase no dice de qué total (0.548099ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.440887ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (2.809808ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (6.794442ms)
  ✔ D3 con un solo periodo (es y en) (0.975877ms)
  ✔ D3 sin ningún periodo (0.622671ms)
  ✔ D1 con un periodo que no se fija en fechas (0.706747ms)
  ✔ D1 con dos periodos (0.563282ms)
  ✔ D2 con un periodo elíptico (0.570429ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (10.56889ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (3.371462ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.921868ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.800787ms)
  ✔ con la tasa dada se suma, y se declara (1.428631ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.764474ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.798477ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.777981ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.766058ms)
✔ cerca · dos monedas sin tasa: falta la tasa (10.914394ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.969737ms)
✔ cerca · redondeo declarado (2.097026ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.795853ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (1.111061ms)
  ✔ ninguna fuente del módulo lee el reloj (1.125395ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (3.308482ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (2.61318ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (4.101135ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (1.276489ms)
✔ cerca · el módulo no toca la entrada ni enruta (8.182409ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.363148ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.185423ms)
✔ puerta de no reconocido (0.749675ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (22.83803ms)
  ✔ es: «Cuánto gasto en café por semana» (2.444623ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.629055ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (2.290618ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.544813ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.476457ms)
  ✔ en: «How much do I spend on groceries per week?» (0.833374ms)
  ✔ en: «How much do I spend on groceries per week» (0.517632ms)
  ✔ en: «how much do i spend on groceries per week» (0.8627ms)
  ✔ en: «What's my average monthly spend on gas?» (1.029523ms)
  ✔ en: «What's my average monthly spend on gas» (0.48454ms)
  ✔ en: «what's my average monthly spend on gas» (0.464573ms)
  ✔ el resultado declara la ventana, el total y la unidad (2.317742ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (0.881643ms)
  ✔ día: «al día» / «per day» (1.117699ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (1.121577ms)
  ✔ «este mes» corta la ventana en hoy (0.571409ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.527762ms)
  ✔ ingreso y ahorro también tienen ritmo (1.001193ms)
  ✔ sin categoría: entra toda la clase, y se declara (0.563092ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.63487ms)
✔ D1 · el ritmo: especímenes del encargo (43.979343ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.301716ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (2.194675ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.721482ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.503596ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.902926ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.711677ms)
  ✔ en: «What share of my income goes to rent?» (2.611503ms)
  ✔ en: «What share of my income goes to rent» (0.770947ms)
  ✔ en: «what share of my income goes to rent» (0.615543ms)
  ✔ en: «What percentage of my spending is food?» (0.939756ms)
  ✔ en: «What percentage of my spending is food» (0.656471ms)
  ✔ en: «what percentage of my spending is food» (0.78882ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.784269ms)
  ✔ periodo de la frase: «en noviembre» (0.807984ms)
  ✔ ahorro como parte del ingreso (0.539326ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (0.99463ms)
✔ D2 · la parte de un total: especímenes del encargo (18.582376ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.465886ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.579558ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (0.733306ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.712954ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.623516ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.366857ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.719587ms)
  ✔ en: «How much more did I spend on gas this month than last month» (1.247537ms)
  ✔ en: «how much more did i spend on gas this month than last month» (3.091385ms)
  ✔ en: «How much less came in in November than in October?» (0.40992ms)
  ✔ en: «How much less came in in November than in October» (0.247309ms)
  ✔ en: «how much less came in in november than in october» (0.194214ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.544811ms)
  ✔ «menos» con resultado: entraron 200 menos (0.272918ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.674892ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.493748ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.50522ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (13.470256ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (1.730268ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.522587ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.657662ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.47385ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.486794ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.358332ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.703332ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.463732ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.682616ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.716545ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.384722ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.307077ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.091939ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.05201ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.054479ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.044026ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (9.113117ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (8.511073ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (2.446954ms)
  ✔ «How much do I spend on groceries per week?» (0.656557ms)
  ✔ «What's my average monthly spend on gas?» (1.98317ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.085687ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.642622ms)
  ✔ «What share of my income goes to rent?» (0.610741ms)
  ✔ «What percentage of my spending is food?» (0.740487ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.255955ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.812503ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.458701ms)
✔ frontera · las frases de derivadas sí entran en derivadas (21.584687ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ﹣ «¿Cuánto gasto en café por semana?» (0.160046ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto gasto en café por semana» (0.037714ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.030644ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuál es mi gasto promedio al mes en gasolina» (0.029145ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week?» (0.027903ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week» (0.027796ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas?» (0.029733ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas» (0.081754ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.033945ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué porcentaje de mi ingreso se va en la renta» (0.040401ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué parte de lo que gasté fue en comida?» (0.034597ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué parte de lo que gasté fue en comida» (0.02906ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent?» (0.027622ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent» (0.028611ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food?» (0.026809ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food» (0.02704ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.028405ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.031273ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto menos entró en noviembre que en octubre?» (0.033201ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto menos entró en noviembre que en octubre» (0.622664ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.060218ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month» (0.035111ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (1.925453ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (16.558413ms)
  ✔ los pasos muestran la división entre meses (0.960918ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (0.967268ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (2.622924ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (22.060229ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (1.376614ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (1.090863ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (0.996201ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (1.056529ms)
  ✔ año con ventana de meses completos: fórmula de días, año = 365 (la ley nombra solo el ritmo mensual) (1.014834ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (6.129839ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (1.061383ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.610412ms)
  ✔ «¿Cuánto gasto en café al día?» (0.656007ms)
  ✔ «¿Cuánto gasto en café al año?» (0.617044ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.66385ms)
  ✔ «What is my average monthly spend on gas?» (0.559071ms)
✔ toque 1 · cada ritmo declara su división (4.459584ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.220444ms)
✔ toque 1 · mesesCompletos (0.300333ms)
ℹ tests 177
ℹ suites 19
ℹ pass 155
ℹ fail 0
ℹ cancelled 0
ℹ skipped 22
ℹ todo 0
ℹ duration_ms 525.546654
```

## Salida completa junto a `duet/contrafactual/` (copia de trabajo aparte, no subida)

177 pruebas: 177 pasan, 0 fallan, 0 saltadas. En la misma copia, las pruebas de los contrafactuales: 133 de 133.

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (17.408059ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (3.517064ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.751423ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.606249ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.696127ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.925784ms)
  ✔ parte: «What share of my income goes to rent?» (0.873349ms)
  ✔ parte: «What share of my income goes to rent» (0.583825ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (2.04476ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (1.089797ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.711384ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.443697ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.926909ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.608864ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.612887ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (36.38949ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (1.19508ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.808155ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.615008ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.794303ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.651279ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.706275ms)
  ✔ parte: «What percentage of my spending is sushi?» (1.443981ms)
  ✔ parte: «What percentage of my spending is sushi» (1.004293ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.706697ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.643065ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.635897ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.542042ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.637929ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.833819ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.89618ms)
  ✔ el ingreso ausente se nombra como ingreso (0.903567ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (14.068019ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (6.439842ms)
  ✔ el libro no trae ninguna línea de ingreso (0.695342ms)
  ✔ la frase no dice de qué total (0.751039ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.755931ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (8.891111ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (2.335914ms)
  ✔ D3 con un solo periodo (es y en) (1.078603ms)
  ✔ D3 sin ningún periodo (0.588988ms)
  ✔ D1 con un periodo que no se fija en fechas (0.800901ms)
  ✔ D1 con dos periodos (0.606971ms)
  ✔ D2 con un periodo elíptico (0.631842ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (7.102889ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (1.749706ms)
  ✔ D2: la parte trae córdobas y el total dólares (1.022598ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.821992ms)
  ✔ con la tasa dada se suma, y se declara (1.576522ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.892322ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.805522ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.811377ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.779958ms)
✔ cerca · dos monedas sin tasa: falta la tasa (8.899946ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.979038ms)
✔ cerca · redondeo declarado (2.101523ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.769356ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (1.595888ms)
  ✔ ninguna fuente del módulo lee el reloj (1.12858ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (3.745038ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (3.809487ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (1.870788ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (1.257415ms)
✔ cerca · el módulo no toca la entrada ni enruta (7.161511ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.380445ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.304827ms)
✔ puerta de no reconocido (0.83023ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (11.204009ms)
  ✔ es: «Cuánto gasto en café por semana» (2.696836ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.741527ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (0.825487ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (2.753673ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.922953ms)
  ✔ en: «How much do I spend on groceries per week?» (0.964089ms)
  ✔ en: «How much do I spend on groceries per week» (0.808576ms)
  ✔ en: «how much do i spend on groceries per week» (1.548631ms)
  ✔ en: «What's my average monthly spend on gas?» (1.388005ms)
  ✔ en: «What's my average monthly spend on gas» (0.672584ms)
  ✔ en: «what's my average monthly spend on gas» (0.595492ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.652011ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (0.827108ms)
  ✔ día: «al día» / «per day» (0.97809ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (1.004397ms)
  ✔ «este mes» corta la ventana en hoy (0.538155ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.470801ms)
  ✔ ingreso y ahorro también tienen ritmo (0.964222ms)
  ✔ sin categoría: entra toda la clase, y se declara (1.051851ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.687005ms)
✔ D1 · el ritmo: especímenes del encargo (34.100459ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.038002ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (0.782267ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.522812ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (2.129961ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.757169ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.43128ms)
  ✔ en: «What share of my income goes to rent?» (1.499066ms)
  ✔ en: «What share of my income goes to rent» (0.501156ms)
  ✔ en: «what share of my income goes to rent» (0.428635ms)
  ✔ en: «What percentage of my spending is food?» (0.662872ms)
  ✔ en: «What percentage of my spending is food» (0.796658ms)
  ✔ en: «what percentage of my spending is food» (0.394927ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.41484ms)
  ✔ periodo de la frase: «en noviembre» (0.661719ms)
  ✔ ahorro como parte del ingreso (0.388613ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (5.043387ms)
✔ D2 · la parte de un total: especímenes del encargo (17.941794ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.29684ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.619491ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (0.507667ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.45641ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.371122ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.293985ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.625164ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.477137ms)
  ✔ en: «how much more did i spend on gas this month than last month» (0.462664ms)
  ✔ en: «How much less came in in November than in October?» (0.340923ms)
  ✔ en: «How much less came in in November than in October» (4.722031ms)
  ✔ en: «how much less came in in november than in october» (0.333761ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.556195ms)
  ✔ «menos» con resultado: entraron 200 menos (0.302442ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.452613ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.602898ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.555155ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (13.498464ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (2.338191ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.452847ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.534288ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.307557ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.476553ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.3578ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.716087ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.379492ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.550758ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.67171ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.338964ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.240779ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.094923ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.100359ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.076375ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.115384ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (9.653326ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (10.880349ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (4.554335ms)
  ✔ «How much do I spend on groceries per week?» (0.8999ms)
  ✔ «What's my average monthly spend on gas?» (0.719091ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.687605ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.879541ms)
  ✔ «What share of my income goes to rent?» (0.892502ms)
  ✔ «What percentage of my spending is food?» (1.032896ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.596084ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.937143ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.694442ms)
✔ frontera · las frases de derivadas sí entran en derivadas (27.360532ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ✔ «¿Cuánto gasto en café por semana?» (57.002139ms)
  ✔ «Cuánto gasto en café por semana» (0.63612ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.45899ms)
  ✔ «Cuál es mi gasto promedio al mes en gasolina» (0.402904ms)
  ✔ «How much do I spend on groceries per week?» (0.384849ms)
  ✔ «How much do I spend on groceries per week» (0.432637ms)
  ✔ «What's my average monthly spend on gas?» (0.588334ms)
  ✔ «What's my average monthly spend on gas» (0.473609ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.567867ms)
  ✔ «Qué porcentaje de mi ingreso se va en la renta» (0.318634ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.305156ms)
  ✔ «Qué parte de lo que gasté fue en comida» (0.250974ms)
  ✔ «What share of my income goes to rent?» (0.218307ms)
  ✔ «What share of my income goes to rent» (0.202709ms)
  ✔ «What percentage of my spending is food?» (0.372913ms)
  ✔ «What percentage of my spending is food» (0.209321ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.955723ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.390849ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.316839ms)
  ✔ «Cuánto menos entró en noviembre que en octubre» (0.29657ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.249267ms)
  ✔ «How much more did I spend on gas this month than last month» (0.318675ms)
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (66.013189ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (21.750788ms)
  ✔ los pasos muestran la división entre meses (1.021909ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (1.131995ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (1.374461ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (26.562666ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (1.593769ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (1.278673ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (1.11818ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (1.216305ms)
  ✔ año con ventana de meses completos: fórmula de días, año = 365 (la ley nombra solo el ritmo mensual) (1.045101ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (6.912953ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (1.111095ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.840055ms)
  ✔ «¿Cuánto gasto en café al día?» (0.74949ms)
  ✔ «¿Cuánto gasto en café al año?» (0.707233ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.835258ms)
  ✔ «What is my average monthly spend on gas?» (0.700045ms)
✔ toque 1 · cada ritmo declara su división (5.35934ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.236155ms)
✔ toque 1 · mesesCompletos (0.327097ms)
ℹ tests 177
ℹ suites 19
ℹ pass 177
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 913.196882
```
