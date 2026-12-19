# Derivadas del libro de Faro · tajadas 1 y 2 (duet/derivadas)

Módulo autocontenido que computa cantidades derivadas del libro de movimientos. Tajada 1: el ritmo (D1), la parte de un total (D2) y la diferencia entre dos periodos (D3). Tajada 2 (rama duet/derivadas-v2): la proyección de un frente (D4) y el alcance de una meta (D5), siempre declaradas como proyección con su base. Calcula solo desde las líneas asentadas y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj**. Lo que falta se nombra. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `derivadas.ts` | La boca del módulo: `responderDerivada(libro, pregunta, { hoy, tasas })`. Valida la entrada, saca el supuesto de los contrafactuales, reparte a D5 y D4 *(tajada 2)*, saca los otros supuestos y reparte entre D3, D2 y D1, en ese orden. |
| `proyeccion.ts` | Forma D4 *(tajada 2)*: la base de la proyección (`armarBase`), la declaración de proyección que comprueba la base (`declararProyeccion`) y la forma. |
| `meta.ts` | Forma D5 *(tajada 2)*. |
| `horizonte.ts` | Lecturas de la tajada 2: marcas de proyección, de futuro y de meta; horizonte; fecha límite; cifra de la meta. |
| `libro-proyeccion.ts` | Libro sintético de la tajada 2: el de la tajada 1 más transporte, con variantes en córdobas y corta. El de la tajada 1 no se tocó. |
| `PRONOSTICO-tajada2.md` | El pronóstico de la tajada 2, registrado y subido en su propio commit (0762663) antes de correr nada. |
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
| `tajada2.test.ts` | 58 pruebas de la tajada 2: los especímenes de D4 y D5 en los dos idiomas con signos, sin signos y dictados; la declaración de proyección con su base en cada resultado; llega y no llega con sus márgenes; la fecha pasada; el horizonte sin resolver; la moneda sin tasa; la cerca que impide la cifra sin base; las lecturas de fecha y de meta. |
| `frontera2.test.ts` | 26 pruebas de la frontera de la tajada 2 con los contrafactuales (12 se saltan sin `duet/contrafactual/`). |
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

## Tajada 2 · la proyección (rama duet/derivadas-v2)

### La cerca primera

Una proyección nunca se sirve como cifra del libro. Cada resultado de D4 y D5 trae `esProyeccion: true`, una `base` (ventana medida, total, líneas, ritmo, si es por mes o por día, división usada y horizonte) y, como **primera** declaración, «Proyección, no cifra del libro. Base: …» con esas piezas; el resumen empieza con las mismas palabras. `declararProyeccion` comprueba que la base esté entera y, si falta una pieza, lanza: la cifra no sale.

### Los especímenes, en `libro-proyeccion.ts` (hoy = 2026-12-19, ventana 2026-09-01 al 2026-11-30, 3 meses completos)

| Frase | Resultado |
|---|---|
| A este ritmo, ¿cuánto gastaré en comida en un año? | 300 ÷ 3 = 100 por mes × 12 = **1,200.00 USD** |
| Si sigo así, ¿cuánto gasto en transporte al mes? | 180 ÷ 3 = **60.00 USD** en un mes |
| At this rate, how much will I spend on food in a year? | **1,200.00 USD** |
| If I keep going like this, how much will I spend on transport per month? *(mío)* | **60.00 USD** |
| ¿Llego a mil dólares ahorrados para marzo? | 300 asentados + 300/91 × 102 días = **636.26**: no llega, faltan **363.74** |
| Si sigo ahorrando así, ¿junto los 2.000 para diciembre? | 300 + 300/91 × 12 días = **339.56**: no llega, faltan **1,660.44** |
| Will I reach 1,000 saved by March? | **636.26**: no llega, faltan **363.74** |
| If I keep saving like this, will I reach $600 by March? *(mío)* | **636.26**: llega, margen **36.26** |

### Decisiones y supuestos de la tajada 2

1. **Reparto:** primero sale el supuesto de los contrafactuales; luego D5 (verbos de meta: «llego a», «junto», «alcanzo», «reach», «hit»…), luego D4 («a este ritmo», «si sigo así», «at this rate», «if I keep…», o un verbo en futuro: «gastaré», «will I spend»…), luego los otros supuestos y las formas de la tajada 1. «Si sigo así» empieza con «si», por eso D4 y D5 van antes de esa puerta.
2. **Ritmo de D4:** horizonte en meses → ritmo mensual de la ley de la D1 (meses completos: total ÷ meses; otra ventana: total ÷ días × 365/12) × meses. Horizonte en días (semanas, días, hasta una fecha) → ritmo diario (total ÷ días de la ventana) × días. «En un año» son 12 meses, así que coincide con el anual de la D1 (toque 2).
3. **Horizonte de D4:** «en N meses / años / semanas / días», «in N …», una fecha límite («hasta marzo», «para fin de año», «by the end of the month»), o, si no hay otro, la unidad («al mes» = 1 mes, «al año» = 12 meses, «a la semana» = 7 días, «al día» = 1 día). Una fecha cuenta los días de mañana a ella, como el cese.
4. **Fecha de la meta:** un mes sin año es el próximo de ese nombre; el mes en curso cuenta si su fecha aún no pasó («para diciembre» con hoy 19 de diciembre = 2026-12-31); un día del mes en curso ya pasado sin año es el del año que viene. Un mes sin día se lee hasta su último día. Una fecha con año ya pasada → falta la fecha. Todo se declara.
5. **Acumulado de D5:** todas las líneas de tipo `ahorro` hasta hoy que casan con las marcas (cuenta/destino o nota); sin marcas, todo el ahorro. No se restan retiros: el libro no tiene un tipo de retiro de ahorro (declarado).
6. **Lo que falta en D5:** ritmo diario de ahorro de la ventana × días de mañana a la fecha. Llega si acumulado + proyección ≥ meta; el margen o lo que falta salen de las cifras redondeadas.
7. **Moneda de la meta:** la que trae la cifra («mil dólares», «$600», «mil córdobas»); sin moneda, la del ahorro (declarado). El ahorro se convierte a la moneda de la meta solo con la tasa exacta dada.
8. **Orden de las faltas:** D4: el frente sin líneas, el periodo de la ventana, el historial, el horizonte; la tasa al sumar. D5: el ahorro sin líneas (fondo nombrado que no está), la meta, la fecha, el periodo, el historial; la tasa al sumar.
9. **`ventanaUnica`** recibe ahora una lista opcional de trozos que quitar antes de leer la ventana (el horizonte, la fecha, la cifra). Sin la lista, que es como la llaman D1 y D2, lee igual que en la tajada 1.
10. **Palabras propias** («ritmo», «sigo», «llego», «meta», «para», «hasta», «medido»…) se quitan de las marcas solo en D4 y D5, en `VACIAS_PROYECCION`; la lista de la tajada 1 no cambió.

### La frontera con los contrafactuales

- El supuesto («si hubiera…», «si no hubiera…», «si dejo de…», «if I had…») es de los contrafactuales: una frase con supuesto sale de este módulo por la puerta de no reconocido, razón `supuesto`, y el motivo nombra a los contrafactuales, aunque hable de ritmo o de meta. `frontera2.test.ts` prueba 4 frases así, con y sin signos (8 pruebas).
- El ritmo sin supuesto («a este ritmo», «si sigo así», «at this rate», «if I keep…», futuro) es de esta tajada: 6 frases de D4 y D5 entran (6 pruebas), y no entran en el módulo de contrafactuales (12 pruebas, que corren solo con `duet/contrafactual/` presente, como en la tajada 1).

### Pronóstico contra lo medido

Pronóstico en `PRONOSTICO-tajada2.md`, subido en su propio commit (0762663, 19:10 UTC) antes de correr nada.

| | Pronóstico | Medido |
|---|---|---|
| Pruebas en la rama | 269: 235 pasan, 34 se saltan, 0 fallan | 269: 235 pasan, 34 se saltan, 0 fallan |
| Con `duet/contrafactual/` | 269 de 269 | 269 de 269 |
| Expectativas de la tajada 1 movidas | 0 | 0 (los 6 archivos de prueba y el libro de la tajada 1 no cambiaron: `git diff 6742472` vacío) |
| Contrafactuales | 133 de 133 | 133 de 133 |

Todas las cifras del pronóstico salieron iguales; ninguna prueba nueva falló en la primera corrida.

### Huecos de la tajada 2

1. **Horizonte en días con ventana de meses completos.** Uso el ritmo diario (total ÷ días). Con el ritmo mensual por días del horizonte saldría otra cifra: ahorro a marzo, 336.26 con el diario y 335.34 con 100 al mes × 102 ÷ 30.4167. No hay ley.
2. **«Para marzo»** lo leo hasta el 31 de marzo. Si tu ley es «antes de que empiece marzo», sería el 28 de febrero.
3. **El mes en curso como «próximo de ese nombre».** «Para diciembre» con hoy 19 de diciembre lo leo como este diciembre; también podría ser el del año que viene.
4. **D5 es solo de ahorro.** «At this rate, will I have spent 500 on food by March?» entra por «will I have» y busca ahorro de «food»: nombra que no hay. Una meta de gasto no está en el encargo.
5. **Sin cifra no hay D5.** «¿Cuánto tendré ahorrado para marzo?» y «How much will I have saved by March?» salen como falta de meta, no como proyección del acumulado.
6. **Horizontes que no leo:** «el próximo mes», «a fin de año» sin «para» ni «hasta» (sí leo «para fin de año»). Salen como falta de horizonte, que es honesto pero incompleto.
7. **Retiros de ahorro** no se restan del acumulado (no hay tipo en el libro).
8. **Formas de fecha límite que leo:** tras «para», «antes de», «hasta», «by», «before», «until», y «en N meses» / «in N months». Otras formas salen como falta de fecha.

## Los especímenes de la tajada 1, en el libro de prueba (hoy = 2026-12-19)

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

## Decisiones y supuestos de la tajada 1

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

## La frontera con los contrafactuales (tajada 1)

- **Derivadas → no reconocido:** `frontera.test.ts` prueba 8 frases de contrafactual (4 en español, 4 en inglés, con y sin signos = 16 pruebas), incluidas dos con forma de ritmo o de diferencia. Todas salen como `no_reconocida`, razón `supuesto`.
- **Ritmo sin «si» → no entra en los contrafactuales:** el código de los contrafactuales no está en `main`. La prueba lo importa de forma dinámica desde `../contrafactual/contrafactual.ts` solo si existe; si no, sus 22 pruebas se saltan con el motivo escrito. Es el único archivo que toca esa carpeta, solo en pruebas, y no la modifica. La prueba de autocontenido de `cercas.test.ts` excluye ese archivo a propósito.
- **Cómo la corrí entera:** en una copia de trabajo aparte, fuera del repo, con `duet/derivadas/` de esta rama y `duet/contrafactual/` de `duet/contrafactual-v3` (821ed9b) lado a lado. Ahí las 269 pasan, y las 133 de los contrafactuales siguen 133 de 133. Nada de eso se subió.

## Huecos de la tajada 1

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
- Las 16 pruebas del toque 1, las 8 del toque 2 y las 84 de la tajada 2 pasaron en la primera corrida.
- Mis sondas de la tajada 2 (frases mías, corridas después del pronóstico) dieron los huecos 4, 5 y 6 de la tajada 2; no cambié código por ellas.
- En la entrega v1, dos expectativas mías estaban mal en la primera corrida y las corregí a la salida del código después de rehacer la cuenta a mano: el ritmo mensual de ingreso (escribí 1,571.06; la cuenta da 4,700 ÷ 91 × 30.4167 = 1,570.97) y el libro sin ingreso (esperaba solo `total`; sin esas líneas el libro empieza el 2026-09-03 y también falta `historial`). Ninguna otra expectativa se movió.

## Cómo correr las pruebas

```
npx tsx --test --test-reporter=spec "duet/derivadas/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/derivadas/*.test.ts` (mismos números). Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022` sobre los 21 archivos `.ts`, salida 0 (TypeScript 5.9.3, `@types/node` 22, instalados fuera del repo). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/contrafactual/`)

269 pruebas: 235 pasan, 0 fallan, 34 saltadas (las mitades de las dos fronteras que necesitan el módulo de contrafactuales: 22 de la tajada 1 y 12 de la tajada 2).

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (9.252424ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (2.033252ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.3897ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.281514ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.613652ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.662628ms)
  ✔ parte: «What share of my income goes to rent?» (0.377105ms)
  ✔ parte: «What share of my income goes to rent» (0.356803ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.394736ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.690621ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.465537ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.283221ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.45642ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.337225ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.304202ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (20.128213ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.630381ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.375914ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.257056ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.371672ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.345535ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.269382ms)
  ✔ parte: «What percentage of my spending is sushi?» (0.809753ms)
  ✔ parte: «What percentage of my spending is sushi» (0.523182ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.361063ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.254162ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.267805ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.304676ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.258053ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.354893ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.451745ms)
  ✔ el ingreso ausente se nombra como ingreso (1.748327ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (8.023735ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (1.454643ms)
  ✔ el libro no trae ninguna línea de ingreso (0.409201ms)
  ✔ la frase no dice de qué total (0.361794ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.403475ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (2.762287ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (1.331808ms)
  ✔ D3 con un solo periodo (es y en) (0.615469ms)
  ✔ D3 sin ningún periodo (0.380688ms)
  ✔ D1 con un periodo que no se fija en fechas (0.412278ms)
  ✔ D1 con dos periodos (0.392429ms)
  ✔ D2 con un periodo elíptico (0.269799ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (4.145973ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (2.279168ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.699423ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.545211ms)
  ✔ con la tasa dada se suma, y se declara (0.964489ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.455068ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.452559ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.555105ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.495512ms)
✔ cerca · dos monedas sin tasa: falta la tasa (6.722081ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.117055ms)
✔ cerca · redondeo declarado (1.190469ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.375721ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.663849ms)
  ✔ ninguna fuente del módulo lee el reloj (1.70388ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (2.862582ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (1.420807ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (1.4294ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (1.066884ms)
✔ cerca · el módulo no toca la entrada ni enruta (4.052654ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.24994ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.123478ms)
✔ puerta de no reconocido (0.438894ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (16.301864ms)
  ✔ es: «Cuánto gasto en café por semana» (3.016155ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.814703ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (1.022282ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.916377ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.631734ms)
  ✔ en: «How much do I spend on groceries per week?» (0.932973ms)
  ✔ en: «How much do I spend on groceries per week» (0.803518ms)
  ✔ en: «how much do i spend on groceries per week» (1.421162ms)
  ✔ en: «What's my average monthly spend on gas?» (1.415022ms)
  ✔ en: «What's my average monthly spend on gas» (3.428992ms)
  ✔ en: «what's my average monthly spend on gas» (0.799339ms)
  ✔ el resultado declara la ventana, el total y la unidad (1.11275ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (1.376689ms)
  ✔ día: «al día» / «per day» (1.522275ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (4.296691ms)
  ✔ «este mes» corta la ventana en hoy (0.781055ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.864262ms)
  ✔ ingreso y ahorro también tienen ritmo (2.749617ms)
  ✔ sin categoría: entra toda la clase, y se declara (1.348187ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.852601ms)
✔ D1 · el ritmo: especímenes del encargo (48.599321ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.579834ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (1.032307ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.568851ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.482082ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.988724ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.776604ms)
  ✔ en: «What share of my income goes to rent?» (1.16538ms)
  ✔ en: «What share of my income goes to rent» (1.030186ms)
  ✔ en: «what share of my income goes to rent» (0.819892ms)
  ✔ en: «What percentage of my spending is food?» (1.052095ms)
  ✔ en: «What percentage of my spending is food» (0.77804ms)
  ✔ en: «what percentage of my spending is food» (0.786683ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.94301ms)
  ✔ periodo de la frase: «en noviembre» (0.970192ms)
  ✔ ahorro como parte del ingreso (0.76941ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (5.521874ms)
✔ D2 · la parte de un total: especímenes del encargo (22.115725ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.853912ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.812841ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (2.046205ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.53047ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.27387ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.228257ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.525608ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.673338ms)
  ✔ en: «how much more did i spend on gas this month than last month» (1.09439ms)
  ✔ en: «How much less came in in November than in October?» (0.333843ms)
  ✔ en: «How much less came in in November than in October» (0.193706ms)
  ✔ en: «how much less came in in november than in october» (0.165667ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.532383ms)
  ✔ «menos» con resultado: entraron 200 menos (0.253014ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.539249ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.431206ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.453512ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (11.750738ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (1.69996ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.596128ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.518321ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.368442ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.281684ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.212868ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.373906ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.286334ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.355421ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.396791ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.298739ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.153568ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.05917ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.041812ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.041705ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.037203ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (6.825604ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (8.519447ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (1.999013ms)
  ✔ «How much do I spend on groceries per week?» (0.699812ms)
  ✔ «What's my average monthly spend on gas?» (0.54266ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.078705ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.325824ms)
  ✔ «What share of my income goes to rent?» (0.656917ms)
  ✔ «What percentage of my spending is food?» (0.600507ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.226824ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.655574ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.470623ms)
✔ frontera · las frases de derivadas sí entran en derivadas (19.177466ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ﹣ «¿Cuánto gasto en café por semana?» (0.245766ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto gasto en café por semana» (0.038913ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.029704ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuál es mi gasto promedio al mes en gasolina» (0.02779ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week?» (0.031505ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week» (0.027578ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas?» (0.028557ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas» (0.147509ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.059783ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué porcentaje de mi ingreso se va en la renta» (0.043072ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué parte de lo que gasté fue en comida?» (0.044217ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué parte de lo que gasté fue en comida» (0.04003ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent?» (0.035599ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent» (0.038725ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food?» (0.039295ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food» (0.040009ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.04607ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.046002ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto menos entró en noviembre que en octubre?» (0.042134ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto menos entró en noviembre que en octubre» (0.860665ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.078562ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month» (0.0383ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (2.50761ms)
▶ frontera 2 · el supuesto sale de derivadas nombrando a los contrafactuales
  ✔ «Si hubiera ahorrado así desde enero, ¿llegaría a mil dólares para marzo?» (1.645875ms)
  ✔ «Si hubiera ahorrado así desde enero, llegaría a mil dólares para marzo» (0.354542ms)
  ✔ «If I had kept saving like this, would I reach 1,000 by March?» (0.392459ms)
  ✔ «If I had kept saving like this, would I reach 1,000 by March» (0.242322ms)
  ✔ «Si hubiera gastado a este ritmo, ¿cuánto habría gastado en comida en un año?» (0.165487ms)
  ✔ «Si hubiera gastado a este ritmo, cuánto habría gastado en comida en un año» (0.085373ms)
  ✔ «If I had spent at this rate, how much would I have spent on food in a year?» (0.189907ms)
  ✔ «If I had spent at this rate, how much would I have spent on food in a year» (0.18679ms)
✔ frontera 2 · el supuesto sale de derivadas nombrando a los contrafactuales (4.093756ms)
▶ frontera 2 · el ritmo sin supuesto sí entra en derivadas (D4 y D5)
  ✔ «A este ritmo, ¿cuánto gastaré en comida en un año?» (9.923069ms)
  ✔ «Si sigo así, ¿cuánto gasto en transporte al mes?» (6.968867ms)
  ✔ «At this rate, how much will I spend on food in a year?» (1.1507ms)
  ✔ «¿Llego a mil dólares ahorrados para marzo?» (2.647ms)
  ✔ «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.942791ms)
  ✔ «Will I reach 1,000 saved by March?» (0.727653ms)
✔ frontera 2 · el ritmo sin supuesto sí entra en derivadas (D4 y D5) (22.711204ms)
▶ frontera 2 · el ritmo sin supuesto no entra en los contrafactuales
  ﹣ «A este ritmo, ¿cuánto gastaré en comida en un año?» (0.110308ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «A este ritmo, cuánto gastaré en comida en un año» (0.115325ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si sigo así, ¿cuánto gasto en transporte al mes?» (0.038155ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si sigo así, cuánto gasto en transporte al mes» (0.026884ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «At this rate, how much will I spend on food in a year?» (0.024889ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «At this rate, how much will I spend on food in a year» (0.025131ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Llego a mil dólares ahorrados para marzo?» (0.028374ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Llego a mil dólares ahorrados para marzo» (0.024609ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.024561ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si sigo ahorrando así, junto los 2.000 para diciembre» (0.023278ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Will I reach 1,000 saved by March?» (0.023303ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Will I reach 1,000 saved by March» (0.024083ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera 2 · el ritmo sin supuesto no entra en los contrafactuales (0.710933ms)
▶ D4 · la proyección de un frente: especímenes del encargo
  ✔ es: «A este ritmo, ¿cuánto gastaré en comida en un año?» (11.325066ms)
  ✔ es: «A este ritmo, cuánto gastaré en comida en un año» (2.639137ms)
  ✔ es: «a este ritmo cuanto gastare en comida en un ano» (0.707826ms)
  ✔ es: «Si sigo así, ¿cuánto gasto en transporte al mes?» (3.88315ms)
  ✔ es: «Si sigo así, cuánto gasto en transporte al mes» (1.657941ms)
  ✔ es: «si sigo asi cuanto gasto en transporte al mes» (0.645273ms)
  ✔ en: «At this rate, how much will I spend on food in a year?» (0.862012ms)
  ✔ en: «At this rate, how much will I spend on food in a year» (1.470662ms)
  ✔ en: «at this rate how much will i spend on food in a year» (0.999605ms)
  ✔ en: «If I keep going like this, how much will I spend on transport per month?» (1.048788ms)
  ✔ en: «If I keep going like this, how much will I spend on transport per month» (0.711241ms)
  ✔ en: «if i keep going like this how much will i spend on transport per month» (0.65056ms)
  ✔ la declaración nombra la ventana, el ritmo, la división y el horizonte (0.68374ms)
  ✔ horizonte en meses: «en 6 meses» → 40 × 6 = 240.00 (0.754779ms)
  ✔ horizonte hasta una fecha: «hasta marzo» → 102 días × 120/91 = 134.51, ritmo diario (2.688598ms)
  ✔ horizonte en semanas: «in 4 weeks» → 28 días × 120/91 = 36.92 (0.614466ms)
  ✔ horizonte a fin de año: «para fin de año» → 12 días × 120/91 = 15.82 (0.561068ms)
  ✔ ventana de la frase: «medido en noviembre» → 45 ÷ 1 mes × 12 = 540.00 (0.541891ms)
  ✔ ventana que no es de meses completos: «medido este mes» → fórmula de días, 100 ÷ 19 × 365/12 = 160.09 (0.542713ms)
  ✔ el ahorro también se proyecta: «si sigo ahorrando así… en un año» → 1,200.00 (0.362946ms)
✔ D4 · la proyección de un frente: especímenes del encargo (34.693772ms)
▶ D4 · las faltas
  ✔ frente sin líneas: falta el gasto, nombrado primero (es y en) (1.356681ms)
  ✔ ventana sin cubrir: falta el historial (0.294121ms)
  ✔ horizonte que no se resuelve: falta el horizonte, nombrado (es y en) (0.664047ms)
  ✔ sin horizonte: falta el horizonte (0.324936ms)
  ✔ horizonte en una fecha ya pasada: falta el horizonte, no se proyecta hacia atrás (0.341381ms)
  ✔ el orden: gasto, historial, horizonte (0.24214ms)
  ✔ monedas mezcladas sin tasa: falta la tasa (es y en) (0.862437ms)
  ✔ con la tasa dada se suma; la tasa invertida no sirve (0.953603ms)
✔ D4 · las faltas (5.275599ms)
▶ D5 · el alcance de una meta: especímenes del encargo
  ✔ es: «¿Llego a mil dólares ahorrados para marzo?» (1.916828ms)
  ✔ es: «Llego a mil dólares ahorrados para marzo» (0.981607ms)
  ✔ es: «llego a mil dolares ahorrados para marzo» (0.620741ms)
  ✔ es: «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.526825ms)
  ✔ es: «Si sigo ahorrando así, junto los 2.000 para diciembre» (0.438429ms)
  ✔ es: «si sigo ahorrando asi junto los 2000 para diciembre» (0.374404ms)
  ✔ en: «Will I reach 1,000 saved by March?» (0.493823ms)
  ✔ en: «Will I reach 1,000 saved by March» (1.32944ms)
  ✔ en: «will i reach 1000 saved by march» (0.622116ms)
  ✔ en: «If I keep saving like this, will I reach $600 by March?» (0.414702ms)
  ✔ en: «If I keep saving like this, will I reach $600 by March» (0.313559ms)
  ✔ en: «if i keep saving like this will i reach $600 by march» (0.363463ms)
  ✔ llega, con su margen: «¿Llego a 500 dólares ahorrados para marzo?» → 136.26 sobre la meta (0.404699ms)
  ✔ no llega, con lo que falta: el resumen lo dice (0.479676ms)
  ✔ la meta ya alcanzada hoy llega, y lo declara (0.696293ms)
  ✔ un mes sin año es el próximo de ese nombre, y se declara (0.593972ms)
  ✔ un día del mes en curso ya pasado, sin año: el del año que viene (2027-12-10, 356 días) (0.708495ms)
  ✔ un fondo nombrado: «en Ahorro Demo» casa con su cuenta (0.527077ms)
  ✔ la meta sin moneda se lee en la moneda del ahorro, y se declara (0.499869ms)
✔ D5 · el alcance de una meta: especímenes del encargo (12.83029ms)
▶ D5 · las faltas
  ✔ la fecha ya pasada sale como falta de fecha, nombrada (es y en) (0.517865ms)
  ✔ sin fecha: falta la fecha (0.259169ms)
  ✔ fecha que no se fija: «para navidad» (0.208529ms)
  ✔ sin meta: falta la meta; sin meta ni fecha: las dos, en ese orden (0.251309ms)
  ✔ el ritmo sin historial: falta el historial (0.2591ms)
  ✔ un fondo nombrado sin líneas: falta el ahorro, nombrado primero (0.481449ms)
  ✔ la meta en otra moneda sin tasa: falta la tasa (USD→NIO), nunca invertida (0.309104ms)
✔ D5 · las faltas (2.44728ms)
▶ tajada 2 · la cerca: sin base, la cifra no sale
  ✔ con la base entera, declara (0.157462ms)
  ✔ sin horizonte, sin ritmo, sin división o sin ventana, lanza (0.336302ms)
✔ tajada 2 · la cerca: sin base, la cifra no sale (0.628262ms)
▶ tajada 2 · lecturas
  ✔ cifras de meta (0.136245ms)
  ✔ fechas límite contra hoy (0.234814ms)
✔ tajada 2 · lecturas (0.428272ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (16.175562ms)
  ✔ los pasos muestran la división entre meses (1.775124ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (0.774073ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (0.730894ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (20.49211ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (0.993403ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (0.817219ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (0.709115ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (0.676087ms)
  ✔ año con ventana de meses completos: el mensual por 12 (toque 2) (0.67853ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (4.274158ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (0.736701ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.386101ms)
  ✔ «¿Cuánto gasto en café al día?» (0.381886ms)
  ✔ «¿Cuánto gasto en café al año?» (0.426802ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.392675ms)
  ✔ «What is my average monthly spend on gas?» (0.396524ms)
✔ toque 1 · cada ritmo declara su división (2.910873ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.14416ms)
✔ toque 1 · mesesCompletos (0.196249ms)
▶ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12
  ✔ el café de la casa: 120 ÷ 3 × 12 = 480.00 al año (es y en, con signos, sin signos y dictado) (21.990293ms)
  ✔ el anual es exactamente el mensual por 12 en la misma ventana (1.376068ms)
  ✔ el por 12 va sobre el mensual sin redondear: gasolina 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04 (1.587413ms)
  ✔ los pasos y la declaración muestran la división entre meses por 12 (1.143969ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 × 12 = 540.00 (1.007614ms)
✔ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12 (28.33156ms)
▶ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días
  ✔ «este mes» (19 días): gasolina 100 ÷ 19 × 365 = 1,921.05 (0.766858ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días también en el año (0.7238ms)
  ✔ el mes con la misma ventana partida sigue igual: fórmula de días (sin cambio del toque 1) (0.944723ms)
✔ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días (2.72989ms)
ℹ tests 269
ℹ suites 30
ℹ pass 235
ℹ fail 0
ℹ cancelled 0
ℹ skipped 34
ℹ todo 0
ℹ duration_ms 716.629246
```

## Salida completa junto a `duet/contrafactual/` (copia de trabajo aparte, no subida)

269 pruebas: 269 pasan, 0 fallan, 0 saltadas. En la misma copia, las pruebas de los contrafactuales: 133 de 133.

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (9.401828ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (2.116968ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.387518ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.391747ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.665712ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.617294ms)
  ✔ parte: «What share of my income goes to rent?» (0.510449ms)
  ✔ parte: «What share of my income goes to rent» (0.31158ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.266889ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.731653ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.550273ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.248271ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.603587ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.346343ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.411154ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (20.93237ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.769118ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.424558ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.303374ms)
  ✔ ritmo: «How much do I spend on sushi per week» (2.139356ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.329688ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.219929ms)
  ✔ parte: «What percentage of my spending is sushi?» (2.130192ms)
  ✔ parte: «What percentage of my spending is sushi» (0.486438ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.286228ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.201ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.245748ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.183391ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.178068ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.201448ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.370854ms)
  ✔ el ingreso ausente se nombra como ingreso (0.416893ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (9.248185ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (1.042621ms)
  ✔ el libro no trae ninguna línea de ingreso (0.447764ms)
  ✔ la frase no dice de qué total (0.313788ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.270675ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (2.184476ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (0.943301ms)
  ✔ D3 con un solo periodo (es y en) (0.551987ms)
  ✔ D3 sin ningún periodo (0.32556ms)
  ✔ D1 con un periodo que no se fija en fechas (0.402917ms)
  ✔ D1 con dos periodos (0.300514ms)
  ✔ D2 con un periodo elíptico (0.237219ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (2.95891ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (0.941478ms)
  ✔ D2: la parte trae córdobas y el total dólares (1.784008ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.449428ms)
  ✔ con la tasa dada se suma, y se declara (0.804366ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.389264ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.292638ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.263685ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.414869ms)
✔ cerca · dos monedas sin tasa: falta la tasa (5.545242ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (0.893355ms)
✔ cerca · redondeo declarado (0.95192ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.416492ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.534933ms)
  ✔ ninguna fuente del módulo lee el reloj (0.745947ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (1.794037ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (1.264994ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (0.94474ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (0.868203ms)
✔ cerca · el módulo no toca la entrada ni enruta (3.227117ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.182041ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.104991ms)
✔ puerta de no reconocido (0.343505ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (9.258926ms)
  ✔ es: «Cuánto gasto en café por semana» (2.194207ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.570834ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (0.727118ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.495334ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.479706ms)
  ✔ en: «How much do I spend on groceries per week?» (0.668311ms)
  ✔ en: «How much do I spend on groceries per week» (0.519605ms)
  ✔ en: «how much do i spend on groceries per week» (0.916834ms)
  ✔ en: «What's my average monthly spend on gas?» (0.839399ms)
  ✔ en: «What's my average monthly spend on gas» (0.487575ms)
  ✔ en: «what's my average monthly spend on gas» (0.414139ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.611301ms)
  ✔ mes declara la división por meses en ventana de meses completos; año declara sus 365 días (1.831379ms)
  ✔ día: «al día» / «per day» (0.705198ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (0.719644ms)
  ✔ «este mes» corta la ventana en hoy (0.401396ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.417896ms)
  ✔ ingreso y ahorro también tienen ritmo (0.861643ms)
  ✔ sin categoría: entra toda la clase, y se declara (0.458258ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.505422ms)
✔ D1 · el ritmo: especímenes del encargo (25.36347ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.77376ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (0.661687ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.463939ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.003497ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.575153ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.459468ms)
  ✔ en: «What share of my income goes to rent?» (1.826394ms)
  ✔ en: «What share of my income goes to rent» (0.464763ms)
  ✔ en: «what share of my income goes to rent» (0.679076ms)
  ✔ en: «What percentage of my spending is food?» (2.10635ms)
  ✔ en: «What percentage of my spending is food» (0.507284ms)
  ✔ en: «what percentage of my spending is food» (0.583722ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.714816ms)
  ✔ periodo de la frase: «en noviembre» (0.774506ms)
  ✔ ahorro como parte del ingreso (0.646873ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (3.710049ms)
✔ D2 · la parte de un total: especímenes del encargo (17.537415ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.201941ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.838089ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (0.510321ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.39189ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.302418ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.23978ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.574913ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.463336ms)
  ✔ en: «how much more did i spend on gas this month than last month» (0.357864ms)
  ✔ en: «How much less came in in November than in October?» (0.302413ms)
  ✔ en: «How much less came in in November than in October» (0.232274ms)
  ✔ en: «how much less came in in november than in october» (0.168905ms)
  ✔ las dos cifras se declaran con sus dos periodos (1.122624ms)
  ✔ «menos» con resultado: entraron 200 menos (0.374624ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.82065ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.517517ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.377114ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (9.367618ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (1.514249ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.338912ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.308179ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.141884ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.229781ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.168301ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.280246ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.163091ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.278858ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.323189ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.200003ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.099807ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.053592ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.038013ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.039118ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.036239ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (5.10631ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (6.317057ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (1.793859ms)
  ✔ «How much do I spend on groceries per week?» (0.581824ms)
  ✔ «What's my average monthly spend on gas?» (0.508551ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (1.631562ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.258516ms)
  ✔ «What share of my income goes to rent?» (0.568251ms)
  ✔ «What percentage of my spending is food?» (0.651705ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.979262ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.516526ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.373374ms)
✔ frontera · las frases de derivadas sí entran en derivadas (15.542075ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ✔ «¿Cuánto gasto en café por semana?» (34.161719ms)
  ✔ «Cuánto gasto en café por semana» (0.583124ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.39612ms)
  ✔ «Cuál es mi gasto promedio al mes en gasolina» (0.421415ms)
  ✔ «How much do I spend on groceries per week?» (0.314301ms)
  ✔ «How much do I spend on groceries per week» (0.363772ms)
  ✔ «What's my average monthly spend on gas?» (0.442384ms)
  ✔ «What's my average monthly spend on gas» (0.560901ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.414ms)
  ✔ «Qué porcentaje de mi ingreso se va en la renta» (0.200689ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.155875ms)
  ✔ «Qué parte de lo que gasté fue en comida» (0.130907ms)
  ✔ «What share of my income goes to rent?» (0.2056ms)
  ✔ «What share of my income goes to rent» (0.142993ms)
  ✔ «What percentage of my spending is food?» (0.219502ms)
  ✔ «What percentage of my spending is food» (0.167291ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.14402ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.258264ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.151633ms)
  ✔ «Cuánto menos entró en noviembre que en octubre» (0.172971ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.181982ms)
  ✔ «How much more did I spend on gas this month than last month» (0.162656ms)
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (41.010051ms)
▶ frontera 2 · el supuesto sale de derivadas nombrando a los contrafactuales
  ✔ «Si hubiera ahorrado así desde enero, ¿llegaría a mil dólares para marzo?» (1.824537ms)
  ✔ «Si hubiera ahorrado así desde enero, llegaría a mil dólares para marzo» (0.31673ms)
  ✔ «If I had kept saving like this, would I reach 1,000 by March?» (0.551216ms)
  ✔ «If I had kept saving like this, would I reach 1,000 by March» (0.299675ms)
  ✔ «Si hubiera gastado a este ritmo, ¿cuánto habría gastado en comida en un año?» (0.200732ms)
  ✔ «Si hubiera gastado a este ritmo, cuánto habría gastado en comida en un año» (0.142071ms)
  ✔ «If I had spent at this rate, how much would I have spent on food in a year?» (0.100729ms)
  ✔ «If I had spent at this rate, how much would I have spent on food in a year» (0.133183ms)
✔ frontera 2 · el supuesto sale de derivadas nombrando a los contrafactuales (5.304033ms)
▶ frontera 2 · el ritmo sin supuesto sí entra en derivadas (D4 y D5)
  ✔ «A este ritmo, ¿cuánto gastaré en comida en un año?» (8.985479ms)
  ✔ «Si sigo así, ¿cuánto gasto en transporte al mes?» (5.217418ms)
  ✔ «At this rate, how much will I spend on food in a year?» (0.594225ms)
  ✔ «¿Llego a mil dólares ahorrados para marzo?» (2.117144ms)
  ✔ «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.87705ms)
  ✔ «Will I reach 1,000 saved by March?» (0.567335ms)
✔ frontera 2 · el ritmo sin supuesto sí entra en derivadas (D4 y D5) (19.643831ms)
▶ frontera 2 · el ritmo sin supuesto no entra en los contrafactuales
  ✔ «A este ritmo, ¿cuánto gastaré en comida en un año?» (21.02411ms)
  ✔ «A este ritmo, cuánto gastaré en comida en un año» (0.357551ms)
  ✔ «Si sigo así, ¿cuánto gasto en transporte al mes?» (0.267671ms)
  ✔ «Si sigo así, cuánto gasto en transporte al mes» (0.177544ms)
  ✔ «At this rate, how much will I spend on food in a year?» (0.166287ms)
  ✔ «At this rate, how much will I spend on food in a year» (0.224838ms)
  ✔ «¿Llego a mil dólares ahorrados para marzo?» (0.207575ms)
  ✔ «Llego a mil dólares ahorrados para marzo» (1.357722ms)
  ✔ «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.366095ms)
  ✔ «Si sigo ahorrando así, junto los 2.000 para diciembre» (0.279426ms)
  ✔ «Will I reach 1,000 saved by March?» (0.273579ms)
  ✔ «Will I reach 1,000 saved by March» (0.214288ms)
✔ frontera 2 · el ritmo sin supuesto no entra en los contrafactuales (25.215221ms)
▶ D4 · la proyección de un frente: especímenes del encargo
  ✔ es: «A este ritmo, ¿cuánto gastaré en comida en un año?» (10.988211ms)
  ✔ es: «A este ritmo, cuánto gastaré en comida en un año» (2.554441ms)
  ✔ es: «a este ritmo cuanto gastare en comida en un ano» (0.720613ms)
  ✔ es: «Si sigo así, ¿cuánto gasto en transporte al mes?» (3.927153ms)
  ✔ es: «Si sigo así, cuánto gasto en transporte al mes» (1.569965ms)
  ✔ es: «si sigo asi cuanto gasto en transporte al mes» (0.683893ms)
  ✔ en: «At this rate, how much will I spend on food in a year?» (2.823961ms)
  ✔ en: «At this rate, how much will I spend on food in a year» (0.857108ms)
  ✔ en: «at this rate how much will i spend on food in a year» (0.910255ms)
  ✔ en: «If I keep going like this, how much will I spend on transport per month?» (0.913731ms)
  ✔ en: «If I keep going like this, how much will I spend on transport per month» (0.509099ms)
  ✔ en: «if i keep going like this how much will i spend on transport per month» (0.540683ms)
  ✔ la declaración nombra la ventana, el ritmo, la división y el horizonte (0.633056ms)
  ✔ horizonte en meses: «en 6 meses» → 40 × 6 = 240.00 (0.709261ms)
  ✔ horizonte hasta una fecha: «hasta marzo» → 102 días × 120/91 = 134.51, ritmo diario (0.859926ms)
  ✔ horizonte en semanas: «in 4 weeks» → 28 días × 120/91 = 36.92 (0.639579ms)
  ✔ horizonte a fin de año: «para fin de año» → 12 días × 120/91 = 15.82 (0.744457ms)
  ✔ ventana de la frase: «medido en noviembre» → 45 ÷ 1 mes × 12 = 540.00 (0.684448ms)
  ✔ ventana que no es de meses completos: «medido este mes» → fórmula de días, 100 ÷ 19 × 365/12 = 160.09 (0.846597ms)
  ✔ el ahorro también se proyecta: «si sigo ahorrando así… en un año» → 1,200.00 (0.383549ms)
✔ D4 · la proyección de un frente: especímenes del encargo (33.947964ms)
▶ D4 · las faltas
  ✔ frente sin líneas: falta el gasto, nombrado primero (es y en) (1.045144ms)
  ✔ ventana sin cubrir: falta el historial (0.388888ms)
  ✔ horizonte que no se resuelve: falta el horizonte, nombrado (es y en) (0.865998ms)
  ✔ sin horizonte: falta el horizonte (2.047575ms)
  ✔ horizonte en una fecha ya pasada: falta el horizonte, no se proyecta hacia atrás (0.436481ms)
  ✔ el orden: gasto, historial, horizonte (0.250716ms)
  ✔ monedas mezcladas sin tasa: falta la tasa (es y en) (0.759384ms)
  ✔ con la tasa dada se suma; la tasa invertida no sirve (2.025581ms)
✔ D4 · las faltas (8.099365ms)
▶ D5 · el alcance de una meta: especímenes del encargo
  ✔ es: «¿Llego a mil dólares ahorrados para marzo?» (1.917145ms)
  ✔ es: «Llego a mil dólares ahorrados para marzo» (0.972934ms)
  ✔ es: «llego a mil dolares ahorrados para marzo» (0.502334ms)
  ✔ es: «Si sigo ahorrando así, ¿junto los 2.000 para diciembre?» (0.510337ms)
  ✔ es: «Si sigo ahorrando así, junto los 2.000 para diciembre» (0.439726ms)
  ✔ es: «si sigo ahorrando asi junto los 2000 para diciembre» (0.334298ms)
  ✔ en: «Will I reach 1,000 saved by March?» (0.46945ms)
  ✔ en: «Will I reach 1,000 saved by March» (0.567461ms)
  ✔ en: «will i reach 1000 saved by march» (0.61404ms)
  ✔ en: «If I keep saving like this, will I reach $600 by March?» (0.454552ms)
  ✔ en: «If I keep saving like this, will I reach $600 by March» (0.438385ms)
  ✔ en: «if i keep saving like this will i reach $600 by march» (0.32549ms)
  ✔ llega, con su margen: «¿Llego a 500 dólares ahorrados para marzo?» → 136.26 sobre la meta (0.48679ms)
  ✔ no llega, con lo que falta: el resumen lo dice (0.995083ms)
  ✔ la meta ya alcanzada hoy llega, y lo declara (0.507364ms)
  ✔ un mes sin año es el próximo de ese nombre, y se declara (0.565465ms)
  ✔ un día del mes en curso ya pasado, sin año: el del año que viene (2027-12-10, 356 días) (0.784526ms)
  ✔ un fondo nombrado: «en Ahorro Demo» casa con su cuenta (0.75357ms)
  ✔ la meta sin moneda se lee en la moneda del ahorro, y se declara (0.56211ms)
✔ D5 · el alcance de una meta: especímenes del encargo (13.405532ms)
▶ D5 · las faltas
  ✔ la fecha ya pasada sale como falta de fecha, nombrada (es y en) (0.484006ms)
  ✔ sin fecha: falta la fecha (0.290302ms)
  ✔ fecha que no se fija: «para navidad» (0.221605ms)
  ✔ sin meta: falta la meta; sin meta ni fecha: las dos, en ese orden (0.392676ms)
  ✔ el ritmo sin historial: falta el historial (0.717963ms)
  ✔ un fondo nombrado sin líneas: falta el ahorro, nombrado primero (4.410467ms)
  ✔ la meta en otra moneda sin tasa: falta la tasa (USD→NIO), nunca invertida (0.416503ms)
✔ D5 · las faltas (7.198973ms)
▶ tajada 2 · la cerca: sin base, la cifra no sale
  ✔ con la base entera, declara (0.176184ms)
  ✔ sin horizonte, sin ritmo, sin división o sin ventana, lanza (0.455576ms)
✔ tajada 2 · la cerca: sin base, la cifra no sale (0.770703ms)
▶ tajada 2 · lecturas
  ✔ cifras de meta (0.147555ms)
  ✔ fechas límite contra hoy (0.187063ms)
✔ tajada 2 · lecturas (0.401015ms)
▶ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses
  ✔ el café de la casa: 120 ÷ 3 = 40.00 al mes, la misma cifra que el cese de los contrafactuales (es y en, con y sin signos) (12.412751ms)
  ✔ los pasos muestran la división entre meses (2.120868ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 (0.720797ms)
  ✔ «el mes pasado» es un mes completo: gasolina 80 ÷ 1 (0.684988ms)
✔ toque 1 · ventana de meses completos: el ritmo mensual es el total entre los meses (16.699335ms)
▶ toque 1 · cualquier otra ventana: manda la fórmula de días
  ✔ «este mes» no es mes completo: gasolina 100 ÷ 19 × 30.4167 = 160.09 (0.955505ms)
  ✔ «en diciembre» recortado en hoy deja de ser mes completo (0.778579ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días (0.734958ms)
  ✔ semana con ventana de meses completos sigue con la fórmula de días, y lo declara (0.686748ms)
  ✔ año con ventana de meses completos: el mensual por 12 (toque 2) (0.664128ms)
✔ toque 1 · cualquier otra ventana: manda la fórmula de días (4.284705ms)
▶ toque 1 · cada ritmo declara su división
  ✔ «¿Cuánto gasto en café al mes?» (0.720418ms)
  ✔ «¿Cuánto gasto en café por semana?» (0.42736ms)
  ✔ «¿Cuánto gasto en café al día?» (0.381984ms)
  ✔ «¿Cuánto gasto en café al año?» (0.418148ms)
  ✔ «¿Cuánto gasto en gasolina al mes este mes?» (0.315835ms)
  ✔ «What is my average monthly spend on gas?» (0.431622ms)
✔ toque 1 · cada ritmo declara su división (2.889095ms)
▶ toque 1 · mesesCompletos
  ✔ cuenta meses de calendario solo si la ventana empieza un día 1 y termina a fin de mes (0.145744ms)
✔ toque 1 · mesesCompletos (0.195376ms)
▶ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12
  ✔ el café de la casa: 120 ÷ 3 × 12 = 480.00 al año (es y en, con signos, sin signos y dictado) (16.492063ms)
  ✔ el anual es exactamente el mensual por 12 en la misma ventana (0.898751ms)
  ✔ el por 12 va sobre el mensual sin redondear: gasolina 140 ÷ 3 × 12 = 560.00, no 46.67 × 12 = 560.04 (0.838761ms)
  ✔ los pasos y la declaración muestran la división entre meses por 12 (0.560154ms)
  ✔ un mes nombrado entero: «en noviembre» → 45 ÷ 1 × 12 = 540.00 (0.555289ms)
✔ toque 2 · ventana de meses completos: el ritmo anual es el mensual por 12 (20.051083ms)
▶ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días
  ✔ «este mes» (19 días): gasolina 100 ÷ 19 × 365 = 1,921.05 (0.476711ms)
  ✔ «los últimos 2 meses» no empieza un día 1: fórmula de días también en el año (0.561265ms)
  ✔ el mes con la misma ventana partida sigue igual: fórmula de días (sin cambio del toque 1) (0.524647ms)
✔ toque 2 · ventana que no es de meses enteros: el año sigue la fórmula de días (1.805931ms)
ℹ tests 269
ℹ suites 30
ℹ pass 269
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 866.804137
```
