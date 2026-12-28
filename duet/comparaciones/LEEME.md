# Comparaciones del libro de Faro · primera tajada (duet/comparaciones)

Módulo autocontenido que compara dos lados del libro de movimientos con las dos cifras siempre declaradas: dos frentes en un periodo (C1), dos ciudadanos (C2) y dos cuentas (C3). Calcula solo desde las líneas asentadas y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj**. Lo que falta se nombra, lado por lado. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `comparaciones.ts` | La boca del módulo: `responderComparacion(libro, pregunta, { hoy, tasas })`. Valida la entrada, saca los supuestos (contrafactuales) y los dos periodos de un frente (derivadas) por la puerta de no reconocido, lee los dos lados y reparte entre C1, C2 y C3. |
| `frentes.ts` | Forma C1. |
| `ciudadanos.ts` | Forma C2. Exporta `REGLAS_C2` (qué tipos de línea y qué signo mide cada pregunta). |
| `cuentas.ts` | Forma C3. |
| `comun.ts` | Contexto, formato, orden de los faltantes, periodo de la frase, ventanas (C1 y C2/C3), cerca del historial, moneda común, declaraciones, y `comparar` (mayor, respuesta, diferencia, resumen). |
| `texto.ts` | Lectura de la frase: normalización, idioma, supuestos, sentido («más» / «menos»), los dos lados, la forma y la medida, la clase de C1, la moneda pedida. |
| `libro.ts` | Copia de lectura del libro, tasa exacta, suma, suma con signo, redondeo, casar marcas, cuentas del libro, signo sobre el saldo. |
| `periodo.ts`, `fechas.ts` | Periodos de la frase y aritmética de fechas (copias; ver «Lo copiado»). |
| `tipos.ts` | Tipos de entrada y de salida. |
| `libro-prueba.ts` | Libro sintético de las pruebas y ocho variantes (córdobas, pesos, Banpro en córdobas, libro corto, Carlos con un ingreso, Visa con un gasto, Chase con remesa sin dirección, dos Carlos). |
| `comparaciones.test.ts` | 60 pruebas: los 12 especímenes (4 por forma, 2 por idioma; 9 del encargo y 3 míos), cada uno con signos, sin signos y dictado; el empate en cada forma y en los dos idiomas; variantes; la ventana y las dos cifras en cada resultado. |
| `cercas.test.ts` | 56 pruebas: lado sin registro, los dos sin registro, frente ausente y su orden, ventana no cubierta, periodo sin resolver, dos monedas sin tasa, tasa invertida o encadenada, «pesos», líneas sin signo, nombres que casan con varios, «hoy», entrada intacta, autocontenido, puerta de no reconocido. |
| `frontera.test.ts` | 76 pruebas: 14 de un frente en dos periodos que salen a las derivadas, 12 de supuestos que salen a los contrafactuales, 13 de comparaciones que sí entran, y 37 que miran lo que hacen los módulos hermanos con esas frases (se saltan si `duet/derivadas/` o `duet/contrafactual/` no están; ver «La frontera»). |
| `LEEME.md` | Este archivo. |

Uso:

```ts
import { responderComparacion } from './duet/comparaciones/comparaciones.ts';
const r = responderComparacion(libro, '¿Gasté más en comida o en transporte?', { hoy: '2026-12-19' });
// r.estado === 'comparado'    → r.forma: 'frentes' | 'ciudadanos' | 'cuentas'; r.medida
//                               r.a, r.b: { nombre, marcas, cifra: { monto, moneda }, lineas, registro, cuenta? }
//                               r.ventana: { desde, hasta, dias, origen, texto }
//                               r.sentido ('mas' | 'menos'), r.mayor y r.respuesta ('a' | 'b' | 'empate'), r.diferencia
//                               y siempre r.supuesto, r.pasos, r.declaraciones, r.resumen
// r.estado === 'falta_dato'   → r.faltantes: [{ dato, lado: 'a' | 'b' | null, detalle }] en el orden de las cercas
// r.estado === 'no_reconocida'→ r.razon: 'supuesto' | 'derivadas' | 'sin_forma', r.modulo, r.motivo
```

`registro` de cada lado: `libro` (la cifra sale de líneas en la ventana), `cero_en_ventana` (el lado trae líneas en el libro pero ninguna en la ventana; cero declarado), `sin_registro` (C2/C3: el lado no está en el libro y compara contra cero; declarado).

## Los especímenes, en el libro de prueba (hoy = 2026-12-19)

C1 usa la ventana por omisión, 2026-09-01 al 2026-11-30 (91 días). C2 y C3 usan todo el libro hasta hoy, 2026-08-01 al 2026-12-19.

| Frase | Resultado |
|---|---|
| ¿Gasté más en comida o en transporte? | comida **300.00 USD** contra transporte **220.00 USD**: comida, por 80.00 |
| ¿Entró más por el sueldo o por las ventas? | sueldo **4,500.00 USD** contra ventas **1,200.00 USD**: sueldo, por 3,300.00 |
| Did I spend more on food or on gas? | food **300.00 USD** against gas **140.00 USD**: food, by 160.00 |
| Did more come in from my salary or from sales? *(mío)* | salary **4,500.00** against sales **1,200.00**: salary |
| ¿Quién me debe más, Carlos o Luis? | carlos **500.00 USD** contra luis **150.00 USD**: carlos, por 350.00 |
| ¿A quién le presté más, a Ana o a Pedro? | ana **250.00 USD** contra pedro **400.00 USD**: pedro, por 150.00 |
| Who owes me more, Carlos or Luis? | carlos **500.00** against luis **150.00**: carlos |
| Who did I lend more to, Ana or Pedro? *(mío)* | pedro, **400.00** against **250.00** |
| ¿Tengo más en Chase o en Banpro? | chase **1,900.00 USD** contra banpro **750.00 USD**: chase, por 1,150.00 |
| ¿Cuál tarjeta debo más, la Visa o la Mastercard? | visa **700.00 USD** contra mastercard **400.00 USD**: visa, por 300.00 |
| Do I have more in Chase or in Banpro? | chase **1,900.00** against banpro **750.00**: chase |
| Which card do I owe more on, the Visa or the Mastercard? *(mío)* | visa **700.00** against mastercard **400.00**: visa |

Empates del libro de prueba: cine y libros (100.00 y 100.00), Marta y Jorge en lo que les debo (400.00 y 400.00), Banpro y Lafise (750.00 y 750.00).

## Decisiones y supuestos

Lo que sigue lo decidí yo; donde no hay ley de la casa lo marco como hueco abajo, no como ley.

1. **Base de la rama: `main`** (c9f830e), como los contrafactuales y las derivadas. El PR trae solo `duet/comparaciones/`. Ningún archivo fuera, nada de `src/`, nada de `duet/contrafactual/` ni de `duet/derivadas/`, sin dependencias ni configuración nuevas.
2. **Reparto:** primero los supuestos (puerta de no reconocido, a los contrafactuales); sin «más / menos / more / less / mayor / menor…», `sin_forma`; luego se leen los dos lados; un lado que solo era un periodo sale a las derivadas; un lado vacío es `falta_dato: lado`; después la forma.
3. **Los dos lados:** la disyunción («o», «u», «or», «vs») después de la palabra comparativa; si no hay, «que / than»; si no hay después, una disyunción en cualquier parte («Carlos o Luis, ¿quién me debe más?»); también «entre X y Y / between X and Y». El lado izquierdo empieza tras la última coma o tras la comparativa; el derecho acaba en la primera coma. A cada lado se le quitan el periodo, la moneda pedida, artículos, preposiciones, posesivos, verbos de clase y palabras genéricas («cuenta», «tarjeta», «banco», «card», «account»…). Lo que queda son sus marcas.
4. **La forma:** C2 si pregunta por personas («quién», «who») o trae un verbo de préstamo o deuda hacia una persona («me debe», «le debo», «le presté», «me prestó», «owes me», «lent me»); «debo a / owe to» sin «quién» va a C2 solo si el lado empieza con «a» / «to». C3 si nombra cuentas o tarjetas sin persona, o pregunta por lo que se tiene («tengo», «have») o por lo que se debe («debo», «owe») sin persona. Si no, C1.
5. **C1, la clase:** gasto si la frase nombra gasto; si no, ahorro; si no, ingreso; sin ninguna, gasto (declarado), como en las derivadas. Gasto = líneas `gasto`; ahorro = líneas `ahorro`; **ingreso = líneas `ingreso`, `venta` y `remesa_recibida`**, y un frente que nombra «ventas / sales» o «remesas / remittances» casa también por el tipo de la línea. Cada frente casa con las líneas cuya cuenta/destino o nota contienen todas sus marcas.
6. **C1, la ventana:** la del periodo de la frase o los tres meses completos antes del mes de hoy; la misma para los dos frentes; si el periodo pasa de hoy, se corta en hoy y se declara. Cobertura: el libro debe empezar en el primer día de la ventana o antes.
7. **C1, el frente ausente:** un frente sin ninguna línea de su clase en todo el libro → `falta_dato` con el nombre de la clase (`gasto`, `ingreso`, `ahorro`) y su lado, antes del historial (la ley de la categoría ausente). **No** compara contra cero: esa regla de tu encargo es de C2 y C3. Un frente con líneas en el libro pero ninguna en la ventana cubierta sí compara contra cero, declarado.
8. **C2, qué mide cada pregunta (doctrina de signos de los módulos hermanos):**
   - «me debe / owes me» (`por_cobrar`): líneas `préstamo` de la persona hasta el corte. No resta nada: el libro no trae un tipo para lo que la persona te devuelve (hueco 1).
   - «le presté / lent» (`prestado`): suma bruta de líneas `préstamo` en la ventana.
   - «le debo / I owe» (`por_pagar`): líneas `deuda` menos líneas `abono`, hasta el corte, como la forma 8.
   - «me prestó / lent me» (`recibido`): suma bruta de líneas `deuda` en la ventana.
   - Sin ninguno de esos verbos («¿Quién gastó más, Carlos o Luis?»): `falta_dato: medida`.
9. **C2, la persona:** casa con las líneas cuya cuenta/destino o nota contienen su nombre (palabra entera). Si las líneas que casan están en varias cuentas que contienen el nombre («Carlos» y «Carlos Ruiz»): `falta_dato: ciudadano`. En un saldo (`por_cobrar`, `por_pagar`), otra línea de otro tipo en la cuenta de la persona hace preguntar (`falta_dato: deuda`), como la forma 8 con la tarjeta; en un flujo bruto no.
10. **C3, la cuenta:** casa con la cuenta del libro cuyo nombre la contiene, sin mayúsculas, sin tildes y sin palabras genéricas (copia de los contrafactuales). Varias cuentas → `falta_dato: cuenta`. Saldo = suma con signo (ingreso, venta, remesa recibida y ahorro suman; gasto, abono y remesa enviada restan; remesa sin dirección, deuda y préstamo no tienen signo → `falta_dato: saldo`); saldo de apertura cero, declarado. Tarjeta («tarjeta», «card», «debo», «owe», «deuda»): `deuda` − `abono`; otra línea en su cuenta → `falta_dato: deuda`, como la forma 8.
11. **C2 y C3, la ventana:** sin periodo, todo el libro hasta hoy (origen `todo_el_libro`). Con periodo: en un saldo o deuda, el corte va del inicio del libro al fin del periodo; en un flujo (`prestado`, `recibido`), la ventana es el periodo y debe estar cubierta.
12. **Sin registro:** en C2 un lado sin líneas de su medida y sin otras líneas en su cuenta; en C3 un nombre que no casa con ninguna cuenta. Se declara y compara contra cero; los dos sin registro → `falta_dato: registro` con los dos nombres.
13. **Moneda:** la que pide la frase («en córdobas»); si no, la única de las líneas de los dos lados; si hay varias, la que más líneas trae (empate: orden alfabético), declarado. Cualquier otra moneda necesita su tasa exacta dada; si falta, se nombra el par por lado (`NIO→USD`). Las tasas nunca se invierten ni se encadenan. «Pesos» queda `PESOS` y nunca se convierte por sí solo.
14. **Empate:** las dos cifras iguales a dos decimales → `mayor` y `respuesta` = `empate`, `diferencia` = 0, las dos cifras en el resumen y una declaración: «El empate es una respuesta, no una falta».
15. **«Menos»:** `respuesta` es el lado menor; `mayor` sigue diciendo cuál es mayor.
16. **Orden de los faltantes:** lado; medida; clase ausente o los dos sin registro; ciudadano o cuenta que casa con varios; deuda o saldo sin signo; periodo; historial; tasa. Dentro de cada dato, el lado a antes que el b.
17. **Futuro:** líneas con fecha posterior a hoy quedan fuera de toda cifra y se declaran.

## La frontera

- **Derivadas → no reconocido:** una frase cuyo lado era solo un periodo («¿Gasté más en comida este mes o el mes pasado?», «¿Gasté más en comida en noviembre que en octubre?», «¿Gasté más este mes o el pasado?», los dos especímenes D3 con «cuánto más / how much more») sale con `razon: 'derivadas'`, `modulo: 'derivadas'`. 14 pruebas.
- **Contrafactuales → no reconocido:** cualquier frase con las marcas de los contrafactuales sale con `razon: 'supuesto'`, `modulo: 'contrafactual'`. 12 pruebas.
- **Las comparaciones sí entran aquí:** 13 pruebas.
- **Lo que hacen los módulos hermanos con estas frases:** el código de las derivadas y de los contrafactuales no está en `main`. `frontera.test.ts` lo importa de forma dinámica desde `../derivadas/derivadas.ts` y `../contrafactual/contrafactual.ts` solo si existen; si no, sus 37 pruebas se saltan con el motivo escrito. Es el único archivo que toca esas carpetas, solo en pruebas, y no las modifica. La prueba de autocontenido de `cercas.test.ts` lo excluye a propósito.
- **Cómo la corrí entera:** en una copia de trabajo aparte, fuera del repo, con `duet/comparaciones/` de esta rama, `duet/derivadas/` de `duet/derivadas-v1` (66f5493) y `duet/contrafactual/` de `duet/contrafactual-v3` (821ed9b) lado a lado. Ahí: **192 pruebas, 187 pasan, 0 fallan, 5 «todo»**. En esa misma copia las derivadas siguen 177 de 177 y los contrafactuales 133 de 133. Nada de eso se subió.
- **Dos hallazgos de frontera, para la casa (no los toqué, son de otros módulos):**
  1. **Hueco entre módulos.** Las derivadas reconocen la D3 solo con «cuánto más / cuánto menos / how much more / how much less». Las 5 frases de un frente en dos periodos sin esa marca («¿Gasté más en comida este mes o el mes pasado?», «Did I spend more on food this month or last month?», «¿Gasté más en comida en noviembre que en octubre?», «Did I spend more on food in November than in October?», «¿Gasté más este mes o el pasado?») salen de aquí hacia las derivadas, y allí salen `sin_forma`: ningún módulo las responde. Quedan como 5 pruebas «todo» en `frontera.test.ts`: corren, se ven y no cuentan como falla.
  2. **Solape.** «¿Cuánto más gasté en comida que en transporte?» y «How much more did I spend on food than on gas?» (dos frentes, sin periodo) entran aquí como C1 y dan la diferencia; las derivadas, por su marca «cuánto más», también las toman y piden un periodo (`falta_dato`, forma `diferencia`). Decidí que dos frentes son comparación; la casa decide quién se queda la frase.

## Lo copiado (el módulo no importa nada de `duet/derivadas/` ni de `duet/contrafactual/`)

- `fechas.ts`: copia entera de `duet/derivadas/fechas.ts` (66f5493), que copia la de los contrafactuales; solo cambia el comentario de cabecera.
- `periodo.ts`: copia entera de `duet/derivadas/periodo.ts` (66f5493); solo cambia el comentario de cabecera.
- `texto.ts`: `normalizar`, `codigoMoneda`, `contienePalabra`, las marcas de supuesto (`esSupuesto`), `RE_GASTO`, `RE_AHORRO`, `RE_INGRESO`, `leerClase`, `leerMonedaFrase` y `RE_DIFERENCIA` sin cambios, de las derivadas. El resto es nuevo.
- `libro.ts`: `leerLibro`, `buscarTasa`, `sumar`, `redondear`, `casaMarcas`, `monedaObjetivo` sin cambios, de las derivadas; `SIGNO_EN_CUENTA`, `clave`, `cuentasDelLibro`, `cuentasQueCasan`, `deCuenta` sin cambios, de `duet/contrafactual/libro.ts` (821ed9b). `sumarConSigno` y `casaCuentaPorPalabras` son nuevas.
- `tipos.ts`: `Linea`, `Tasa` y `Opciones` iguales; lo demás es nuevo.
- `comun.ts`: `fmt`, `armarVentana`, `primeraFecha` y la cerca del historial siguen a los de las derivadas; lo demás es nuevo.

Cuando la casa integre los tres módulos, estas copias quedarán triplicadas; juntarlas es trabajo de la casa, no de esta tajada.

## Huecos

1. **Lo que una persona te devuelve.** El libro no trae un tipo para eso. «Me debe» cuenta solo los préstamos; si la cuenta de la persona trae otra línea (un ingreso, por ejemplo), se pregunta. ¿Cuál es tu ley: un tipo nuevo, o un ingreso en la cuenta de la persona resta?
2. **C1 con un frente sin ninguna línea.** Apliqué la ley de la categoría ausente (falta el gasto de ese frente), no la regla de C2/C3 (sin registro, contra cero). Si querías la misma regla en las tres formas, es un cambio chico.
3. **Ingreso en C1.** Cuento `ingreso`, `venta` y `remesa_recibida`, porque «¿Entró más por el sueldo o por las ventas?» no tendría ventas si solo contara `ingreso`. Las derivadas (D2) y la forma 4 cuentan solo `ingreso`. No hay ley para esta forma.
4. **Ventana de C2 y C3 sin periodo.** Usé todo el libro hasta hoy, también para «¿A quién le presté más?», que es un flujo. Tu encargo da la ventana por omisión solo para C1.
5. **Saldo de C2 y C3 con periodo.** «¿Quién me debía más en octubre?» corta al 31 de octubre desde el inicio del libro. No hay ley.
6. **Tarjeta con gastos.** Como en la forma 8, un gasto asentado en la cuenta de la tarjeta hace preguntar. En la app real casi toda tarjeta tendrá gastos, así que C3 de tarjetas va a preguntar seguido hasta que la casa diga si un gasto con tarjeta sube la deuda (es el hueco 8 de los contrafactuales).
7. **Deuda negativa.** Si los abonos pasan las deudas, la cifra queda negativa tal cual y se declara; no puse piso en cero (el piso de la forma 8 es de la deuda hipotética).
8. **Moneda mayoritaria.** Con varias monedas y sin moneda pedida, comparo en la de más líneas de los dos lados. No hay ley; las derivadas hacen lo mismo.
9. **Nombres sin tildes en el resumen:** «raul», no «Raúl», porque los lados salen de la frase normalizada (como el hueco 13 de las derivadas).
10. **Marcas literales.** Un frente casa por las palabras de la nota y la cuenta, sin traducción ni sinónimos: «food» casa solo si la nota dice «food». Propiedad declarada por la casa en las derivadas; aquí igual.
11. **Lectura de los lados.** Funciona con las formas del encargo y las variantes de las pruebas. Frases con dos comparativas, con la disyunción dentro de un nombre («Banco Uno o Dos»), o con «o» al final («¿comida o?») pueden leerse mal o salir `sin_forma`. No hay banco de la casa para medirlo.
12. **«Quién» sin verbo de deuda** («¿Quién gastó más, Carlos o Luis?») sale `falta_dato: medida`; no compara gastos por persona.
13. **La frontera con las derivadas:** el hueco y el solape de «La frontera» de arriba.

## Lo que no verifiqué

- No corrí nada contra el libro real de la app ni contra `src/` (rama `source`): solo el libro sintético.
- No corrí sondas ni bancos sellados de la casa. Antes de escribir las pruebas corrí sondas mías a mano sobre los especímenes y sobre la copia conjunta; por eso las expectativas de las pruebas ya conocían esas salidas.
- **Pronóstico registrado antes de la primera corrida de las pruebas:** 192 pruebas; en la rama 155 pasan y 37 se saltan; en la copia conjunta 187 pasan y 5 «todo». **Primera corrida en la rama: 153 pasan, 2 fallan, 37 saltadas.** Las 2 fallas eran errores míos en las pruebas, no en el código: (1) escribí que Banpro en córdobas daba 486.00 USD, pero el libro da 36,000 − 9,000 = 27,000 NIO × 0.027 = 729.00 USD; corregí la expectativa y el comentario del libro de prueba; (2) la prueba de autocontenido leía su propia expresión regular como si fuera un import; la ajusté para leer solo líneas `import`, y le agregué que debe leer más de 20 imports en total para que no pase en vacío. Después cambié una línea de código (`declararMoneda` usa `codigoMoneda` para encontrar la tasa usada, como `buscarTasa`) y volví a correr todo: mismos números.
- Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022 --types node` sobre los 14 archivos `.ts`, salida 0 (TypeScript 6.0.2, `@types/node` 22, instalados fuera del repo).

## Cómo correr las pruebas

```
npx tsx --test --test-reporter=spec "duet/comparaciones/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/comparaciones/*.test.ts` (mismos números). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/derivadas/` ni `duet/contrafactual/`)

192 pruebas: 155 pasan, 0 fallan, 37 saltadas (la mitad de la frontera que necesita los módulos hermanos).

```
▶ cerca · un lado sin registro: se declara y compara contra cero
  ✔ «¿Quién me debe más, Carlos o Raúl?» (7.624371ms)
  ✔ «Quién me debe más, Carlos o Raúl» (3.108949ms)
  ✔ «Who owes me more, Carlos or Raul?» (0.592017ms)
  ✔ «Who owes me more, Carlos or Raul» (0.534148ms)
  ✔ «¿Tengo más en Chase o en BAC?» (1.572788ms)
  ✔ «Tengo más en Chase o en BAC» (0.727507ms)
  ✔ «Do I have more in Chase or in BAC?» (0.417ms)
  ✔ «Do I have more in Chase or in BAC» (0.618043ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Amex?» (0.934106ms)
  ✔ «Cuál tarjeta debo más, la Visa o la Amex» (0.710606ms)
  ✔ «Which card do I owe more on, the Visa or the Amex?» (0.489427ms)
  ✔ «Which card do I owe more on, the Visa or the Amex» (0.864518ms)
  ✔ el lado sin registro también puede ser el que responde («menos») (0.414736ms)
✔ cerca · un lado sin registro: se declara y compara contra cero (19.684808ms)
▶ cerca · los dos lados sin registro: falta el dato y se nombran los dos
  ✔ «¿Quién me debe más, Raúl o Sofía?» (1.556693ms)
  ✔ «Quién me debe más, Raúl o Sofía» (0.534629ms)
  ✔ «Who owes me more, Raul or Sofia?» (1.905062ms)
  ✔ «Who owes me more, Raul or Sofia» (0.368006ms)
  ✔ «¿Tengo más en BAC o en Ficohsa?» (0.437251ms)
  ✔ «Tengo más en BAC o en Ficohsa» (0.288731ms)
  ✔ «Do I have more in BAC or in Ficohsa?» (0.276862ms)
  ✔ «Do I have more in BAC or in Ficohsa» (0.220105ms)
✔ cerca · los dos lados sin registro: falta el dato y se nombran los dos (5.893022ms)
▶ cerca · C1, el frente sin ninguna línea: falta su gasto (ley de la categoría ausente), lado por lado
  ✔ «¿Gasté más en comida o en sushi?» (es y en) (1.697599ms)
  ✔ los dos frentes ausentes se nombran los dos, en orden (0.52652ms)
  ✔ el frente ausente va antes que el historial (libro corto) (0.269361ms)
  ✔ el ingreso ausente se nombra como ingreso (0.772551ms)
  ✔ un frente con líneas en el libro pero ninguna en la ventana compara contra cero, declarado (0.693958ms)
✔ cerca · C1, el frente sin ninguna línea: falta su gasto (ley de la categoría ausente), lado por lado (4.184237ms)
▶ cerca · ventana: nunca se inventa
  ✔ ventana no cubierta → falta el historial (es y en) (0.655555ms)
  ✔ «este año» no lo cubre un libro que empieza en agosto (0.561168ms)
  ✔ un periodo que no se fija en fechas → falta el periodo (es y en) (0.633359ms)
  ✔ dos frentes con dos periodos → falta el periodo (una sola ventana para los dos lados) (0.531867ms)
  ✔ un flujo de C2 con periodo no cubierto → falta el historial (0.523422ms)
✔ cerca · ventana: nunca se inventa (3.07336ms)
▶ cerca · dos monedas sin tasa: falta la tasa, lado por lado
  ✔ C1 (es y en): transporte trae córdobas (0.948905ms)
  ✔ C2: Luis prestado en córdobas (0.623719ms)
  ✔ C3: Banpro llevado en córdobas (0.498702ms)
  ✔ con la tasa dada se compara, y la tasa se declara (3.254169ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.616213ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.382049ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.417877ms)
  ✔ la frase pide otra moneda: «en córdobas» sin tasa → falta la tasa en los dos lados (0.548113ms)
✔ cerca · dos monedas sin tasa: falta la tasa, lado por lado (7.566853ms)
▶ cerca · líneas que el libro no dice si suben o bajan: se pregunta, no se supone
  ✔ C2: Carlos con un ingreso en su cuenta → falta la deuda de Carlos (0.562682ms)
  ✔ C2: lo prestado (bruto) no pregunta por esas líneas (0.361944ms)
  ✔ C3: la Visa con un gasto en su cuenta → falta la deuda (como la forma 8) (0.437611ms)
  ✔ C3: una remesa sin dirección en Chase → falta el saldo (0.332904ms)
✔ cerca · líneas que el libro no dice si suben o bajan: se pregunta, no se supone (1.837695ms)
▶ cerca · nunca elige en silencio
  ✔ C2: «Carlos» casa con dos personas → falta el ciudadano (0.514668ms)
  ✔ C3: «Banpro» casa con dos cuentas → falta la cuenta (1.495304ms)
  ✔ C2 sin qué medir: «¿Quién gastó más, Carlos o Luis?» → falta la medida (0.294211ms)
✔ cerca · nunca elige en silencio (2.400161ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.215411ms)
  ✔ otro «hoy», otra ventana (0.630364ms)
  ✔ líneas después de hoy quedan fuera, y se declara (0.365287ms)
  ✔ ninguna fuente del módulo lee el reloj (0.811132ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (2.138248ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (1.946685ms)
  ✔ los únicos estados de salida son comparar, nombrar lo que falta o no reconocer (0.677747ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de fuera de su carpeta (0.748406ms)
  ✔ las dos cifras van siempre, también en el cero declarado y en el empate (1.074088ms)
✔ cerca · el módulo no toca la entrada ni enruta (4.568141ms)
▶ puerta de no reconocido
  ✔ sin «más» ni «menos» no es comparación (0.128972ms)
  ✔ con «más» pero sin dos lados tampoco (0.612241ms)
✔ puerta de no reconocido (0.82242ms)
▶ C1 · dos frentes en un periodo: especímenes del encargo
  ✔ «¿Gasté más en comida o en transporte?» (9.501296ms)
  ✔ «Gasté más en comida o en transporte» (2.229631ms)
  ✔ «gaste mas en comida o en transporte» (2.024008ms)
  ✔ «¿Entró más por el sueldo o por las ventas?» (0.892982ms)
  ✔ «Entró más por el sueldo o por las ventas» (0.6643ms)
  ✔ «entro mas por el sueldo o por las ventas» (0.367756ms)
  ✔ «Did I spend more on food or on gas?» (0.628976ms)
  ✔ «Did I spend more on food or on gas» (0.454039ms)
  ✔ «did i spend more on food or on gas» (0.768183ms)
  ✔ «Did more come in from my salary or from sales?» (0.927936ms)
  ✔ «Did more come in from my salary or from sales» (0.351796ms)
  ✔ «did more come in from my salary or from sales» (0.323898ms)
✔ C1 · dos frentes en un periodo: especímenes del encargo (20.237785ms)
▶ C2 · dos ciudadanos: especímenes del encargo
  ✔ «¿Quién me debe más, Carlos o Luis?» (1.451188ms)
  ✔ «Quién me debe más, Carlos o Luis» (0.613694ms)
  ✔ «quien me debe mas carlos o luis» (0.644764ms)
  ✔ «¿A quién le presté más, a Ana o a Pedro?» (0.469965ms)
  ✔ «A quién le presté más, a Ana o a Pedro» (0.440733ms)
  ✔ «a quien le preste mas a ana o a pedro» (0.758801ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.571887ms)
  ✔ «Who owes me more, Carlos or Luis» (0.565912ms)
  ✔ «who owes me more carlos or luis» (0.493021ms)
  ✔ «Who did I lend more to, Ana or Pedro?» (1.728967ms)
  ✔ «Who did I lend more to, Ana or Pedro» (1.393403ms)
  ✔ «who did i lend more to ana or pedro» (0.298555ms)
✔ C2 · dos ciudadanos: especímenes del encargo (9.752056ms)
▶ C3 · dos cuentas: especímenes del encargo
  ✔ «¿Tengo más en Chase o en Banpro?» (1.111405ms)
  ✔ «Tengo más en Chase o en Banpro» (0.581537ms)
  ✔ «tengo mas en chase o en banpro» (0.427923ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.497248ms)
  ✔ «Cuál tarjeta debo más, la Visa o la Mastercard» (0.562371ms)
  ✔ «cual tarjeta debo mas la visa o la mastercard» (0.361667ms)
  ✔ «Do I have more in Chase or in Banpro?» (0.476015ms)
  ✔ «Do I have more in Chase or in Banpro» (0.557703ms)
  ✔ «do i have more in chase or in banpro» (0.505955ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard?» (0.41127ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard» (0.522065ms)
  ✔ «which card do i owe more on the visa or the mastercard» (0.424404ms)
✔ C3 · dos cuentas: especímenes del encargo (6.709748ms)
▶ el empate es una respuesta, con las dos cifras, en cada forma
  ✔ «¿Gasté más en cine o en libros?» (0.886466ms)
  ✔ «Did I spend more on movies or on books?» (0.659697ms)
  ✔ «¿A quién le debo más, a Marta o a Jorge?» (1.477921ms)
  ✔ «Who do I owe more, Marta or Jorge?» (0.407545ms)
  ✔ «¿Tengo más en Banpro o en Lafise?» (0.335582ms)
  ✔ «Do I have more in Banpro or in Lafise?» (0.366865ms)
✔ el empate es una respuesta, con las dos cifras, en cada forma (4.3396ms)
▶ más variantes de cada forma
  ✔ «menos» responde el lado menor: «¿Gasté menos en comida o en transporte?» (0.473368ms)
  ✔ «less» en inglés: «Did I spend less on food or on gas?» (0.375067ms)
  ✔ periodo de la frase en C1: «en noviembre» / «in November» manda sobre la ventana por omisión (0.960404ms)
  ✔ «este mes» corta la ventana en hoy (0.36928ms)
  ✔ ahorro: «¿Ahorré más para el viaje o para la boda?» (0.47029ms)
  ✔ los lados antes de la pregunta: «Carlos o Luis, ¿quién me debe más?» (0.471321ms)
  ✔ «entre X y Y»: «¿Entre comida y transporte, en qué gasté más?» (0.515365ms)
  ✔ «que / than» en vez de «o»: «¿Gasté más en comida que en transporte?» (0.367528ms)
  ✔ C2 «me prestó» / «lent me»: suma bruta de las líneas deuda (2.845443ms)
  ✔ C2 con periodo en un saldo: «¿Quién me debía más en octubre…?» corta al 31 de octubre (0.643922ms)
  ✔ C2 con periodo en un flujo: «¿A quién le presté más en noviembre…?» mide solo noviembre (0.404547ms)
  ✔ C3 «¿Debo más en la Visa o en la Mastercard?» sin la palabra tarjeta (0.371196ms)
✔ más variantes de cada forma (8.665499ms)
▶ la ventana y las dos cifras se declaran en cada resultado
  ✔ «¿Gasté más en comida o en transporte?» (28.755203ms)
  ✔ «Did I spend more on food or on gas?» (0.550001ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (1.103411ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.46468ms)
  ✔ «¿Tengo más en Chase o en Banpro?» (0.4809ms)
  ✔ «Do I have more in Chase or in Banpro?» (0.58532ms)
✔ la ventana y las dos cifras se declaran en cada resultado (32.125458ms)
▶ frontera · un frente en dos periodos sale por la puerta de no reconocido, nombrando a las derivadas
  ✔ «¿Gasté más en comida este mes o el mes pasado?» (7.182564ms)
  ✔ «Gasté más en comida este mes o el mes pasado» (1.693255ms)
  ✔ «Did I spend more on food this month or last month?» (0.412309ms)
  ✔ «Did I spend more on food this month or last month» (0.245823ms)
  ✔ «¿Gasté más en comida en noviembre que en octubre?» (0.382721ms)
  ✔ «Gasté más en comida en noviembre que en octubre» (0.305222ms)
  ✔ «Did I spend more on food in November than in October?» (1.457678ms)
  ✔ «Did I spend more on food in November than in October» (0.386374ms)
  ✔ «¿Gasté más este mes o el pasado?» (0.361951ms)
  ✔ «Gasté más este mes o el pasado» (0.501226ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.240876ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.156426ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.14979ms)
  ✔ «How much more did I spend on gas this month than last month» (0.254762ms)
✔ frontera · un frente en dos periodos sale por la puerta de no reconocido, nombrando a las derivadas (14.90048ms)
▶ frontera · un supuesto sale por la puerta de no reconocido, nombrando a los contrafactuales
  ✔ «Si hubiera gastado menos en comida, ¿tendría más que en transporte?» (0.168559ms)
  ✔ «Si hubiera gastado menos en comida, tendría más que en transporte» (0.046166ms)
  ✔ «If I had spent less on food, would I have more than on gas?» (0.039932ms)
  ✔ «If I had spent less on food, would I have more than on gas» (0.03861ms)
  ✔ «Si no hubiera prestado a Carlos, ¿tendría más en Chase?» (0.036451ms)
  ✔ «Si no hubiera prestado a Carlos, tendría más en Chase» (0.031643ms)
  ✔ «If I hadn't lent Carlos 300 dollars, would I have more in Chase?» (0.033226ms)
  ✔ «If I hadn't lent Carlos 300 dollars, would I have more in Chase» (0.04264ms)
  ✔ «Si dejo de gastar en comida, ¿ahorraría más que en transporte?» (0.041744ms)
  ✔ «Si dejo de gastar en comida, ahorraría más que en transporte» (0.03776ms)
  ✔ «If I stop spending on food, would I save more than on gas?» (0.032853ms)
  ✔ «If I stop spending on food, would I save more than on gas» (0.029463ms)
✔ frontera · un supuesto sale por la puerta de no reconocido, nombrando a los contrafactuales (0.759321ms)
▶ frontera · las frases de comparación sí entran aquí
  ✔ «¿Gasté más en comida o en transporte?» (2.826989ms)
  ✔ «¿Entró más por el sueldo o por las ventas?» (1.123053ms)
  ✔ «Did I spend more on food or on gas?» (0.511408ms)
  ✔ «Did more come in from my salary or from sales?» (0.77082ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (1.363044ms)
  ✔ «¿A quién le presté más, a Ana o a Pedro?» (0.550749ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.475184ms)
  ✔ «Who did I lend more to, Ana or Pedro?» (0.346534ms)
  ✔ «¿Tengo más en Chase o en Banpro?» (1.805474ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.571805ms)
  ✔ «Do I have more in Chase or in Banpro?» (0.594708ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard?» (1.150179ms)
  ✔ «cuánto más X que Y» con dos frentes y sin periodos entra aquí como C1 (ver LEEME, «La frontera») (0.827761ms)
✔ frontera · las frases de comparación sí entran aquí (13.273027ms)
▶ frontera · las comparaciones no entran en las derivadas
  ﹣ «¿Gasté más en comida o en transporte?» (0.129249ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Entró más por el sueldo o por las ventas?» (0.0327ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food or on gas?» (0.079904ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did more come in from my salary or from sales?» (0.033233ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Quién me debe más, Carlos o Luis?» (0.029567ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿A quién le presté más, a Ana o a Pedro?» (0.024677ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who owes me more, Carlos or Luis?» (0.023534ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who did I lend more to, Ana or Pedro?» (0.023204ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Tengo más en Chase o en Banpro?» (0.02358ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.022622ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Do I have more in Chase or in Banpro?» (0.07548ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Which card do I owe more on, the Visa or the Mastercard?» (0.031112ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las comparaciones no entran en las derivadas (0.741335ms)
▶ frontera · las derivadas toman la D3 que este módulo les manda
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.065957ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.023422ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más en comida este mes o el mes pasado?» (0.022113ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food this month or last month?» (0.023586ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más en comida en noviembre que en octubre?» (0.022033ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food in November than in October?» (0.021502ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más este mes o el pasado?» (0.021868ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las derivadas toman la D3 que este módulo les manda (0.286334ms)
▶ frontera · las comparaciones no entran en los contrafactuales
  ﹣ «¿Gasté más en comida o en transporte?» (0.073405ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Entró más por el sueldo o por las ventas?» (0.021932ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food or on gas?» (0.021919ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did more come in from my salary or from sales?» (0.022528ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Quién me debe más, Carlos o Luis?» (0.022162ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿A quién le presté más, a Ana o a Pedro?» (0.02183ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who owes me more, Carlos or Luis?» (0.021746ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who did I lend more to, Ana or Pedro?» (0.020991ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Tengo más en Chase o en Banpro?» (0.021927ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.02222ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Do I have more in Chase or in Banpro?» (0.0222ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Which card do I owe more on, the Visa or the Mastercard?» (0.021267ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las comparaciones no entran en los contrafactuales (0.436227ms)
▶ frontera · los contrafactuales sí reconocen los supuestos que este módulo les manda
  ﹣ «Si hubiera gastado menos en comida, ¿tendría más que en transporte?» (0.048295ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I had spent less on food, would I have more than on gas?» (1.815904ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si no hubiera prestado a Carlos, ¿tendría más en Chase?» (0.0502ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I hadn't lent Carlos 300 dollars, would I have more in Chase?» (0.027984ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si dejo de gastar en comida, ¿ahorraría más que en transporte?» (0.024208ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I stop spending on food, would I save more than on gas?» (0.022633ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · los contrafactuales sí reconocen los supuestos que este módulo les manda (2.098901ms)
ℹ tests 192
ℹ suites 23
ℹ pass 155
ℹ fail 0
ℹ cancelled 0
ℹ skipped 37
ℹ todo 0
ℹ duration_ms 308.421207
```
