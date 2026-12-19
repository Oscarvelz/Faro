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
| `derivadas.test.ts` | 54 pruebas: los 11 especímenes del encargo y uno mío (D3 en inglés con «less»), cada uno con signos, sin signos y dictado, más unidades, periodos de la frase, clases y casos de cero. |
| `cercas.test.ts` | 58 pruebas: ventana no cubierta, categoría ausente y su orden, total en cero o fuera del libro, periodo sin resolver, dos monedas sin tasa, tasa invertida o encadenada, «pesos», redondeo, «hoy», entrada intacta, módulo autocontenido, puerta de no reconocido. |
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
| ¿Cuál es mi gasto promedio al mes en gasolina? | 140.00 USD ÷ 91 × 30.4167 = **46.79 USD por mes** |
| How much do I spend on groceries per week? | 600.00 USD ÷ 91 × 7 = **46.15 USD per week** |
| What's my average monthly spend on gas? | **46.79 USD per month** |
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
7. **Ritmo:** total ÷ días de la ventana × días de la unidad. Día = 1, semana = 7, **mes = 365/12 = 30.4167, año = 365** (supuestos declarados en cada resultado).
8. **Cero:** si la categoría tiene líneas en el libro pero ninguna en una ventana cubierta, la cifra de esa ventana es cero, y se declara. En D3 lo pide el encargo; en D1 y D2 lo apliqué igual.
9. **Moneda:** la que pide la frase («en córdobas», «in dollars»); si no pide, la única de las líneas del cálculo; si hay varias, la que más líneas trae (empate: orden alfabético), declarado. Cualquier otra moneda necesita su tasa exacta dada; si falta, se nombra el par (`NIO→USD`). Las tasas nunca se invierten ni se encadenan. «Pesos» queda `PESOS` y nunca se convierte por sí solo.
10. **D3:** diferencia = primer periodo − segundo, en el orden de la frase, siempre. Si la pregunta dice «más» y el libro da menos (o al revés), el resumen lo dice: «Al revés de lo que dice la pregunta: …». Si los periodos tienen distinto largo (19 contra 30 días), se comparan los totales tal cual y se declara.
11. **Orden de los faltantes:** la clase sin ninguna línea en todo el libro (`gasto`, `ingreso` o `ahorro`) va primero; en D2 después va el total que falta en la frase o en el libro; luego la unidad (D1); luego el periodo; luego el historial; la tasa y el total en cero salen al sumar, porque antes no se saben.
12. **Futuro:** líneas con fecha posterior a hoy quedan fuera de toda cifra y se declaran.
13. **Puerta de no reconocido:** sale como `supuesto` una frase con las marcas de los contrafactuales («si hubiera», «si no hubiera», «si dejo de», «if I had», «if I hadn't», «if I stop»…) y también cualquier otro supuesto o condicional («si …», «supongamos», «tendría», «ahorraría», «what if», «if I», «would»).
14. **Después de mis sondas** (frases mías, no un banco de la casa) agregué a la lista de vacías «am», «im», «i'm», «portion», «porción», y «portion / porción» como palabras de D2.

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
- **Cómo la corrí entera:** en una copia de trabajo aparte, fuera del repo, con `duet/derivadas/` de esta rama y `duet/contrafactual/` de `duet/contrafactual-v3` (821ed9b) lado a lado. Ahí las 161 pasan, y las 133 de los contrafactuales siguen 133 de 133. Nada de eso se subió.

## Huecos

1. **Días del mes y del año.** Tu fórmula pide «días de la unidad». Puse mes = 365/12 y año = 365. Con eso el ritmo mensual de una ventana de tres meses no es total ÷ 3: café 120 USD da 40.11 por mes aquí y 40.00 en el cese de los contrafactuales. Falta tu ley: 365/12, 30, 30.4375, o total ÷ meses cuando la ventana es de meses enteros.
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

## Lo que no verifiqué

- No corrí nada contra el libro real de la app ni contra `src/` (rama `source`): solo el libro sintético.
- No corrí sondas de la casa ni ningún banco sellado. Las sondas mías están descritas en la decisión 14.
- Dos expectativas mías estaban mal en la primera corrida y las corregí a la salida del código después de rehacer la cuenta a mano: el ritmo mensual de ingreso (escribí 1,571.06; la cuenta da 4,700 ÷ 91 × 30.4167 = 1,570.97) y el libro sin ingreso (esperaba solo `total`; sin esas líneas el libro empieza el 2026-09-03 y también falta `historial`). Ninguna otra expectativa se movió.

## Cómo correr las pruebas

```
npx tsx --test --test-reporter=spec "duet/derivadas/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/derivadas/*.test.ts` (mismos números). Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022` sobre los 14 archivos, salida 0 (TypeScript 5.9.3, `@types/node` 22, instalados fuera del repo). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/contrafactual/`)

139 pasan, 0 fallan, 22 saltadas (la mitad de la frontera que necesita el módulo de contrafactuales).

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (15.564523ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (4.458705ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.564292ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.683225ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.809261ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.754772ms)
  ✔ parte: «What share of my income goes to rent?» (0.611541ms)
  ✔ parte: «What share of my income goes to rent» (0.539155ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.518573ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.674952ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.402464ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.371516ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.563315ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.46428ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.382171ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (35.081033ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (0.727355ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.383925ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.43582ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.417063ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.319176ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.262265ms)
  ✔ parte: «What percentage of my spending is sushi?» (0.789683ms)
  ✔ parte: «What percentage of my spending is sushi» (0.611921ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.34184ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.230353ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.327332ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.254604ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.332655ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.430901ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.532708ms)
  ✔ el ingreso ausente se nombra como ingreso (0.525436ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (7.680426ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (1.129769ms)
  ✔ el libro no trae ninguna línea de ingreso (0.393292ms)
  ✔ la frase no dice de qué total (0.313368ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.276443ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (2.238211ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (2.005067ms)
  ✔ D3 con un solo periodo (es y en) (1.048925ms)
  ✔ D3 sin ningún periodo (0.316325ms)
  ✔ D1 con un periodo que no se fija en fechas (0.300094ms)
  ✔ D1 con dos periodos (0.246923ms)
  ✔ D2 con un periodo elíptico (0.27293ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (4.375203ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (0.836223ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.5329ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.387949ms)
  ✔ con la tasa dada se suma, y se declara (0.716588ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.436321ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.345445ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.316643ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.485329ms)
✔ cerca · dos monedas sin tasa: falta la tasa (4.268365ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.233996ms)
✔ cerca · redondeo declarado (1.298074ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.448425ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.628655ms)
  ✔ ninguna fuente del módulo lee el reloj (0.762755ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (1.96508ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (1.460925ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (1.474396ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (0.66777ms)
✔ cerca · el módulo no toca la entrada ni enruta (3.710328ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.186473ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.072858ms)
✔ puerta de no reconocido (0.315962ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (10.247245ms)
  ✔ es: «Cuánto gasto en café por semana» (2.281224ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.722668ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (4.975288ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.77706ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.528531ms)
  ✔ en: «How much do I spend on groceries per week?» (0.737506ms)
  ✔ en: «How much do I spend on groceries per week» (0.744371ms)
  ✔ en: «how much do i spend on groceries per week» (0.894405ms)
  ✔ en: «What's my average monthly spend on gas?» (1.048056ms)
  ✔ en: «What's my average monthly spend on gas» (0.486859ms)
  ✔ en: «what's my average monthly spend on gas» (0.471356ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.785363ms)
  ✔ mes y año declaran cuántos días valen (0.79008ms)
  ✔ día: «al día» / «per day» (0.867071ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (1.095576ms)
  ✔ «este mes» corta la ventana en hoy (0.518675ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.745854ms)
  ✔ ingreso y ahorro también tienen ritmo (1.054822ms)
  ✔ sin categoría: entra toda la clase, y se declara (0.598083ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.625366ms)
✔ D1 · el ritmo: especímenes del encargo (32.576098ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.747322ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (0.746945ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (1.55583ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (1.161231ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.665055ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.428516ms)
  ✔ en: «What share of my income goes to rent?» (4.73955ms)
  ✔ en: «What share of my income goes to rent» (0.570405ms)
  ✔ en: «what share of my income goes to rent» (3.122025ms)
  ✔ en: «What percentage of my spending is food?» (0.685372ms)
  ✔ en: «What percentage of my spending is food» (0.457581ms)
  ✔ en: «what percentage of my spending is food» (0.451061ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.516478ms)
  ✔ periodo de la frase: «en noviembre» (0.567518ms)
  ✔ ahorro como parte del ingreso (0.352755ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (2.182752ms)
✔ D2 · la parte de un total: especímenes del encargo (21.489111ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.302424ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.525756ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (4.035236ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.529859ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.319902ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.341018ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.739597ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.554186ms)
  ✔ en: «how much more did i spend on gas this month than last month» (1.145827ms)
  ✔ en: «How much less came in in November than in October?» (0.369537ms)
  ✔ en: «How much less came in in November than in October» (0.286568ms)
  ✔ en: «how much less came in in november than in october» (0.194476ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.510954ms)
  ✔ «menos» con resultado: entraron 200 menos (0.331114ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.485096ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.465595ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.387138ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (12.990471ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (2.097696ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.472192ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.525205ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.437187ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.408538ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.227211ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.42555ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.297226ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.444284ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.488834ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.272829ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.157121ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.148322ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.067099ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.052138ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.043893ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (7.984861ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (7.932143ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (3.123403ms)
  ✔ «How much do I spend on groceries per week?» (1.180054ms)
  ✔ «What's my average monthly spend on gas?» (3.051231ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.969173ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.74085ms)
  ✔ «What share of my income goes to rent?» (0.730649ms)
  ✔ «What percentage of my spending is food?» (1.133043ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.215254ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (1.091694ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.451426ms)
✔ frontera · las frases de derivadas sí entran en derivadas (25.191888ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ﹣ «¿Cuánto gasto en café por semana?» (0.14952ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto gasto en café por semana» (0.055548ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.034819ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuál es mi gasto promedio al mes en gasolina» (0.029463ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week?» (0.027518ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much do I spend on groceries per week» (0.028733ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas?» (0.028512ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What's my average monthly spend on gas» (0.086841ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué porcentaje de mi ingreso se va en la renta?» (0.044275ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué porcentaje de mi ingreso se va en la renta» (0.035164ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Qué parte de lo que gasté fue en comida?» (0.029733ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Qué parte de lo que gasté fue en comida» (0.028149ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent?» (0.027368ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What share of my income goes to rent» (0.029724ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food?» (0.027202ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «What percentage of my spending is food» (0.029919ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.197842ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.054922ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuánto menos entró en noviembre que en octubre?» (0.036746ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Cuánto menos entró en noviembre que en octubre» (0.171486ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.038421ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month» (0.042379ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (1.710891ms)
ℹ tests 161
ℹ suites 15
ℹ pass 139
ℹ fail 0
ℹ cancelled 0
ℹ skipped 22
ℹ todo 0
ℹ duration_ms 429.454014
```

## Salida completa junto a `duet/contrafactual/` (copia de trabajo aparte, no subida)

161 pasan, 0 fallan, 0 saltadas. En la misma copia, las pruebas de los contrafactuales: 133 de 133.

```
▶ cerca · la ventana no cubierta: falta el historial y se nombra
  ✔ ritmo: «¿Cuánto gasto en café por semana?» (13.849458ms)
  ✔ ritmo: «Cuánto gasto en café por semana» (2.532496ms)
  ✔ ritmo: «How much do I spend on coffee per week?» (0.76313ms)
  ✔ ritmo: «How much do I spend on coffee per week» (0.326732ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en la renta?» (2.120547ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en la renta» (0.601108ms)
  ✔ parte: «What share of my income goes to rent?» (0.738576ms)
  ✔ parte: «What share of my income goes to rent» (0.356322ms)
  ✔ diferencia: «¿Cuánto más gasté en gasolina en noviembre que en octubre?» (1.636127ms)
  ✔ diferencia: «Cuánto más gasté en gasolina en noviembre que en octubre» (0.758498ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October?» (0.532429ms)
  ✔ diferencia: «How much more did I spend on gas in November than in October» (0.396876ms)
  ✔ D1 con «este año»: el libro empieza en agosto, no cubre desde enero (0.490415ms)
  ✔ D3: solo el periodo no cubierto falla; nunca cuenta como cero (0.683574ms)
  ✔ libro vacío: se nombra que no hay historial, después de la categoría (0.568342ms)
✔ cerca · la ventana no cubierta: falta el historial y se nombra (27.948976ms)
▶ cerca · la categoría ausente: falta el gasto y se nombra primero
  ✔ ritmo: «¿Cuánto gasto en sushi por semana?» (1.080276ms)
  ✔ ritmo: «Cuánto gasto en sushi por semana» (0.412161ms)
  ✔ ritmo: «How much do I spend on sushi per week?» (0.422016ms)
  ✔ ritmo: «How much do I spend on sushi per week» (0.445017ms)
  ✔ parte: «¿Qué porcentaje de mi ingreso se va en sushi?» (0.503054ms)
  ✔ parte: «Qué porcentaje de mi ingreso se va en sushi» (0.345613ms)
  ✔ parte: «What percentage of my spending is sushi?» (1.072298ms)
  ✔ parte: «What percentage of my spending is sushi» (0.61837ms)
  ✔ diferencia: «¿Cuánto más gasté en sushi este mes que el mes pasado?» (0.542181ms)
  ✔ diferencia: «Cuánto más gasté en sushi este mes que el mes pasado» (0.382814ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month?» (0.314599ms)
  ✔ diferencia: «How much more did I spend on sushi this month than last month» (0.370909ms)
  ✔ el gasto ausente va antes que el historial (libro corto) (0.295159ms)
  ✔ el gasto ausente va antes que el periodo sin resolver (0.371365ms)
  ✔ el gasto ausente va antes que la unidad que falta (0.576308ms)
  ✔ el ingreso ausente se nombra como ingreso (0.567499ms)
✔ cerca · la categoría ausente: falta el gasto y se nombra primero (8.909198ms)
▶ cerca · el total en cero o fuera del libro: nunca se divide contra nada
  ✔ ingreso en cero en la ventana (es y en) (2.725133ms)
  ✔ el libro no trae ninguna línea de ingreso (0.474572ms)
  ✔ la frase no dice de qué total (0.386051ms)
  ✔ parte y total de la misma clase sin categoría: falta la categoría (0.385622ms)
✔ cerca · el total en cero o fuera del libro: nunca se divide contra nada (4.123398ms)
▶ cerca · el periodo sin resolver: falta el periodo y se nombra
  ✔ D3 «el pasado» (es) y «the previous one» (en) no se resuelven solos (0.987077ms)
  ✔ D3 con un solo periodo (es y en) (0.607122ms)
  ✔ D3 sin ningún periodo (0.316837ms)
  ✔ D1 con un periodo que no se fija en fechas (0.35697ms)
  ✔ D1 con dos periodos (0.291149ms)
  ✔ D2 con un periodo elíptico (0.28996ms)
✔ cerca · el periodo sin resolver: falta el periodo y se nombra (3.551772ms)
▶ cerca · dos monedas sin tasa: falta la tasa
  ✔ D1 (es y en) (1.076236ms)
  ✔ D2: la parte trae córdobas y el total dólares (0.635176ms)
  ✔ D3: un periodo en córdobas y otro en dólares (0.526873ms)
  ✔ con la tasa dada se suma, y se declara (1.193173ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.53571ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.452101ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.543689ms)
  ✔ la frase pide otra moneda: «en córdobas» con solo dólares y sin tasa → falta la tasa (0.457454ms)
✔ cerca · dos monedas sin tasa: falta la tasa (5.712867ms)
▶ cerca · redondeo declarado
  ✔ montos a dos decimales y porcentaje a un decimal (1.188891ms)
✔ cerca · redondeo declarado (1.265413ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.511621ms)
  ✔ el resultado depende solo de «hoy»: otro «hoy», otra ventana (0.894381ms)
  ✔ ninguna fuente del módulo lee el reloj (0.76217ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (2.3025ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (2.882297ms)
  ✔ los únicos estados de salida son calcular, nombrar lo que falta o no reconocer (1.330143ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de duet/contrafactual (0.79741ms)
✔ cerca · el módulo no toca la entrada ni enruta (5.149011ms)
▶ puerta de no reconocido
  ✔ un total sin unidad no es ritmo: «¿Cuánto gasté en café en noviembre?» (0.246285ms)
  ✔ un condicional sin «si hubiera» tampoco entra: «¿Cuánto ahorraría al mes?» (0.08753ms)
✔ puerta de no reconocido (0.405325ms)
▶ D1 · el ritmo: especímenes del encargo
  ✔ es: «¿Cuánto gasto en café por semana?» (16.503033ms)
  ✔ es: «Cuánto gasto en café por semana» (7.244166ms)
  ✔ es: «cuanto gasto en cafe por semana» (0.498527ms)
  ✔ es: «¿Cuál es mi gasto promedio al mes en gasolina?» (0.605132ms)
  ✔ es: «Cuál es mi gasto promedio al mes en gasolina» (0.512595ms)
  ✔ es: «cual es mi gasto promedio al mes en gasolina» (0.406287ms)
  ✔ en: «How much do I spend on groceries per week?» (0.559687ms)
  ✔ en: «How much do I spend on groceries per week» (0.396555ms)
  ✔ en: «how much do i spend on groceries per week» (0.671366ms)
  ✔ en: «What's my average monthly spend on gas?» (0.658913ms)
  ✔ en: «What's my average monthly spend on gas» (0.45114ms)
  ✔ en: «what's my average monthly spend on gas» (0.29933ms)
  ✔ el resultado declara la ventana, el total y la unidad (0.566639ms)
  ✔ mes y año declaran cuántos días valen (0.706327ms)
  ✔ día: «al día» / «per day» (0.789987ms)
  ✔ periodo de la frase: «en noviembre» / «in November» manda sobre la ventana por omisión (0.792652ms)
  ✔ «este mes» corta la ventana en hoy (0.4861ms)
  ✔ «en diciembre» pasa de hoy: la ventana se corta en hoy y se declara (0.403164ms)
  ✔ ingreso y ahorro también tienen ritmo (0.861549ms)
  ✔ sin categoría: entra toda la clase, y se declara (1.982881ms)
  ✔ la categoría con líneas en el libro pero ninguna en la ventana cubierta cuenta como cero (0.536041ms)
✔ D1 · el ritmo: especímenes del encargo (37.385126ms)
▶ D2 · la parte de un total: especímenes del encargo
  ✔ es: «¿Qué porcentaje de mi ingreso se va en la renta?» (1.787165ms)
  ✔ es: «Qué porcentaje de mi ingreso se va en la renta» (0.672786ms)
  ✔ es: «que porcentaje de mi ingreso se va en la renta» (0.437368ms)
  ✔ es: «¿Qué parte de lo que gasté fue en comida?» (0.90368ms)
  ✔ es: «Qué parte de lo que gasté fue en comida» (0.582952ms)
  ✔ es: «que parte de lo que gaste fue en comida» (0.452871ms)
  ✔ en: «What share of my income goes to rent?» (1.732651ms)
  ✔ en: «What share of my income goes to rent» (0.411699ms)
  ✔ en: «what share of my income goes to rent» (0.312252ms)
  ✔ en: «What percentage of my spending is food?» (0.559782ms)
  ✔ en: «What percentage of my spending is food» (0.350475ms)
  ✔ en: «what percentage of my spending is food» (0.385684ms)
  ✔ el resultado declara las dos cifras, la ventana y el porcentaje con un decimal (0.57964ms)
  ✔ periodo de la frase: «en noviembre» (0.541101ms)
  ✔ ahorro como parte del ingreso (0.303611ms)
  ✔ el total de ingreso cuenta solo líneas de tipo ingreso, y lo declara como hueco (4.965656ms)
✔ D2 · la parte de un total: especímenes del encargo (15.445612ms)
▶ D3 · la diferencia entre dos periodos: especímenes del encargo
  ✔ es: «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.057581ms)
  ✔ es: «Cuánto más gasté en gasolina este mes que el mes pasado» (0.457789ms)
  ✔ es: «cuanto mas gaste en gasolina este mes que el mes pasado» (2.436646ms)
  ✔ es: «¿Cuánto menos entró en noviembre que en octubre?» (0.453365ms)
  ✔ es: «Cuánto menos entró en noviembre que en octubre» (0.411331ms)
  ✔ es: «cuanto menos entro en noviembre que en octubre» (0.288984ms)
  ✔ en: «How much more did I spend on gas this month than last month?» (0.503038ms)
  ✔ en: «How much more did I spend on gas this month than last month» (0.397385ms)
  ✔ en: «how much more did i spend on gas this month than last month» (0.33614ms)
  ✔ en: «How much less came in in November than in October?» (0.239938ms)
  ✔ en: «How much less came in in November than in October» (0.157725ms)
  ✔ en: «how much less came in in november than in october» (0.143507ms)
  ✔ las dos cifras se declaran con sus dos periodos (0.4467ms)
  ✔ «menos» con resultado: entraron 200 menos (0.365901ms)
  ✔ la pregunta dice «más» y el libro dice menos: se responde al revés y se dice (0.494441ms)
  ✔ un periodo cubierto sin líneas de la categoría cuenta como cero (0.797015ms)
  ✔ meses nombrados sin «en» tras «que» / «than» (0.458959ms)
✔ D3 · la diferencia entre dos periodos: especímenes del encargo (10.61474ms)
▶ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (2.171541ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, cuánto tendría» (0.424909ms)
  ✔ «If I had saved $50 a month since January, how much would I have?» (0.527244ms)
  ✔ «If I had saved $50 a month since January, how much would I have» (0.320094ms)
  ✔ «Si no hubiera gastado en café en noviembre, ¿cuánto tendría?» (0.520785ms)
  ✔ «Si no hubiera gastado en café en noviembre, cuánto tendría» (0.330599ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.609444ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have» (0.384826ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.693898ms)
  ✔ «Si dejo de gastar en café, cuánto ahorraría en tres meses» (0.686784ms)
  ✔ «If I stop spending on coffee, how much would I save in three months?» (0.399089ms)
  ✔ «If I stop spending on coffee, how much would I save in three months» (0.25044ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, ¿cuánto tendría?» (0.165459ms)
  ✔ «Si hubiera gastado 10 dólares menos por semana en café, cuánto tendría» (0.09288ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month?» (0.062106ms)
  ✔ «If I had spent $10 less per week on coffee, how much more would I have than last month» (0.047323ms)
✔ frontera · «si hubiera» sale de derivadas por la puerta de no reconocido (9.156047ms)
▶ frontera · las frases de derivadas sí entran en derivadas
  ✔ «¿Cuánto gasto en café por semana?» (9.884087ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (4.14572ms)
  ✔ «How much do I spend on groceries per week?» (0.866447ms)
  ✔ «What's my average monthly spend on gas?» (0.64787ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (2.182458ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (1.509241ms)
  ✔ «What share of my income goes to rent?» (0.599559ms)
  ✔ «What percentage of my spending is food?» (0.751196ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (1.642843ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.716045ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.41256ms)
✔ frontera · las frases de derivadas sí entran en derivadas (23.882457ms)
▶ frontera · una frase de ritmo sin «si» no entra en los contrafactuales
  ✔ «¿Cuánto gasto en café por semana?» (37.901344ms)
  ✔ «Cuánto gasto en café por semana» (0.664608ms)
  ✔ «¿Cuál es mi gasto promedio al mes en gasolina?» (0.300153ms)
  ✔ «Cuál es mi gasto promedio al mes en gasolina» (0.214954ms)
  ✔ «How much do I spend on groceries per week?» (0.265404ms)
  ✔ «How much do I spend on groceries per week» (0.555492ms)
  ✔ «What's my average monthly spend on gas?» (0.392633ms)
  ✔ «What's my average monthly spend on gas» (0.398987ms)
  ✔ «¿Qué porcentaje de mi ingreso se va en la renta?» (1.206019ms)
  ✔ «Qué porcentaje de mi ingreso se va en la renta» (0.540869ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.382372ms)
  ✔ «Qué parte de lo que gasté fue en comida» (0.428242ms)
  ✔ «What share of my income goes to rent?» (0.330213ms)
  ✔ «What share of my income goes to rent» (0.284089ms)
  ✔ «What percentage of my spending is food?» (0.507389ms)
  ✔ «What percentage of my spending is food» (0.316563ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.389367ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.418025ms)
  ✔ «¿Cuánto menos entró en noviembre que en octubre?» (0.437512ms)
  ✔ «Cuánto menos entró en noviembre que en octubre» (0.286511ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.339412ms)
  ✔ «How much more did I spend on gas this month than last month» (0.383998ms)
✔ frontera · una frase de ritmo sin «si» no entra en los contrafactuales (48.175605ms)
ℹ tests 161
ℹ suites 15
ℹ pass 161
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 514.868338
```
