# Saldos de cuenta dictados · `grok/saldos`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como el saldo de **una** cuenta. Si la frase es un saldo limpio —cuenta nombrada, verbo de tenencia, cantidad y moneda— devuelve `{ cuenta, cantidad, moneda, fecha }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se extrae un saldo de dentro de una oración y nunca se resuelve el nombre contra el libro mayor.

Tajada 2 añade el **ancla en el tiempo**. Sin ancla, `fecha` es `null` (el saldo se lee como vigente, igual que en la tajada 1). Con un ancla resoluble y un `hoy` válido, `fecha` es el día ISO `YYYY-MM-DD` al que se refiere el saldo.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas y calendario vive entero dentro de `grok/saldos/`. El calendario usa aritmética civil entera (algoritmos de Howard Hinnant): no hay reloj, no hay `Math.random` y no hay escrituras.

## 1. Boca pública y forma del resultado

```ts
export type Idioma = 'es' | 'en';
export type CodigoMoneda = string;

export type ResultadoSaldo = {
  cuenta: string;
  cantidad: number;
  moneda: CodigoMoneda;
  fecha: string | null;
};

leerSaldo(frase: string, idioma: Idioma, hoy?: string): ResultadoSaldo | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`para el alquiler`, `for rent`, `disponibles en sucursal`) produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `cantidad` es finita y `>= 0`.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `fecha` es `YYYY-MM-DD` cuando la frase trae un ancla y `hoy` es un día gregoriano real; sin ancla, `fecha` es `null`.
- **Sin `hoy`:** no se intenta ninguna forma anclada. Una frase con ancla temporal devuelve `null`. Una frase v1 sin ancla se lee igual y devuelve `fecha: null`.
- **Con `hoy`:** se valida estrictamente como `YYYY-MM-DD` gregoriano real, incluidos bisiestos. `2026-02-30`, `2026-13-01` o `not-a-date` → `null`, también si la frase no trae ancla.
- No hay reloj, no hay estado y no hay escrituras.

### Ajuste de una línea en `saldos.test.ts`

`ResultadoSaldo` ahora incluye `fecha`. El helper de la batería v1

```ts
const saldo = (cuenta, cantidad, moneda): ResultadoSaldo => ({ cuenta, cantidad, moneda });
```

pasa a devolver también `fecha: null`, con el comentario `// v2: ResultadoSaldo añade fecha: null sin ancla`. **No se movió ningún caso, entrada ni expectativa** de `saldos.test.ts`. La clase 7 (`Ayer la Chase tenía 1.200 dólares`, `Hoy en Banpro quedan 850 córdobas`, `Yesterday Chase had 1,200 dollars`) llama a `leerSaldo(frase, idioma)` **sin** `hoy`, así que sigue en `null` y la batería v1 queda verde.

### Toque en v2

La revisión de casa pidió comprobar un supuesto fallback al reloj del sistema cuando `leerSaldo(frase, idioma)` se llama **sin** `hoy` sobre una frase anclada (p. ej. `Ayer la Chase tenía 900 dólares`).

Regla de casa: ningún lector lee el reloj del sistema. Sin `hoy`, las formas ancladas no se intentan y devuelven `null`. Las frases v1 sin ancla siguen devolviendo `fecha: null`.

Qué se encontró al revisar cada archivo de `grok/saldos/`: no hay `Date`, `Intl`, `Temporal`, `performance`, `hoy` por defecto ni otro fallback implícito. `leerSaldo` ya cortaba en `hoy === undefined` y devolvía `null` si `pareceFraseAnclada` veía un ancla. La llamada de la revisión ya salía `null`; no devolvía el ayer civil del reloj real.

Por qué la prueba de pureza v1 no habría cazado un reloj disfrazado: solo buscaba `\bDate\b`, `Math.random` y escrituras. No miraba `Intl`, `Temporal` ni `performance`.

Qué cambió en este toque: se deja explícito en `leerSaldo.ts` que sin `hoy` no hay reloj de respaldo; se añaden pruebas v2 que llaman sin `hoy` anclas relativas y fechas nombradas en `es` y `en`; y la pureza v2 rechaza también `Intl`, `Temporal`, `performance` y otras APIs de reloj. No se movió ninguna expectativa previa.

### Normalización de `cuenta`

Los tokens de la cuenta se pliegan igual que el resto del dictado: minúsculas, sin diacríticos, espacios colapsados. Luego:

1. Se quitan, de forma repetida, artículos y posesivos al frente: `la`, `el`, `las`, `los`, `un`, `una`, `mi`, `mis`, `tu`, `su`, `my`, `the`, `a`, `an`, `our`.
2. Español: `cuenta de` / `cuentas de` se quitan **solo** si el resto es un nombre de institución. Si el resto es un tipo genérico (`ahorros`, `ahorro`, `corriente`, `cheques`, `nomina`, `inversion`, `inversiones`, `credito`), se conserva `cuenta de …`.
3. Inglés: el sufijo `account` se quita **solo** si el resto es un nombre de institución. Si el resto es un tipo genérico (`savings`, `checking`, `current`, `deposit`, `investment`, `payroll`), se conserva `… account`.

Ejemplos:

| Dictado | `cuenta` |
|---|---|
| `la Chase` | `chase` |
| `Banpro` | `banpro` |
| `Mi cuenta de Banpro` | `banpro` |
| `My Banpro account` | `banpro` |
| `la cuenta de ahorros` | `cuenta de ahorros` |
| `the savings account` | `savings account` |
| `the Chase account` | `chase` |

Un nombre vacío, un pronombre (`eso`, `it`), un número suelto o la palabra `cuenta` / `account` a secas produce `null`. Este lector **no** casa el nombre con las cuentas del libro.

### Regla del cero

El cero es un saldo válido: una cuenta puede estar vacía. `La Chase tiene 0 dólares`, `En Banpro quedan 0 córdobas`, `Chase has 0 dollars`, `cero` y `zero` se aceptan. Los negativos (`-100`, `-50`) y los verbos de deuda (`debo`, `owe`) salen `null`.

## 2. Anclas temporales

El ancla ocupa **un solo** extremo de la cláusula: al inicio (con coma opcional detrás) o al final. Un ancla en medio, dos anclas o un ancla que no resuelve a un día concreto → `null`.

### 2.1 Relativas (resueltas contra `hoy`, semanas lunes–domingo)

| Ancla | Día devuelto | Motivo |
|---|---|---|
| `hoy` / `today` | `hoy` | el día de la lectura |
| `ayer` / `yesterday` | `hoy − 1 día` | el día civil anterior |
| `anteayer` / `antier` / `the day before yesterday` | `hoy − 2 días` | dos días civiles atrás |
| `la semana pasada` / `last week` | **domingo de la semana lunes–domingo anterior** | un saldo se concilia contra el **cierre** del periodo nombrado |
| `el mes pasado` / `last month` | **último día civil del mes anterior** (28/29/30/31, bisiestos incluidos) | cierre del mes |
| `el año pasado` / `last year` | **`(año de hoy − 1)-12-31`** | cierre del año |
| `a fin de mes pasado` / `al cierre del mes pasado` | el mismo día que `el mes pasado` | misma lectura de cierre, sin ambigüedad |

Ejemplos con `hoy = 2026-12-19` (sábado):

- `ayer` → `2026-12-18`
- `la semana pasada` → `2026-12-13` (la semana en curso es lun 14–dom 20; el domingo anterior es 13)
- `el mes pasado` → `2026-11-30`
- `el año pasado` → `2025-12-31`

Bordes de semana: si `hoy` es lunes `2026-12-14`, `last week` sigue siendo `2026-12-13`. Si `hoy` es domingo `2026-12-13`, la semana en curso cierra ese mismo día y `la semana pasada` es `2026-12-06`.

Febrero bisiesto: `hoy = 2024-03-10` → `el mes pasado` = `2024-02-29`. `hoy = 2025-03-10` → `2025-02-28`.

### 2.2 Fechas nombradas

Español: `el <D> de <mes>`, `el <D> de <mes> de <YYYY>`, `el primero de <mes>`, día hablado (`el cinco de diciembre`), `para el …`, `al …`, y `el <YYYY-MM-DD>`.

Inglés: `on <Month> <D>`, `on <Month> <D>, <YYYY>`, `on <D> <Month>`, ordinal (`December 5th`), y `<Month> <D>,` al inicio **con coma**.

**Año implícito.** Se arma `añoDeHoy-MM-DD`:

1. Si ese día es válido y `<= hoy`, se usa el año de `hoy`.
2. Si ese día aún no llegó en el año de `hoy` —o el 29 de febrero no existe ese año—, el saldo en pasado se refiere a un día ya ocurrido: se prueba `(añoDeHoy − 1)-MM-DD`, exigiendo validez de bisiesto. Si ese 29 de febrero tampoco existe, `null`.
3. Con **año explícito**, si el día es inválido o queda estrictamente `> hoy`, `null`.

Ejemplos con `hoy = 2026-12-19`:

- `El 5 de diciembre la Chase tenía 900 dólares` → `2026-12-05`
- `El 25 de diciembre la Chase tenía 900 dólares` → `2025-12-25` (el 25 de este año aún no llegó)
- `El 25 de diciembre de 2026 la Chase tenía 900 dólares` → `null` (año explícito en el futuro)
- `El 31 de febrero …` / `On February 30 …` → `null`

`hoy = 2024-03-10` y `el 29 de febrero` → `2024-02-29`. `hoy = 2025-03-10` y `el 29 de febrero` → `2024-02-29` (2025 no es bisiesto). `hoy = 2024-02-28` y `el 29 de febrero` → `null` (aún no llegó y 2023-02-29 no existe).

### 2.3 Día de semana desnudo

`El lunes la Chase tenía 900 dólares` y `Monday Chase had 900 dollars` → `null`. Un día de semana sin `pasado` / `last` no nombra un día único (puede ser el lunes pasado o el próximo). Esta tajada **no** abre `el lunes pasado` / `last Monday`: el conjunto de anclas se queda en las formas puras de arriba.

## 3. Verbos de tenencia y patrones

El verbo de tenencia es obligatorio. Sin él no hay saldo hablado.

**Pasado sin ancla → `null`.** `La Chase tenía 900 dólares` y `Chase had 900 dollars` no son un saldo vigente y no traen día: devolverlos como saldo actual mezclaría un corte pasado con el presente. El futuro (`tendrá`, `tendré`, `will have`) siempre es `null`.

### Español (`es`)

Presente (tajada 1), con o sin `hoy`; sin ancla, `fecha: null`:

| Patrón | Ejemplo |
|---|---|
| `<Cuenta> tiene <X> <M>` | `La Chase tiene 1.200 dólares` |
| `<Cuenta> cuenta con <X> <M>` | `Banpro cuenta con cien dólares` |
| `En <Cuenta> quedan/queda <X> <M>` | `En Banpro quedan 850 córdobas` |
| `En <Cuenta> hay <X> <M>` | `En la cuenta de ahorros hay 300 euros` |
| `En <Cuenta> tengo <X> <M>` | `En Banpro tengo 50 dólares` |
| `Quedan/Queda <X> <M> en <Cuenta>` | `Quedan 45 dólares en la Chase` |
| `Hay <X> <M> en <Cuenta>` | `Hay 300 euros en la cuenta de ahorros` |
| `Tengo <X> <M> en <Cuenta>` | `Tengo 100 dólares en la Chase` |

Pasado (tajada 2), **solo con ancla y `hoy` válido**:

| Patrón | Ejemplo |
|---|---|
| `<Cuenta> tenía <X> <M>` | `Ayer la Chase tenía 900 dólares` |
| `<Cuenta> contaba con <X> <M>` | `Ayer Banpro contaba con cien dólares` |
| `En <Cuenta> quedaban/quedaba <X> <M>` | `Ayer en Banpro quedaban 850 córdobas` |
| `En <Cuenta> había <X> <M>` | `Ayer en la cuenta de ahorros había 300 euros` |
| `En <Cuenta> tenía <X> <M>` | `Ayer en Banpro tenía 50 dólares` |
| `Quedaban/Quedaba <X> <M> en <Cuenta>` | `Ayer quedaban 45 dólares en la Chase` |
| `Había <X> <M> en <Cuenta>` | `Ayer había 300 euros en la cuenta de ahorros` |
| `Tenía <X> <M> en <Cuenta>` | `Ayer tenía 100 dólares en la Chase` |

**Decisión sobre `tengo` / `tenía`.** Entran solo si la cuenta va nombrada. `Tengo 100 dólares` y `Ayer tenía 900 dólares` sin cuenta son tenencia personal → `null`.

### Inglés (`en`)

Presente (tajada 1):

| Patrón | Ejemplo |
|---|---|
| `<Account> has <X> <M>` | `Chase has 1,200 dollars` |
| `There are/is <X> <M> left in <Account>` | `There are 850 córdobas left in Banpro` |
| `There are/is <X> <M> in <Account>` | `There are 300 euros in the savings account` |
| `<X> <M> is/are left in <Account>` | `45 dollars are left in Chase` |
| `In <Account> there are/is <X> <M>` | `In Banpro there are 850 córdobas` |
| `In <Account> there are/is <X> <M> left` | `In Chase there is 1 dollar left` |
| `I have <X> <M> in <Account>` | `I have 100 dollars in Chase` |

Pasado (tajada 2), **solo con ancla y `hoy` válido**:

| Patrón | Ejemplo |
|---|---|
| `<Account> had <X> <M>` | `Yesterday Chase had 900 dollars` |
| `There were/was <X> <M> left in <Account>` | `Yesterday there were 850 córdobas left in Banpro` |
| `There were/was <X> <M> in <Account>` | `Yesterday there were 300 euros in the savings account` |
| `<X> <M> was/were left in <Account>` | `Yesterday 45 dollars were left in Chase` |
| `In <Account> there were/was <X> <M>` | `Yesterday in Banpro there were 850 córdobas` |
| `I had <X> <M> in <Account>` | `Yesterday I had 100 dollars in Chase` |

`I have 100 dollars` / `Yesterday I had 900 dollars` sin cuenta → `null`.

Una frase en presente **con** ancla (`Hoy en Banpro quedan 850 córdobas`, `Hoy la Chase tiene 900 dólares`) se acepta cuando `hoy` es válido: el ancla nombra el día del corte.

## 4. Moneda ausente

Si falta la moneda, el lector devuelve `null`. Nunca se adivina: un libro de dos monedas no puede conciliar un saldo sin código. `La Chase tiene 1.200`, `Chase has 1,200`, `En Banpro quedan 850`, `Ayer la Chase tenía 900` y `Yesterday Chase had 900` salen `null`.

## 5. Separadores, números hablados y monedas

Misma disciplina que en la tajada 1.

| Idioma | Miles | Decimal | Válido | Cruzado → `null` |
|---|---|---|---|---|
| `es` | `.` en grupos de 3 | `,` | `1.200`, `36,5`, `1.200,50` | `1,200`, `36.5`, `3,650` |
| `en` | `,` en grupos de 3 | `.` | `1,200`, `36.5`, `1,200.50` | `1.200`, `36,5`, `3.650` |

Un token con la agrupación de miles del **otro** idioma se rechaza aunque pudiera leerse como decimal.

Números hablados de 0 a millones, en ambos idiomas: `cien`, `doscientos`, `mil doscientos`, `un millón`, `one hundred`, `one thousand two hundred`, `one million`. Decimales hablados: `punto` / `coma` (`es`); `point` (`en`). En español se admite el enlace `de` de `un millón de dólares`.

Yuxtaposición inglesa `1–9` + decena redonda (`three sixty`, `four eighty`) → `null`: puede oírse como ciento (`360`) o como dinero con centavos (`3.60`).

| Formas aceptadas | Código |
|---|---|
| `dólar(es)`, `dollar(s)`, `dólares estadounidenses`, `US dollars`, `USD` | `USD` |
| `córdoba(s)`, `cordoba(s)`, `NIO` | `NIO` |
| `euro(s)`, `EUR` | `EUR` |
| `colón` / `colon`, `colones`, `CRC` | `CRC` |
| `pesos mexicanos`, `Mexican pesos`, `MXN` | `MXN` |
| `libra(s)`, `pound(s)`, `GBP` | `GBP` |
| `dólares canadienses`, `Canadian dollars`, `CAD` | `CAD` |
| `quetzal(es)`, `GTQ` | `GTQ` |
| `lempira(s)`, `HNL` | `HNL` |
| `real(es)`, `reais`, `BRL` | `BRL` |
| `yen`, `yenes`, `JPY` | `JPY` |
| `pesos colombianos` / `Colombian pesos`, `COP` | `COP` |
| `pesos argentinos` / `Argentine pesos`, `ARS` | `ARS` |
| otros ISO 4217 de tres letras (`PEN`, `CHF`, …) | el mismo código |

Decisiones declaradas:

- `dólares` / `dollars` a secas → `USD`. El dólar canadiense exige `canadienses` / `Canadian`.
- `córdobas` se acepta en ambos idiomas: los ejemplos en inglés usan `córdobas`.
- **`pesos` / `peso` a secas → `null`**: ambiguo entre MXN, COP, ARS y otras.
- **`$` / `€` / `£` / `¥` desnudos → `null`**.
- `dollars` con `idioma: 'es'` y `dólares` con `idioma: 'en'` salen `null`.

## 6. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`. Las doce clases v1 siguen vigentes **sin ancla y con ancla**. Las clases 13–18 son de la tajada 2.

1. **Verbo de movimiento en vez de tenencia.** `Puse 100 dólares en la Chase`, `Saqué 50 dólares de Banpro`, `Deposité 200 dólares en Banpro`, `Retiré 50 córdobas de la Chase`, `I deposited 100 dollars in Chase`, `I withdrew 50 dollars from Banpro`, `I put 100 dollars in Chase`. Con ancla: `El lunes puse 100 dólares en la Chase`, `Ayer saqué 50 dólares de Banpro`, `Yesterday I deposited 100 dollars in Chase`.
2. **Falta la moneda.** `La Chase tiene 1.200`, `Chase has 1,200`, `En Banpro quedan 850`. Con ancla: `Ayer la Chase tenía 900`, `Yesterday Chase had 900`.
3. **Sin verbo de tenencia.** `La Chase 1.200 dólares`, `Banpro: 850 córdobas`, `Chase 1,200 dollars`.
4. **Monto sin cuenta.** `Tengo 100 dólares`, `Me quedan 50 córdobas`, `I have 100 dollars`, `I have 50 córdobas left`. Con ancla: `Ayer tenía 900 dólares`, `Yesterday I had 900 dollars`.
5. **Dos cuentas o dos montos.** `La Chase tiene 1.200 dólares y Banpro tiene 850 córdobas`, `La Chase y Banpro tienen 1.200 dólares`, `La Chase tiene 1.200 dólares y 500 córdobas`, `Chase has 1,200 dollars and 300 euros`. Con ancla: `Ayer la Chase tenía 900 dólares y Banpro tenía 500 córdobas`.
6. **Aproximaciones y rangos.** `La Chase tiene como 1.200 dólares`, `En Banpro quedan unos 850 córdobas`, `Chase has about 300 dollars`, `La Chase tiene entre 100 y 200 dólares`, `La Chase tiene 100 o 200 dólares`, `Chase has around 1,200 dollars`. Con ancla: `Ayer la Chase tenía como 900 dólares`, `La semana pasada en Banpro quedaban unos 20.000 córdobas`, `Yesterday Chase had about 900 dollars`.
7. **Fechas, horas, duraciones, frecuencias o cambios de moneda** (v1, llamada **sin** `hoy`). `Ayer la Chase tenía 1.200 dólares`, `Hoy en Banpro quedan 850 córdobas`, `La Chase tiene 1.200 dólares a las 3 pm`, `En Banpro quedan 850 córdobas cada mes`, `La Chase tiene 1.200 dólares por dos semanas`, `Cambié 100 dólares por 3.650 córdobas en Banpro`, `Yesterday Chase had 1,200 dollars`. Con `hoy` válido, un ancla pura de la §2 sí se resuelve; horas, duraciones, frecuencias y cambios siguen en `null` aunque haya ancla: `Ayer la Chase tenía 900 dólares a las 3 pm`, `Ayer en Banpro quedaban 850 córdobas cada mes`, `Ayer la Chase tenía 900 dólares por dos semanas`, `Ayer cambié 100 dólares por 3.650 córdobas en Banpro`.
8. **Saldo negativo o deuda.** `Le debo 100 dólares a la Visa`, `Debo 500 córdobas en Banpro`, `I owe 100 dollars on Visa`, `La Chase tiene -100 dólares`, `Chase has -50 dollars`. Con ancla: `Ayer le debo 100 dólares a la Visa`, `El 5 de diciembre debía 100 dólares a la Visa`, `Ayer la Chase tenía -100 dólares`, `Yesterday I owed 100 dollars on Visa`.
9. **Nombre o símbolo ambiguo.** `La Chase tiene 100 pesos`, `Chase has $1,200`, `En Banpro quedan €300`. Con ancla: `Ayer la Chase tenía 100 pesos`, `Yesterday Chase had $900`.
10. **Residuo no consumido.** `La Chase tiene 1.200 dólares para el alquiler`, `Chase has 1,200 dollars for rent`, `En Banpro quedan 850 córdobas disponibles en sucursal`. Con ancla: `Ayer la Chase tenía 900 dólares para el alquiler`, `Yesterday Chase had 900 dollars for rent`.
11. **Cruce de lengua o separador cruzado.** `La Chase tiene 1,200 dólares` (`es`), `Chase has 1.200 dollars` (`en`), frase española con `idioma: 'en'`, frase inglesa con `idioma: 'es'`. Con ancla: `Ayer la Chase tenía 1,200 dólares` (`es`), `Yesterday Chase had 1.200 dollars` (`en`).
12. **Vacío, basura, idioma inválido, monto ausente o cuenta inválida.** `""`, `"   "`, `hola`, `idioma = 'fr'`, `Eso tiene 100 dólares`, `123 tiene 100 dólares`, `La Chase tiene dólares`.
13. **Futuro · ancla o tiempo verbal.** `Mañana la Chase tendrá 900 dólares`, `El mes que viene tendré 300 dólares en Banpro`, `La semana que viene la Chase tendrá 900 dólares`, `Tomorrow Chase will have 900 dollars`, `Next month Banpro will have 300 dollars`, `El 25 de diciembre de 2026 la Chase tenía 900 dólares` (con `hoy = 2026-12-19`).
14. **Ancla vaga o irresoluble.** `Hace tiempo la Chase tenía 900 dólares`, `Antes Banpro tenía 20.000 córdobas`, `Long ago Chase had 900 dollars`, `Previously Chase had 900 dollars`, `El otro día la Chase tenía 900 dólares`.
15. **Dos anclas o dos saldos.** `Ayer el 5 de diciembre la Chase tenía 900 dólares`, `El 5 de diciembre la Chase tenía 900 dólares ayer`, `Yesterday Chase had 900 dollars on December 5`, `Ayer la Chase tenía 900 dólares y Banpro tenía 500 córdobas`.
16. **Ancla sin `hoy` o con `hoy` inválido.** `Ayer la Chase tenía 900 dólares` sin `hoy` → `null`; con `hoy = '2026-02-30'` → `null`; con `hoy = 'not-a-date'` → `null`. Un `hoy` inválido también anula una frase v1 sin ancla.
17. **Pasado sin ancla.** `La Chase tenía 900 dólares`, `Chase had 900 dollars`, `En Banpro quedaban 850 córdobas`, `There were 850 córdobas left in Banpro`.
18. **Día de semana desnudo.** `El lunes la Chase tenía 900 dólares`, `Monday Chase had 900 dollars`, `La Chase tenía 900 dólares el lunes`.

## 7. Archivos

- `grok/saldos/index.ts` — boca pública
- `grok/saldos/leerSaldo.ts` — lector y reexportación de tipos
- `grok/saldos/tipos.ts` — `Idioma`, `CodigoMoneda`, `ResultadoSaldo` (incluye `fecha`)
- `grok/saldos/normalizar.ts` — pliegue de dictado y tokens
- `grok/saldos/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/saldos/monedas.ts` — tabla ISO y rechazo de `pesos` / `$`
- `grok/saldos/decimal.ts` — decimal exacto no negativo
- `grok/saldos/cuentas.ts` — normalización del nombre de cuenta
- `grok/saldos/calendario.ts` — aritmética civil gregoriana pura
- `grok/saldos/anclas.ts` — anclas de cláusula y resolución contra `hoy`
- `grok/saldos/saldos.test.ts` — batería v1 `node:test` (25 casos; solo cambia el helper `saldo`)
- `grok/saldos/saldos.v2.test.ts` — batería v2 `node:test`
- `grok/saldos/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/saldos/`:

```
 grok/saldos/LEEME.md          | 392 +++++++++++++++++++++++++++++
 grok/saldos/anclas.ts         | 449 +++++++++++++++++++++++++++++++++
 grok/saldos/calendario.ts     | 127 ++++++++++
 grok/saldos/cuentas.ts        | 101 ++++++++
 grok/saldos/decimal.ts        |  31 +++
 grok/saldos/index.ts          |   2 +
 grok/saldos/leerSaldo.ts      | 399 +++++++++++++++++++++++++++++
 grok/saldos/monedas.ts        | 201 +++++++++++++++
 grok/saldos/normalizar.ts     |  37 +++
 grok/saldos/numeros.ts        | 567 ++++++++++++++++++++++++++++++++++++++++++
 grok/saldos/saldos.test.ts    | 253 +++++++++++++++++++
 grok/saldos/saldos.v2.test.ts | 317 +++++++++++++++++++++++
 grok/saldos/tipos.ts          |  25 ++
 13 files changed, 2901 insertions(+)
```

## 8. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/saldos/*.test.ts"
```

```
▶ formas puras · español
  ✔ ejemplos del encargo · tiene / quedan / hay / invertido (4.533691ms)
  ✔ cuenta con / tengo con cuenta nombrada (0.601623ms)
✔ formas puras · español (5.817929ms)
▶ formas puras · inglés
  ✔ ejemplos del encargo · has / there / left / in (1.311462ms)
  ✔ there sin left, in-account, I have con cuenta (0.396165ms)
✔ formas puras · inglés (1.887764ms)
▶ saldo cero
  ✔ cero / zero / 0 es un saldo válido (0.265688ms)
✔ saldo cero (0.343156ms)
▶ normalización de cuenta
  ✔ artículos, posesivos, cuenta de, account (0.47129ms)
✔ normalización de cuenta (0.683577ms)
▶ números hablados y separadores
  ✔ español · palabras y decimales hablados (0.766558ms)
  ✔ inglés · palabras y point (0.368729ms)
  ✔ millones hablados y códigos ISO (0.324402ms)
✔ números hablados y separadores (1.713105ms)
▶ censo de ambigüedad · cada clase → null
  ✔ 1 · verbo de movimiento (0.349646ms)
  ✔ 2 · falta la moneda (0.217058ms)
  ✔ 3 · sin verbo de tenencia (0.163361ms)
  ✔ 4 · monto sin cuenta (0.140777ms)
  ✔ 5 · dos cuentas o dos montos (0.316168ms)
  ✔ 6 · aproximaciones y rangos (0.154343ms)
  ✔ 7 · fechas, horas, duraciones, frecuencias o cambios (0.136023ms)
  ✔ 8 · saldo negativo o deuda (0.099796ms)
  ✔ 9 · moneda o símbolo ambiguo (0.178126ms)
  ✔ 10 · residuo no consumido (0.159346ms)
  ✔ 11 · cruce de lengua y separador cruzado (0.155341ms)
  ✔ 12 · vacío, basura, idioma inválido, cuenta inválida (0.174635ms)
✔ censo de ambigüedad · cada clase → null (3.731239ms)
▶ bordes de números y monedas
  ✔ yuxtaposición inglesa 1–9 + decena redonda → null (0.108998ms)
  ✔ dólares bajo en y dollars bajo es → null (0.06103ms)
✔ bordes de números y monedas (0.224823ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.715828ms)
  ✔ la misma entrada produce la misma salida (0.170523ms)
✔ pureza y determinismo (0.948386ms)
▶ v2 · fechas nombradas
  ✔ español · ancla al inicio y al final, con y sin año (5.643543ms)
  ✔ inglés · ancla al inicio y al final, ordinal y año (1.519165ms)
  ✔ año implícito · rollover si el día aún no llegó (0.371896ms)
  ✔ 29 de febrero · validez de bisiesto (0.43885ms)
  ✔ fecha inválida o futura con año explícito → null (0.198676ms)
✔ v2 · fechas nombradas (9.037774ms)
▶ v2 · anclas relativas
  ✔ hoy / today / ayer / yesterday / anteayer (0.678681ms)
  ✔ la semana pasada / last week · domingo de la semana lunes–domingo anterior (0.572786ms)
  ✔ el mes pasado / last month · último día del mes anterior, incluido febrero bisiesto (0.571133ms)
  ✔ el año pasado / last year · 31 de diciembre del año anterior (0.437597ms)
✔ v2 · anclas relativas (2.695634ms)
▶ v2 · verbos de tenencia en pasado
  ✔ español · tenía / quedaban / quedaba / había / contaba con / tenía en (0.736168ms)
  ✔ inglés · had / was left / were left / there was/were (0.382396ms)
✔ v2 · verbos de tenencia en pasado (3.01875ms)
▶ v2 · frases v1 con hoy siguen sin ancla
  ✔ presente sin ancla · fecha null aunque venga hoy (0.47289ms)
✔ v2 · frases v1 con hoy siguen sin ancla (0.536671ms)
▶ v2 · censo de ambigüedad
  ✔ futuro · ancla o tiempo verbal → null (0.274339ms)
  ✔ ancla vaga o irresoluble → null (0.098487ms)
  ✔ dos anclas o dos saldos → null (0.163176ms)
  ✔ ancla sin hoy o con hoy inválido → null (0.154128ms)
  ✔ toque v2 · ancla sin hoy no lee reloj y sale null (0.131411ms)
  ✔ pasado sin ancla → null (0.128193ms)
  ✔ día de semana desnudo → null (0.066182ms)
  ✔ vallas v1 con ancla presente → null (0.549758ms)
✔ v2 · censo de ambigüedad (1.718976ms)
▶ v2 · pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.759618ms)
  ✔ toque v2 · ningún archivo de lectura usa reloj del sistema (0.682086ms)
  ✔ la misma entrada con hoy produce la misma salida (0.222164ms)
✔ v2 · pureza y determinismo (1.763444ms)
ℹ tests 48
ℹ suites 14
ℹ pass 48
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 184.917156
```
