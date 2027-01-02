# Saldos de cuenta dictados · `grok/saldos`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como el saldo actual de **una** cuenta. Si la frase es un saldo limpio —cuenta nombrada, verbo de tenencia, cantidad y moneda— devuelve `{ cuenta, cantidad, moneda }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se extrae un saldo de dentro de una oración y nunca se resuelve el nombre contra el libro mayor.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números y monedas vive entero dentro de `grok/saldos/`, con la misma disciplina de `grok/cifras` y `grok/cambio`.

## 1. Boca pública y forma del resultado

```ts
export type Idioma = 'es' | 'en';
export type CodigoMoneda = string;

export type ResultadoSaldo = {
  cuenta: string;
  cantidad: number;
  moneda: CodigoMoneda;
};

leerSaldo(frase: string, idioma: Idioma): ResultadoSaldo | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`para el alquiler`, `for rent`, `disponibles en sucursal`) produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `cantidad` es finita y `>= 0`.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- No hay reloj, no hay estado y no hay escrituras.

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

## 2. Verbos de tenencia y patrones

El verbo de tenencia es obligatorio. Sin él no hay saldo hablado.

### Español (`es`)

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

**Decisión sobre `tengo`.** `Tengo <X> <M> en <Cuenta>` y `En <Cuenta> tengo <X> <M>` entran porque la cuenta va nombrada. `Tengo 100 dólares` sin cuenta es tenencia personal, no saldo de cuenta, y sale `null`.

### Inglés (`en`)

| Patrón | Ejemplo |
|---|---|
| `<Account> has <X> <M>` | `Chase has 1,200 dollars` |
| `There are/is <X> <M> left in <Account>` | `There are 850 córdobas left in Banpro` |
| `There are/is <X> <M> in <Account>` | `There are 300 euros in the savings account` |
| `<X> <M> is/are left in <Account>` | `45 dollars are left in Chase` |
| `In <Account> there are/is <X> <M>` | `In Banpro there are 850 córdobas` |
| `In <Account> there are/is <X> <M> left` | `In Chase there is 1 dollar left` |
| `I have <X> <M> in <Account>` | `I have 100 dollars in Chase` |

`I have 100 dollars` sin cuenta sale `null`.

## 3. Moneda ausente

Si falta la moneda, el lector devuelve `null`. Nunca se adivina: un libro de dos monedas no puede conciliar un saldo sin código. `La Chase tiene 1.200`, `Chase has 1,200` y `En Banpro quedan 850` salen `null`.

## 4. Separadores, números hablados y monedas

Misma disciplina que `grok/cambio`.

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

## 5. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Verbo de movimiento en vez de tenencia.** `Puse 100 dólares en la Chase`, `Saqué 50 dólares de Banpro`, `Deposité 200 dólares en Banpro`, `Retiré 50 córdobas de la Chase`, `I deposited 100 dollars in Chase`, `I withdrew 50 dollars from Banpro`, `I put 100 dollars in Chase`.
2. **Falta la moneda.** `La Chase tiene 1.200`, `Chase has 1,200`, `En Banpro quedan 850`.
3. **Sin verbo de tenencia.** `La Chase 1.200 dólares`, `Banpro: 850 córdobas`, `Chase 1,200 dollars`.
4. **Monto sin cuenta.** `Tengo 100 dólares`, `Me quedan 50 córdobas`, `I have 100 dollars`, `I have 50 córdobas left`.
5. **Dos cuentas o dos montos.** `La Chase tiene 1.200 dólares y Banpro tiene 850 córdobas`, `La Chase y Banpro tienen 1.200 dólares`, `La Chase tiene 1.200 dólares y 500 córdobas`, `Chase has 1,200 dollars and 300 euros`.
6. **Aproximaciones y rangos.** `La Chase tiene como 1.200 dólares`, `En Banpro quedan unos 850 córdobas`, `Chase has about 300 dollars`, `La Chase tiene entre 100 y 200 dólares`, `La Chase tiene 100 o 200 dólares`, `Chase has around 1,200 dollars`.
7. **Fechas, horas, duraciones, frecuencias o cambios de moneda.** `Ayer la Chase tenía 1.200 dólares`, `Hoy en Banpro quedan 850 córdobas`, `La Chase tiene 1.200 dólares a las 3 pm`, `En Banpro quedan 850 córdobas cada mes`, `La Chase tiene 1.200 dólares por dos semanas`, `Cambié 100 dólares por 3.650 córdobas en Banpro`, `Yesterday Chase had 1,200 dollars`.
8. **Saldo negativo o deuda.** `Le debo 100 dólares a la Visa`, `Debo 500 córdobas en Banpro`, `I owe 100 dollars on Visa`, `La Chase tiene -100 dólares`, `Chase has -50 dollars`.
9. **Nombre o símbolo ambiguo.** `La Chase tiene 100 pesos`, `Chase has $1,200`, `En Banpro quedan €300`.
10. **Residuo no consumido.** `La Chase tiene 1.200 dólares para el alquiler`, `Chase has 1,200 dollars for rent`, `En Banpro quedan 850 córdobas disponibles en sucursal`.
11. **Cruce de lengua o separador cruzado.** `La Chase tiene 1,200 dólares` (`es`), `Chase has 1.200 dollars` (`en`), frase española con `idioma: 'en'`, frase inglesa con `idioma: 'es'`.
12. **Vacío, basura, idioma inválido, monto ausente o cuenta inválida.** `""`, `"   "`, `hola`, `idioma = 'fr'`, `Eso tiene 100 dólares`, `123 tiene 100 dólares`, `La Chase tiene dólares`.

## 6. Archivos creados

- `grok/saldos/index.ts` — boca pública
- `grok/saldos/leerSaldo.ts` — lector y reexportación de tipos
- `grok/saldos/tipos.ts` — `Idioma`, `CodigoMoneda`, `ResultadoSaldo`
- `grok/saldos/normalizar.ts` — pliegue de dictado y tokens
- `grok/saldos/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/saldos/monedas.ts` — tabla ISO y rechazo de `pesos` / `$`
- `grok/saldos/decimal.ts` — decimal exacto no negativo
- `grok/saldos/cuentas.ts` — normalización del nombre de cuenta
- `grok/saldos/saldos.test.ts` — batería `node:test`
- `grok/saldos/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/saldos/`:

```
 grok/saldos/LEEME.md       | 233 +++++++++++++++++++
 grok/saldos/cuentas.ts     | 101 ++++++++
 grok/saldos/decimal.ts     |  31 +++
 grok/saldos/index.ts       |   2 +
 grok/saldos/leerSaldo.ts   | 318 +++++++++++++++++++++++++
 grok/saldos/monedas.ts     | 201 ++++++++++++++++
 grok/saldos/normalizar.ts  |  37 +++
 grok/saldos/numeros.ts     | 567 +++++++++++++++++++++++++++++++++++++++++++++
 grok/saldos/saldos.test.ts | 252 ++++++++++++++++++++
 grok/saldos/tipos.ts       |  22 ++
 10 files changed, 1764 insertions(+)
```

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/saldos/*.test.ts"
```

```
▶ formas puras · español
  ✔ ejemplos del encargo · tiene / quedan / hay / invertido (3.994405ms)
  ✔ cuenta con / tengo con cuenta nombrada (0.515493ms)
✔ formas puras · español (5.205899ms)
▶ formas puras · inglés
  ✔ ejemplos del encargo · has / there / left / in (0.909348ms)
  ✔ there sin left, in-account, I have con cuenta (0.346461ms)
✔ formas puras · inglés (1.40052ms)
▶ saldo cero
  ✔ cero / zero / 0 es un saldo válido (0.236483ms)
✔ saldo cero (0.31365ms)
▶ normalización de cuenta
  ✔ artículos, posesivos, cuenta de, account (0.396911ms)
✔ normalización de cuenta (0.61578ms)
▶ números hablados y separadores
  ✔ español · palabras y decimales hablados (0.757406ms)
  ✔ inglés · palabras y point (0.296927ms)
  ✔ millones hablados y códigos ISO (0.305752ms)
✔ números hablados y separadores (1.64673ms)
▶ censo de ambigüedad · cada clase → null
  ✔ 1 · verbo de movimiento (0.287919ms)
  ✔ 2 · falta la moneda (0.145ms)
  ✔ 3 · sin verbo de tenencia (0.090332ms)
  ✔ 4 · monto sin cuenta (0.180995ms)
  ✔ 5 · dos cuentas o dos montos (0.160074ms)
  ✔ 6 · aproximaciones y rangos (0.093589ms)
  ✔ 7 · fechas, horas, duraciones, frecuencias o cambios (0.103566ms)
  ✔ 8 · saldo negativo o deuda (0.074845ms)
  ✔ 9 · moneda o símbolo ambiguo (0.165759ms)
  ✔ 10 · residuo no consumido (0.148902ms)
  ✔ 11 · cruce de lengua y separador cruzado (0.953875ms)
  ✔ 12 · vacío, basura, idioma inválido, cuenta inválida (0.216768ms)
✔ censo de ambigüedad · cada clase → null (2.860153ms)
▶ bordes de números y monedas
  ✔ yuxtaposición inglesa 1–9 + decena redonda → null (0.113872ms)
  ✔ dólares bajo en y dollars bajo es → null (0.056236ms)
✔ bordes de números y monedas (0.228456ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.528045ms)
  ✔ la misma entrada produce la misma salida (0.150892ms)
✔ pureza y determinismo (0.741052ms)
ℹ tests 25
ℹ suites 8
ℹ pass 25
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 143.014473
```
