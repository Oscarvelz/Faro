# Comparaciones del libro de Faro · tajadas 1 y 2 (duet/comparaciones)

Módulo autocontenido que compara dos lados del libro de movimientos con las dos cifras siempre declaradas: dos frentes en un periodo (C1), dos ciudadanos (C2) y dos cuentas (C3); la tajada 2 añade un frente contra su costumbre (C4). Calcula solo desde las líneas asentadas y devuelve un resultado estructurado; **nunca asienta, nunca borra, nunca modifica la entrada, nunca enruta, nunca lee el reloj**. Lo que falta se nombra, lado por lado. Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Qué construí

| Archivo | Qué hace |
|---|---|
| `comparaciones.ts` | La boca del módulo: `responderComparacion(libro, pregunta, { hoy, tasas })`. Valida la entrada, saca los supuestos (contrafactuales) por la puerta de no reconocido, manda a la C4 si la frase trae la marca de la costumbre *(tajada 2)*, saca los dos periodos de un frente (derivadas), lee los dos lados y reparte entre C1, C2 y C3. |
| `costumbre.ts` | Forma C4, un frente contra su costumbre. *(tajada 2)* |
| `ritmo.ts` | La ley del ritmo de la D1, copiada de las derivadas, para la C4. *(tajada 2)* |
| `frentes.ts` | Forma C1. |
| `ciudadanos.ts` | Forma C2. Exporta `REGLAS_C2` (qué tipos de línea y qué signo mide cada pregunta). |
| `cuentas.ts` | Forma C3. |
| `comun.ts` | Contexto, formato, orden de los faltantes, periodo de la frase, ventanas (C1 y C2/C3), cerca del historial, moneda común, declaraciones, y `comparar` (mayor, respuesta, diferencia, resumen). |
| `texto.ts` | Lectura de la frase: normalización, idioma, supuestos, sentido («más» / «menos»), los dos lados, la forma y la medida, la clase de C1, la moneda pedida. |
| `libro.ts` | Copia de lectura del libro, tasa exacta, suma, suma con signo, redondeo, casar marcas, cuentas del libro, signo sobre el saldo. |
| `periodo.ts`, `fechas.ts` | Periodos de la frase y aritmética de fechas (copias; ver «Lo copiado»). |
| `tipos.ts` | Tipos de entrada y de salida. |
| `libro-prueba.ts` | Libro sintético de las pruebas y ocho variantes (córdobas, pesos, Banpro en córdobas, libro corto, Carlos con un ingreso, Visa con un gasto, Chase con remesa sin dirección, dos Carlos). Sin cambios en la tajada 2. |
| `libro-prueba-c4.ts` | Tres variantes del libro para la C4: luz (empate), córdobas en el periodo medido, córdobas en la ventana base. *(tajada 2)* |
| `comparaciones.test.ts` | 60 pruebas: los 12 especímenes (4 por forma, 2 por idioma; 9 del encargo y 3 míos), cada uno con signos, sin signos y dictado; el empate en cada forma y en los dos idiomas; variantes; la ventana y las dos cifras en cada resultado. |
| `cercas.test.ts` | 56 pruebas: lado sin registro, los dos sin registro, frente ausente y su orden, ventana no cubierta, periodo sin resolver, dos monedas sin tasa, tasa invertida o encadenada, «pesos», líneas sin signo, nombres que casan con varios, «hoy», entrada intacta, autocontenido, puerta de no reconocido. |
| `frontera.test.ts` | 76 pruebas: 14 de un frente en dos periodos que salen a las derivadas, 12 de supuestos que salen a los contrafactuales, 13 de comparaciones que sí entran, y 37 que miran lo que hacen los módulos hermanos con esas frases (se saltan si `duet/derivadas/` o `duet/contrafactual/` no están; ver «La frontera»). |
| `costumbre.test.ts` | 66 pruebas de la C4: los 4 especímenes del encargo con signos, sin signos y dictados; periodos y división; cero medido; empate; historial; periodo; tasa; declaraciones; la frontera con la D3 en los dos sentidos; 8 que miran los módulos hermanos (se saltan si no están). *(tajada 2)* |
| `PRONOSTICO-tajada2.md` | El pronóstico de la tajada 2, guardado en su commit (6cc23dc) antes de correr las pruebas. *(tajada 2)* |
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

## Tajada 2 · la forma C4, un frente contra su costumbre

Encargo de la casa del 19 dic. Las formas C1 a C3 y sus pruebas quedan como estaban: ninguna expectativa de la tajada 1 se movió y `libro-prueba.ts` no se tocó.

**La forma.** «¿Gasté más en comida este mes que de costumbre?», «¿Gasté menos en transporte el mes pasado que lo normal?», «Did I spend more on food this month than usual?», «Was my spending on gas lower than usual last month?».

- **Lado medido:** las líneas del frente dentro del periodo que nombra la frase (este mes, el mes pasado, esta semana, la semana pasada, en noviembre…), cortado en hoy si pasa de hoy, declarado.
- **Lado típico:** el ritmo del mismo frente por la ley de la D1, con ventana base en los **tres meses completos anteriores al mes en que empieza el periodo medido**, llevado a la medida del periodo medido:
  - periodo medido de meses completos (el mes pasado, en noviembre): total base ÷ 3 meses × meses medidos (división por meses);
  - cualquier otro periodo (el mes en curso hasta hoy, una semana, «en diciembre» cortado en hoy): total base ÷ días de la base × días corridos del periodo medido (división por días).
- **Resultado** (`forma: 'costumbre'`): `medido` (cifra, ventana, líneas, registro), `tipico` (cifra, ventana base, total base, líneas, división, meses, días de la base, días medidos), `sentido`, `mayor` ('medido' | 'tipico' | 'empate'), `respuesta` ('si' | 'no' | 'empate'), `diferencia`, con `pasos`, `declaraciones` y `resumen` que dicen las dos cifras, los dos periodos, la división y la diferencia.
- **Empate:** medido y típico iguales a dos decimales → `empate`, con las dos cifras.
- **Faltas:** frente sin ninguna línea en el libro → falta su clase (`gasto`, `ingreso`, `ahorro`) antes que el historial; ventana base no cubierta por el libro, o frente sin líneas en la ventana base → `historial` (lado b) nombrado; sin periodo, periodo que no se fija o dos periodos → `periodo`; monedas mezcladas sin tasa → `tasa` con el par en su dirección, por lado (a = medido, b = base), nunca invertida. El frente sin líneas en el periodo medido con la base cubierta **no** es falta: la cifra medida es cero y se compara, declarado (`registro: 'cero_medido'`).

**La ley del ritmo copiada y su origen.** `ritmo.ts` copia sin cambios `DIAS_UNIDAD` y `mesesCompletos` de `duet/derivadas/ritmo.ts`, rama `duet/derivadas-v1`, commit 6742472 (toque 2). Ley de la casa del 19 dic: ventana de meses completos → ritmo mensual = total ÷ meses (toque 1); anual = mensual × 12 (toque 2); otra ventana → fórmula de días (mes = 365/12, año = 365). En la C4 la base siempre es de 3 meses completos; lo que decide la división es el periodo medido: si es de meses completos, la base se lleva por meses; si no, por días.

**Ejemplos en el libro de prueba (hoy = 2026-12-19):**

| Frase | Medido | Típico | Respuesta |
|---|---|---|---|
| ¿Gasté más en comida este mes que de costumbre? | 90.00 (dic 1–19) | 300.00 (sep–nov) ÷ 91 × 19 = 62.64 | sí, por 27.36 |
| ¿Gasté menos en transporte el mes pasado que lo normal? | 60.00 (nov) | 160.00 (ago–oct) ÷ 3 = 53.33 | no, por 6.67 |
| Did I spend more on food this month than usual? | 90.00 | 62.64 | yes, by 27.36 |
| Was my spending on gas lower than usual last month? | 80.00 (nov) | 60.00 (ago–oct) ÷ 3 = 20.00 | no, by 60.00 |
| ¿Gasté más en cine este mes que de costumbre? | 0.00 (cero medido) | 100.00 ÷ 91 × 19 = 20.88 | no |
| ¿Gasté más en luz el mes pasado que de costumbre? *(libro C4)* | 40.00 | 120.00 ÷ 3 = 40.00 | empate |

**Decisiones y supuestos de la tajada 2:**

1. **Rama** `duet/comparaciones-v2`, desde `duet/comparaciones-v1` (bb9baad). Solo cambia `duet/comparaciones/`.
2. **La marca manda.** La frase va a la C4 si trae «de costumbre», «lo normal», «lo usual», «lo habitual», «lo acostumbrado» (con o sin «que» o «de» delante), «than usual», «than normal», «than I usually / normally / typically do / spend», «than typical», «than my usual», «than my normal». Las de tu nota son «de costumbre», «que lo normal», «than usual», «than normal»; **las otras son mías**. La marca se mira después de los supuestos (que siguen saliendo a los contrafactuales) y antes de leer dos lados. Hace falta también una palabra comparativa («más», «menos», «lower»…); sin ella la frase sale `sin_forma`, como en la tajada 1.
3. **El frente:** las palabras que quedan sin el periodo, la marca, la moneda pedida y las palabras ligeras; casa con las líneas cuya cuenta/destino o nota las contienen todas. Sin frente entra toda la clase, declarado. La clase y los tipos de ingreso (ingreso, venta, remesa recibida) son los de la C1.
4. **Ventana base de un periodo que no empieza el día 1** (una semana): los tres meses completos antes del mes en que empieza. La semana del 7 al 13 de diciembre usa septiembre a noviembre.
5. **Dos periodos con la marca** («en noviembre y en octubre que de costumbre») siguen en la C4 y piden el periodo; no salen a la D3, porque la marca manda.
6. **Orden de las faltas:** el de la tajada 1 (clase, periodo, historial, tasa; lado a antes que b).
7. **Copias:** la C4 usa `casaFrente` de `frentes.ts` (ahora exportada; su código no cambió).

**La frontera de la C4** (con la D3), sostenida en las pruebas en los dos sentidos:

- Con la marca, un periodo contra la costumbre es de la C4: 8 pruebas (4 frases, con y sin signos), más los especímenes. «¿Cuánto más gasté en comida este mes que de costumbre?» también entra en la C4.
- Sin la marca, dos periodos nombrados del mismo frente («¿Gasté más en comida en noviembre o en octubre?», «… este mes que el mes pasado», y en inglés) salen por la puerta de no reconocido nombrando a las derivadas: 8 pruebas.
- Sin la marca, un solo periodo («¿Gasté más en comida este mes?») no es C4: 2 pruebas.
- Los módulos hermanos, en la copia conjunta: las derivadas responden `no_reconocida` a las 4 frases de la C4, y los contrafactuales `no_es_contrafactual` (8 pruebas, saltadas en la rama).
- **Un solape nuevo, para la casa:** las derivadas también toman «¿Cuánto más gasté en comida este mes que de costumbre?» y «How much more did I spend on food this month than usual?» por su marca «cuánto más / how much more». Responden `falta_dato`, forma `diferencia`, y piden un gasto de «comida costumbre» y un segundo periodo. Este módulo da la respuesta de la C4. Lo pronostiqué antes de mirarlo (`PRONOSTICO-tajada2.md`); no es prueba, porque quién se queda la frase es decisión de la casa.
- El hueco de la tajada 1 sigue igual: «¿Gasté más en comida en noviembre o en octubre?» (tu ejemplo de la D3) sale de aquí hacia las derivadas, y las derivadas, sin «cuánto más», la responden `sin_forma`.

**Huecos de la tajada 2:**

1. **Las marcas que agregué** (decisión 2). Si alguna no es costumbre para ti, se quita.
2. **Frente ausente en todo el libro:** nombro la falta de su clase y además el historial. Tu nota dice solo historial para el frente sin líneas en la base; la ley de la categoría ausente dice nombrar primero el gasto. Puse las dos.
3. **«Este año» medido** usa como base los tres meses antes de enero (octubre a diciembre del año anterior) y lleva por días. Cumple la regla, pero la comparación es rara; no hay prueba de eso.
4. **Ingreso en la C4** con venta y remesa recibida, como la C1 (hueco 3 de la tajada 1).

**Pronóstico contra resultado.** El pronóstico está en `PRONOSTICO-tajada2.md`, guardado en el commit 6cc23dc antes de correr. En la rama esperaba 258 pruebas, 213 pasan y 45 saltadas; la primera corrida dio **258, 213 pasan, 0 fallan, 45 saltadas**. En la copia conjunta esperaba 253 pasan y 5 «todo»; dio **253 pasan, 0 fallan, 5 «todo»**. Ahí las derivadas (6742472) pasan 185 de 185 y los contrafactuales 133 de 133. El solape pronosticado apareció como lo escribí.

## Los especímenes de la tajada 1, en el libro de prueba (hoy = 2026-12-19)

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

## Decisiones y supuestos (tajada 1)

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
- `tipos.ts`: `Linea`, `Tasa` y `Opciones` iguales; lo demás es nuevo. La tajada 2 añade `'costumbre'` a `Forma`, `'base_costumbre'` al origen de la ventana, y los tipos `LadoMedido`, `LadoTipico` y `ResultadoCostumbre`.
- `ritmo.ts` *(tajada 2)*: `DIAS_UNIDAD` y `mesesCompletos` sin cambios, de `duet/derivadas/ritmo.ts` (rama `duet/derivadas-v1`, 6742472).
- `comun.ts`: `fmt`, `armarVentana`, `primeraFecha` y la cerca del historial siguen a los de las derivadas; lo demás es nuevo.

Cuando la casa integre los tres módulos, estas copias quedarán triplicadas; juntarlas es trabajo de la casa, no de esta tajada.

## Huecos (tajada 1)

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

- **Tajada 2:** nada contra el libro real ni contra bancos sellados de la casa; no corrí sondas a mano antes del pronóstico. No probé la C4 con «este año», con «los últimos N meses» ni con ahorro.
- No corrí nada contra el libro real de la app ni contra `src/` (rama `source`): solo el libro sintético.
- No corrí sondas ni bancos sellados de la casa. Antes de escribir las pruebas corrí sondas mías a mano sobre los especímenes y sobre la copia conjunta; por eso las expectativas de las pruebas ya conocían esas salidas.
- **Pronóstico registrado antes de la primera corrida de las pruebas:** 192 pruebas; en la rama 155 pasan y 37 se saltan; en la copia conjunta 187 pasan y 5 «todo». **Primera corrida en la rama: 153 pasan, 2 fallan, 37 saltadas.** Las 2 fallas eran errores míos en las pruebas, no en el código: (1) escribí que Banpro en córdobas daba 486.00 USD, pero el libro da 36,000 − 9,000 = 27,000 NIO × 0.027 = 729.00 USD; corregí la expectativa y el comentario del libro de prueba; (2) la prueba de autocontenido leía su propia expresión regular como si fuera un import; la ajusté para leer solo líneas `import`, y le agregué que debe leer más de 20 imports en total para que no pase en vacío. Después cambié una línea de código (`declararMoneda` usa `codigoMoneda` para encontrar la tasa usada, como `buscarTasa`) y volví a correr todo: mismos números.
- Tipos: `tsc --noEmit --strict --noUnusedLocals --noUnusedParameters --allowImportingTsExtensions --module esnext --moduleResolution bundler --target es2022 --types node` sobre los 14 archivos `.ts`, salida 0 (TypeScript 6.0.2, `@types/node` 22, instalados fuera del repo).

## Cómo correr las pruebas

(Las mismas órdenes corren las dos tajadas.)

```
npx tsx --test --test-reporter=spec "duet/comparaciones/*.test.ts"
```

Sin tocar `package.json`. También corren con `node --experimental-strip-types --test duet/comparaciones/*.test.ts` (mismos números). Versiones: tsx 4.23.16, node 22.24.0.

## Salida completa de las pruebas en esta rama (sin `duet/derivadas/` ni `duet/contrafactual/`)

Tajadas 1 y 2: 258 pruebas, 213 pasan, 0 fallan, 45 saltadas (37 de la frontera de la tajada 1 y 8 de la C4, que necesitan los módulos hermanos).

```
▶ cerca · un lado sin registro: se declara y compara contra cero
  ✔ «¿Quién me debe más, Carlos o Raúl?» (9.782082ms)
  ✔ «Quién me debe más, Carlos o Raúl» (2.070153ms)
  ✔ «Who owes me more, Carlos or Raul?» (0.511446ms)
  ✔ «Who owes me more, Carlos or Raul» (0.52032ms)
  ✔ «¿Tengo más en Chase o en BAC?» (1.6486ms)
  ✔ «Tengo más en Chase o en BAC» (0.840592ms)
  ✔ «Do I have more in Chase or in BAC?» (0.559444ms)
  ✔ «Do I have more in Chase or in BAC» (0.594222ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Amex?» (1.006128ms)
  ✔ «Cuál tarjeta debo más, la Visa o la Amex» (0.840622ms)
  ✔ «Which card do I owe more on, the Visa or the Amex?» (0.519909ms)
  ✔ «Which card do I owe more on, the Visa or the Amex» (1.017959ms)
  ✔ el lado sin registro también puede ser el que responde («menos») (0.598638ms)
✔ cerca · un lado sin registro: se declara y compara contra cero (21.689075ms)
▶ cerca · los dos lados sin registro: falta el dato y se nombran los dos
  ✔ «¿Quién me debe más, Raúl o Sofía?» (2.664651ms)
  ✔ «Quién me debe más, Raúl o Sofía» (0.431547ms)
  ✔ «Who owes me more, Raul or Sofia?» (1.538643ms)
  ✔ «Who owes me more, Raul or Sofia» (0.362318ms)
  ✔ «¿Tengo más en BAC o en Ficohsa?» (0.721869ms)
  ✔ «Tengo más en BAC o en Ficohsa» (0.295563ms)
  ✔ «Do I have more in BAC or in Ficohsa?» (0.374149ms)
  ✔ «Do I have more in BAC or in Ficohsa» (0.243385ms)
✔ cerca · los dos lados sin registro: falta el dato y se nombran los dos (6.854266ms)
▶ cerca · C1, el frente sin ninguna línea: falta su gasto (ley de la categoría ausente), lado por lado
  ✔ «¿Gasté más en comida o en sushi?» (es y en) (1.798145ms)
  ✔ los dos frentes ausentes se nombran los dos, en orden (0.47147ms)
  ✔ el frente ausente va antes que el historial (libro corto) (0.414937ms)
  ✔ el ingreso ausente se nombra como ingreso (0.851077ms)
  ✔ un frente con líneas en el libro pero ninguna en la ventana compara contra cero, declarado (0.652054ms)
✔ cerca · C1, el frente sin ninguna línea: falta su gasto (ley de la categoría ausente), lado por lado (4.347022ms)
▶ cerca · ventana: nunca se inventa
  ✔ ventana no cubierta → falta el historial (es y en) (0.729868ms)
  ✔ «este año» no lo cubre un libro que empieza en agosto (0.568121ms)
  ✔ un periodo que no se fija en fechas → falta el periodo (es y en) (0.630634ms)
  ✔ dos frentes con dos periodos → falta el periodo (una sola ventana para los dos lados) (0.578193ms)
  ✔ un flujo de C2 con periodo no cubierto → falta el historial (0.422774ms)
✔ cerca · ventana: nunca se inventa (3.149838ms)
▶ cerca · dos monedas sin tasa: falta la tasa, lado por lado
  ✔ C1 (es y en): transporte trae córdobas (1.351603ms)
  ✔ C2: Luis prestado en córdobas (1.146949ms)
  ✔ C3: Banpro llevado en córdobas (0.636161ms)
  ✔ con la tasa dada se compara, y la tasa se declara (1.014723ms)
  ✔ la tasa nunca se invierte: USD→NIO no sirve para NIO→USD (0.439324ms)
  ✔ las tasas nunca se encadenan: NIO→EUR y EUR→USD no dan NIO→USD (0.426132ms)
  ✔ «pesos» nunca se vuelven otra moneda por sí solos (0.319777ms)
  ✔ la frase pide otra moneda: «en córdobas» sin tasa → falta la tasa en los dos lados (1.094793ms)
✔ cerca · dos monedas sin tasa: falta la tasa, lado por lado (6.715703ms)
▶ cerca · líneas que el libro no dice si suben o bajan: se pregunta, no se supone
  ✔ C2: Carlos con un ingreso en su cuenta → falta la deuda de Carlos (1.011224ms)
  ✔ C2: lo prestado (bruto) no pregunta por esas líneas (0.458806ms)
  ✔ C3: la Visa con un gasto en su cuenta → falta la deuda (como la forma 8) (0.391773ms)
  ✔ C3: una remesa sin dirección en Chase → falta el saldo (0.411136ms)
✔ cerca · líneas que el libro no dice si suben o bajan: se pregunta, no se supone (2.397781ms)
▶ cerca · nunca elige en silencio
  ✔ C2: «Carlos» casa con dos personas → falta el ciudadano (0.470562ms)
  ✔ C3: «Banpro» casa con dos cuentas → falta la cuenta (1.55276ms)
  ✔ C2 sin qué medir: «¿Quién gastó más, Carlos o Luis?» → falta la medida (0.273013ms)
✔ cerca · nunca elige en silencio (2.398454ms)
▶ cerca · «hoy» es parámetro; el módulo no lee el reloj
  ✔ sin «hoy» válido no responde (0.245773ms)
  ✔ otro «hoy», otra ventana (0.681614ms)
  ✔ líneas después de hoy quedan fuera, y se declara (0.482514ms)
  ✔ ninguna fuente del módulo lee el reloj (1.54485ms)
✔ cerca · «hoy» es parámetro; el módulo no lee el reloj (3.07922ms)
▶ cerca · el módulo no toca la entrada ni enruta
  ✔ el libro y las tasas quedan iguales (congelados y comparados) (2.298677ms)
  ✔ los únicos estados de salida son comparar, nombrar lo que falta o no reconocer (0.724987ms)
  ✔ el módulo es autocontenido: ninguna fuente importa de fuera de su carpeta (1.265711ms)
  ✔ las dos cifras van siempre, también en el cero declarado y en el empate (1.294811ms)
✔ cerca · el módulo no toca la entrada ni enruta (5.733541ms)
▶ puerta de no reconocido
  ✔ sin «más» ni «menos» no es comparación (0.145972ms)
  ✔ con «más» pero sin dos lados tampoco (0.316382ms)
✔ puerta de no reconocido (0.544467ms)
▶ C1 · dos frentes en un periodo: especímenes del encargo
  ✔ «¿Gasté más en comida o en transporte?» (17.690246ms)
  ✔ «Gasté más en comida o en transporte» (4.879494ms)
  ✔ «gaste mas en comida o en transporte» (0.481721ms)
  ✔ «¿Entró más por el sueldo o por las ventas?» (0.840333ms)
  ✔ «Entró más por el sueldo o por las ventas» (0.693372ms)
  ✔ «entro mas por el sueldo o por las ventas» (0.328454ms)
  ✔ «Did I spend more on food or on gas?» (0.639949ms)
  ✔ «Did I spend more on food or on gas» (0.550763ms)
  ✔ «did i spend more on food or on gas» (0.749169ms)
  ✔ «Did more come in from my salary or from sales?» (1.648666ms)
  ✔ «Did more come in from my salary or from sales» (0.501364ms)
  ✔ «did more come in from my salary or from sales» (0.338111ms)
✔ C1 · dos frentes en un periodo: especímenes del encargo (30.394363ms)
▶ C2 · dos ciudadanos: especímenes del encargo
  ✔ «¿Quién me debe más, Carlos o Luis?» (1.522477ms)
  ✔ «Quién me debe más, Carlos o Luis» (0.548437ms)
  ✔ «quien me debe mas carlos o luis» (0.617379ms)
  ✔ «¿A quién le presté más, a Ana o a Pedro?» (0.466312ms)
  ✔ «A quién le presté más, a Ana o a Pedro» (0.475919ms)
  ✔ «a quien le preste mas a ana o a pedro» (0.902077ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.476437ms)
  ✔ «Who owes me more, Carlos or Luis» (1.542639ms)
  ✔ «who owes me more carlos or luis» (0.458248ms)
  ✔ «Who did I lend more to, Ana or Pedro?» (0.338352ms)
  ✔ «Who did I lend more to, Ana or Pedro» (0.311767ms)
  ✔ «who did i lend more to ana or pedro» (0.20771ms)
✔ C2 · dos ciudadanos: especímenes del encargo (8.196781ms)
▶ C3 · dos cuentas: especímenes del encargo
  ✔ «¿Tengo más en Chase o en Banpro?» (1.248518ms)
  ✔ «Tengo más en Chase o en Banpro» (0.494ms)
  ✔ «tengo mas en chase o en banpro» (0.416396ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.517006ms)
  ✔ «Cuál tarjeta debo más, la Visa o la Mastercard» (0.615197ms)
  ✔ «cual tarjeta debo mas la visa o la mastercard» (0.992157ms)
  ✔ «Do I have more in Chase or in Banpro?» (0.446605ms)
  ✔ «Do I have more in Chase or in Banpro» (0.544804ms)
  ✔ «do i have more in chase or in banpro» (0.433504ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard?» (0.486941ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard» (1.090515ms)
  ✔ «which card do i owe more on the visa or the mastercard» (1.022188ms)
✔ C3 · dos cuentas: especímenes del encargo (8.59256ms)
▶ el empate es una respuesta, con las dos cifras, en cada forma
  ✔ «¿Gasté más en cine o en libros?» (0.896084ms)
  ✔ «Did I spend more on movies or on books?» (0.58404ms)
  ✔ «¿A quién le debo más, a Marta o a Jorge?» (0.532431ms)
  ✔ «Who do I owe more, Marta or Jorge?» (0.429302ms)
  ✔ «¿Tengo más en Banpro o en Lafise?» (0.350993ms)
  ✔ «Do I have more in Banpro or in Lafise?» (0.305441ms)
✔ el empate es una respuesta, con las dos cifras, en cada forma (3.248109ms)
▶ más variantes de cada forma
  ✔ «menos» responde el lado menor: «¿Gasté menos en comida o en transporte?» (0.569608ms)
  ✔ «less» en inglés: «Did I spend less on food or on gas?» (0.398782ms)
  ✔ periodo de la frase en C1: «en noviembre» / «in November» manda sobre la ventana por omisión (1.277823ms)
  ✔ «este mes» corta la ventana en hoy (0.397714ms)
  ✔ ahorro: «¿Ahorré más para el viaje o para la boda?» (0.511218ms)
  ✔ los lados antes de la pregunta: «Carlos o Luis, ¿quién me debe más?» (0.464022ms)
  ✔ «entre X y Y»: «¿Entre comida y transporte, en qué gasté más?» (0.604425ms)
  ✔ «que / than» en vez de «o»: «¿Gasté más en comida que en transporte?» (0.34987ms)
  ✔ C2 «me prestó» / «lent me»: suma bruta de las líneas deuda (0.576989ms)
  ✔ C2 con periodo en un saldo: «¿Quién me debía más en octubre…?» corta al 31 de octubre (3.757ms)
  ✔ C2 con periodo en un flujo: «¿A quién le presté más en noviembre…?» mide solo noviembre (0.476454ms)
  ✔ C3 «¿Debo más en la Visa o en la Mastercard?» sin la palabra tarjeta (6.882255ms)
✔ más variantes de cada forma (16.942452ms)
▶ la ventana y las dos cifras se declaran en cada resultado
  ✔ «¿Gasté más en comida o en transporte?» (30.748243ms)
  ✔ «Did I spend more on food or on gas?» (0.683959ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (0.501915ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.555653ms)
  ✔ «¿Tengo más en Chase o en Banpro?» (1.104667ms)
  ✔ «Do I have more in Chase or in Banpro?» (1.110407ms)
✔ la ventana y las dos cifras se declaran en cada resultado (34.906332ms)
▶ C4 · especímenes del encargo, con signos, sin signos y dictados
  ✔ «¿Gasté más en comida este mes que de costumbre?» (10.099796ms)
  ✔ «Gasté más en comida este mes que de costumbre» (1.908248ms)
  ✔ «gaste mas en comida este mes que de costumbre» (0.553032ms)
  ✔ «¿Gasté menos en transporte el mes pasado que lo normal?» (0.991027ms)
  ✔ «Gasté menos en transporte el mes pasado que lo normal» (0.75013ms)
  ✔ «gaste menos en transporte el mes pasado que lo normal» (0.590454ms)
  ✔ «Did I spend more on food this month than usual?» (0.640078ms)
  ✔ «Did I spend more on food this month than usual» (0.571715ms)
  ✔ «did i spend more on food this month than usual» (0.792831ms)
  ✔ «Was my spending on gas lower than usual last month?» (0.879178ms)
  ✔ «Was my spending on gas lower than usual last month» (0.47648ms)
  ✔ «was my spending on gas lower than usual last month» (0.341173ms)
✔ C4 · especímenes del encargo, con signos, sin signos y dictados (19.760933ms)
▶ C4 · periodos, división y variantes
  ✔ el mes en curso hasta hoy se lleva por días: 300 ÷ 91 × 19, declarado (0.615773ms)
  ✔ un mes completo divide por meses: noviembre contra agosto–octubre, 220 ÷ 3 (0.452697ms)
  ✔ «en diciembre» pasa de hoy: se mide hasta hoy y se lleva por días, declarado (0.504848ms)
  ✔ una semana se lleva por días: la semana pasada, del 7 al 13 de diciembre (0.604274ms)
  ✔ ingreso: «¿Entró más por el sueldo este mes que de costumbre?» (0.864922ms)
  ✔ sin frente: entra todo el gasto, y se declara (0.529699ms)
  ✔ «cuánto más … que de costumbre»: la marca de la costumbre manda, entra como C4 (0.357456ms)
  ✔ «hoy» es parámetro: otro hoy, otro periodo y otra base (0.440472ms)
✔ C4 · periodos, división y variantes (4.690591ms)
▶ C4 · el cero medido contra la costumbre es una respuesta, no una falta
  ✔ «¿Gasté más en cine este mes que de costumbre?» (2.014917ms)
  ✔ «Did I spend more on movies this month than usual?» (0.568648ms)
  ✔ esta semana sin líneas de comida: 0 contra 300 ÷ 91 × 6 (0.881898ms)
✔ C4 · el cero medido contra la costumbre es una respuesta, no una falta (3.643729ms)
▶ C4 · el empate también es respuesta, con las dos cifras
  ✔ «¿Gasté más en luz el mes pasado que de costumbre?» (0.577944ms)
  ✔ «Did I spend more on power last month than usual?» (0.506067ms)
✔ C4 · el empate también es respuesta, con las dos cifras (1.165888ms)
▶ C4 · falta el historial
  ✔ ventana base no cubierta por el libro: «¿Gasté más en comida este mes que de costumbre?» (0.421974ms)
  ✔ ventana base no cubierta por el libro: «Did I spend more on food this month than usual?» (0.191025ms)
  ✔ frente sin líneas en la ventana base: el historial se nombra con el frente (0.526478ms)
  ✔ frente sin ninguna línea en el libro: falta su gasto, antes que el historial (0.469615ms)
✔ C4 · falta el historial (1.794773ms)
▶ C4 · falta el periodo
  ✔ sin periodo: «¿Gasté más en comida que de costumbre?» (0.31448ms)
  ✔ sin periodo: «Did I spend more on food than usual?» (0.180083ms)
  ✔ periodo que no se fija: «¿Gasté más en comida en las vacaciones que de costumbre?» (0.241697ms)
  ✔ periodo que no se fija: «Did I spend more on food over the holidays than usual?» (0.268327ms)
  ✔ dos periodos con la marca de la costumbre: sigue en la C4 y falta el periodo (0.368554ms)
✔ C4 · falta el periodo (1.485511ms)
▶ C4 · moneda sin tasa: falta la tasa con su dirección, nunca invertida
  ✔ córdobas en el periodo medido → falta NIO→USD en el lado medido (0.497857ms)
  ✔ córdobas en la ventana base → falta NIO→USD en el lado típico (1.014382ms)
  ✔ la tasa al revés (USD→NIO) no sirve: sigue faltando NIO→USD (0.472624ms)
  ✔ con la tasa dada se compara: 90 + 370 × 0.027 = 99.99 contra 62.64 (1.174421ms)
✔ C4 · moneda sin tasa: falta la tasa con su dirección, nunca invertida (3.30554ms)
▶ C4 · las dos cifras, los dos periodos, la división y la diferencia se declaran en cada resultado
  ✔ los cuatro especímenes (1.537031ms)
  ✔ la C4 no toca la entrada (1.34546ms)
✔ C4 · las dos cifras, los dos periodos, la división y la diferencia se declaran en cada resultado (2.982588ms)
▶ frontera C4 · con la marca de la costumbre, un periodo es de la C4
  ✔ «¿Gasté más en comida en noviembre que de costumbre?» (0.513204ms)
  ✔ «Gasté más en comida en noviembre que de costumbre» (0.739565ms)
  ✔ «Did I spend more on food in November than usual?» (0.331875ms)
  ✔ «Did I spend more on food in November than usual» (0.274004ms)
  ✔ «¿Gasté más en comida este mes que lo normal?» (1.5248ms)
  ✔ «Gasté más en comida este mes que lo normal» (0.706649ms)
  ✔ «Did I spend more on food this month than normal?» (0.279364ms)
  ✔ «Did I spend more on food this month than normal» (0.215713ms)
✔ frontera C4 · con la marca de la costumbre, un periodo es de la C4 (4.799389ms)
▶ frontera C4 · sin la marca, dos periodos del mismo frente son de la D3 y salen nombrándola
  ✔ «¿Gasté más en comida en noviembre o en octubre?» (0.639476ms)
  ✔ «Gasté más en comida en noviembre o en octubre» (0.255296ms)
  ✔ «Did I spend more on food in November or in October?» (0.153146ms)
  ✔ «Did I spend more on food in November or in October» (0.304818ms)
  ✔ «¿Gasté más en comida este mes que el mes pasado?» (0.223329ms)
  ✔ «Gasté más en comida este mes que el mes pasado» (0.180387ms)
  ✔ «Did I spend more on food this month than last month?» (0.767007ms)
  ✔ «Did I spend more on food this month than last month» (0.182372ms)
✔ frontera C4 · sin la marca, dos periodos del mismo frente son de la D3 y salen nombrándola (2.886997ms)
▶ frontera C4 · sin la marca, un solo periodo no es C4
  ✔ «¿Gasté más en comida este mes?» (0.341141ms)
  ✔ «Did I spend more on food this month?» (0.147247ms)
✔ frontera C4 · sin la marca, un solo periodo no es C4 (0.543465ms)
▶ frontera C4 · las frases de la C4 no entran en las derivadas
  ﹣ «¿Gasté más en comida en noviembre que de costumbre?» (0.052571ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «Did I spend more on food in November than usual?» (0.02588ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «¿Gasté más en comida este mes que lo normal?» (0.024401ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «Did I spend more on food this month than normal?» (0.022451ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
✔ frontera C4 · las frases de la C4 no entran en las derivadas (0.227352ms)
▶ frontera C4 · las frases de la C4 no entran en los contrafactuales
  ﹣ «¿Gasté más en comida en noviembre que de costumbre?» (0.041746ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «Did I spend more on food in November than usual?» (0.026122ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «¿Gasté más en comida este mes que lo normal?» (1.505329ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
  ﹣ «Did I spend more on food this month than normal?» (0.079727ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera de la C4»
✔ frontera C4 · las frases de la C4 no entran en los contrafactuales (1.804459ms)
▶ frontera · un frente en dos periodos sale por la puerta de no reconocido, nombrando a las derivadas
  ✔ «¿Gasté más en comida este mes o el mes pasado?» (6.809134ms)
  ✔ «Gasté más en comida este mes o el mes pasado» (1.695039ms)
  ✔ «Did I spend more on food this month or last month?» (1.40622ms)
  ✔ «Did I spend more on food this month or last month» (0.260424ms)
  ✔ «¿Gasté más en comida en noviembre que en octubre?» (0.403855ms)
  ✔ «Gasté más en comida en noviembre que en octubre» (0.304534ms)
  ✔ «Did I spend more on food in November than in October?» (0.247721ms)
  ✔ «Did I spend more on food in November than in October» (0.286935ms)
  ✔ «¿Gasté más este mes o el pasado?» (0.45857ms)
  ✔ «Gasté más este mes o el pasado» (0.400844ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.207851ms)
  ✔ «Cuánto más gasté en gasolina este mes que el mes pasado» (0.231296ms)
  ✔ «How much more did I spend on gas this month than last month?» (0.24507ms)
  ✔ «How much more did I spend on gas this month than last month» (0.167432ms)
✔ frontera · un frente en dos periodos sale por la puerta de no reconocido, nombrando a las derivadas (14.128502ms)
▶ frontera · un supuesto sale por la puerta de no reconocido, nombrando a los contrafactuales
  ✔ «Si hubiera gastado menos en comida, ¿tendría más que en transporte?» (0.152406ms)
  ✔ «Si hubiera gastado menos en comida, tendría más que en transporte» (0.11392ms)
  ✔ «If I had spent less on food, would I have more than on gas?» (0.066197ms)
  ✔ «If I had spent less on food, would I have more than on gas» (0.036741ms)
  ✔ «Si no hubiera prestado a Carlos, ¿tendría más en Chase?» (0.038522ms)
  ✔ «Si no hubiera prestado a Carlos, tendría más en Chase» (0.032528ms)
  ✔ «If I hadn't lent Carlos 300 dollars, would I have more in Chase?» (0.033106ms)
  ✔ «If I hadn't lent Carlos 300 dollars, would I have more in Chase» (0.033392ms)
  ✔ «Si dejo de gastar en comida, ¿ahorraría más que en transporte?» (0.034603ms)
  ✔ «Si dejo de gastar en comida, ahorraría más que en transporte» (0.039055ms)
  ✔ «If I stop spending on food, would I save more than on gas?» (0.034035ms)
  ✔ «If I stop spending on food, would I save more than on gas» (0.029955ms)
✔ frontera · un supuesto sale por la puerta de no reconocido, nombrando a los contrafactuales (0.803996ms)
▶ frontera · las frases de comparación sí entran aquí
  ✔ «¿Gasté más en comida o en transporte?» (2.782719ms)
  ✔ «¿Entró más por el sueldo o por las ventas?» (1.164503ms)
  ✔ «Did I spend more on food or on gas?» (0.609437ms)
  ✔ «Did more come in from my salary or from sales?» (0.666935ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (1.32465ms)
  ✔ «¿A quién le presté más, a Ana o a Pedro?» (0.472144ms)
  ✔ «Who owes me more, Carlos or Luis?» (0.572174ms)
  ✔ «Who did I lend more to, Ana or Pedro?» (0.300914ms)
  ✔ «¿Tengo más en Chase o en Banpro?» (1.479745ms)
  ✔ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (1.386439ms)
  ✔ «Do I have more in Chase or in Banpro?» (0.568688ms)
  ✔ «Which card do I owe more on, the Visa or the Mastercard?» (0.370529ms)
  ✔ «cuánto más X que Y» con dos frentes y sin periodos entra aquí como C1 (ver LEEME, «La frontera») (0.810963ms)
✔ frontera · las frases de comparación sí entran aquí (13.017169ms)
▶ frontera · las comparaciones no entran en las derivadas
  ﹣ «¿Gasté más en comida o en transporte?» (0.163981ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Entró más por el sueldo o por las ventas?» (0.038572ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food or on gas?» (0.028775ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did more come in from my salary or from sales?» (0.11542ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Quién me debe más, Carlos o Luis?» (0.034333ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿A quién le presté más, a Ana o a Pedro?» (0.027317ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who owes me more, Carlos or Luis?» (0.048951ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who did I lend more to, Ana or Pedro?» (0.027958ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Tengo más en Chase o en Banpro?» (0.024497ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.023816ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Do I have more in Chase or in Banpro?» (0.023162ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Which card do I owe more on, the Visa or the Mastercard?» (0.023401ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las comparaciones no entran en las derivadas (0.801887ms)
▶ frontera · las derivadas toman la D3 que este módulo les manda
  ﹣ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.059826ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «How much more did I spend on gas this month than last month?» (0.023506ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más en comida este mes o el mes pasado?» (0.025167ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food this month or last month?» (0.024462ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más en comida en noviembre que en octubre?» (0.022391ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food in November than in October?» (0.021257ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Gasté más este mes o el pasado?» (0.021526ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las derivadas toman la D3 que este módulo les manda (0.289933ms)
▶ frontera · las comparaciones no entran en los contrafactuales
  ﹣ «¿Gasté más en comida o en transporte?» (0.073791ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Entró más por el sueldo o por las ventas?» (0.02185ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did I spend more on food or on gas?» (0.021897ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Did more come in from my salary or from sales?» (0.022321ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Quién me debe más, Carlos o Luis?» (0.022237ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿A quién le presté más, a Ana o a Pedro?» (0.066859ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who owes me more, Carlos or Luis?» (0.028976ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Who did I lend more to, Ana or Pedro?» (0.023014ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Tengo más en Chase o en Banpro?» (0.02225ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «¿Cuál tarjeta debo más, la Visa o la Mastercard?» (0.02287ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Do I have more in Chase or in Banpro?» (0.022423ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Which card do I owe more on, the Visa or the Mastercard?» (0.02288ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · las comparaciones no entran en los contrafactuales (0.497627ms)
▶ frontera · los contrafactuales sí reconocen los supuestos que este módulo les manda
  ﹣ «Si hubiera gastado menos en comida, ¿tendría más que en transporte?» (0.051662ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I had spent less on food, would I have more than on gas?» (0.067698ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si no hubiera prestado a Carlos, ¿tendría más en Chase?» (0.048588ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I hadn't lent Carlos 300 dollars, would I have more in Chase?» (0.03192ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «Si dejo de gastar en comida, ¿ahorraría más que en transporte?» (0.030913ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
  ﹣ «If I stop spending on food, would I save more than on gas?» (0.030151ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «La frontera»
✔ frontera · los contrafactuales sí reconocen los supuestos que este módulo les manda (0.355ms)
ℹ tests 258
ℹ suites 36
ℹ pass 213
ℹ fail 0
ℹ cancelled 0
ℹ skipped 45
ℹ todo 0
ℹ duration_ms 505.085516
```
