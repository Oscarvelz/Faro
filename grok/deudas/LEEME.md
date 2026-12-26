# Deudas presentes dictadas · `grok/deudas`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **una** deuda presente: o el hablante debe, o alguien le debe al hablante. Si la frase es una deuda limpia —verbo de deuda en presente, cantidad estrictamente positiva y moneda nombrada— devuelve `{ direccion, sujeto, cantidad, moneda }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se extrae una deuda de dentro de una oración y nunca se resuelve el sujeto contra el libro mayor ni contra contactos.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas y sujetos vive entero dentro de `grok/deudas/`, con la misma disciplina de `grok/cifras`, `grok/cambio` y `grok/saldos`. No hay reloj, no hay `Math.random` y no hay escrituras.

## 1. Boca pública y forma del resultado

```ts
export type Idioma = 'es' | 'en';
export type DireccionDeuda = 'debo' | 'me_deben';
export type CodigoMoneda = string;

export type ResultadoDeuda = {
  direccion: DireccionDeuda;
  sujeto: string | null;
  cantidad: number;
  moneda: CodigoMoneda;
};

leerDeuda(frase: string, idioma: Idioma): ResultadoDeuda | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`desde enero`, `por la cena`, `for groceries`) produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `direccion` es `'debo'` cuando el hablante debe, y `'me_deben'` cuando le deben al hablante.
- `cantidad` es finita y **estrictamente `> 0`**. Deber `0` no es una deuda activa: `Debo 0 dólares en la Visa`, `Carlos me debe 0 dólares` e `I owe 0 dollars on the Visa` salen `null`. Los negativos también salen `null`.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `sujeto` es el acreedor, el deudor, la tarjeta o la cuenta, ya normalizado; o `null` si la frase no nombra a la contraparte.
- No hay reloj, no hay estado y no hay escrituras.

### Normalización de `sujeto`

Los tokens del sujeto se pliegan igual que el resto del dictado: minúsculas, sin diacríticos, espacios colapsados. Luego:

1. Se quitan, de forma repetida, artículos y posesivos al frente: `la`, `el`, `los`, `las`, `mi`, `mis`, `un`, `una`, `the`, `my`, `a`, `an`, `our`.
2. Envoltorios de tarjeta o cuenta se quitan **solo** si queda un nombre propio: `tarjeta` / `tarjeta de` / `cuenta de` en español; sufijo `card` / `account` en inglés.
3. Si el resto es un tipo genérico (`credito`, `credit`), se conserva el envoltorio: `tarjeta de credito`, `credit card`.

| Dictado | `sujeto` |
|---|---|
| `la Visa` | `visa` |
| `the Visa` | `visa` |
| `mi tarjeta Visa` | `visa` |
| `my Visa card` | `visa` |
| `mi tarjeta Banpro` | `banpro` |
| `mi cuenta de Banpro` | `banpro` |
| `Carlos` | `carlos` |
| `mi hermano` | `hermano` |
| `my brother` | `brother` |
| `Ana María` | `ana maria` |
| `la tarjeta de credito` | `tarjeta de credito` |
| `the credit card` | `credit card` |

Un nombre vacío, un número suelto, la palabra `tarjeta` / `card` / `cuenta` / `account` a secas, o un pronombre (`eso`, `it`, `alguien`, `someone`) produce `null`. Este lector **no** casa el nombre con las cuentas del libro ni con una agenda de contactos.

### Regla de la cantidad

`cantidad` tiene que ser finita y `> 0`. El cero (`0`, `cero`, `zero`) y los negativos (`-100`, `-50`) salen `null`: una deuda de cero ya no está activa, y este lector no registra saldos a favor por signo negativo.

## 2. Verbos de deuda en presente y patrones

Solo entran verbos de deuda en **presente**: `debo`, `debe`, `deben` (`es`); `owe`, `owes` (`en`). El verbo es obligatorio. Sin él no hay deuda hablada.

### Español (`es`)

Dirección `'debo'`:

| Patrón | Ejemplo | `sujeto` |
|---|---|---|
| `Debo <X> <M>` | `Debo 300 dólares` | `null` |
| `Debo <X> <M> en <Sujeto>` | `Debo 1.200 dólares en la Visa` | `visa` |
| `Debo <X> <M> en <Sujeto>` | `Debo 500 córdobas en mi tarjeta Banpro` | `banpro` |
| `En <Sujeto> debo <X> <M>` | `En la Visa debo 1.200 dólares` | `visa` |
| `Le debo <X> <M> a <Sujeto>` | `Le debo 300 dólares a Carlos` | `carlos` |
| `Debo <X> <M> a <Sujeto>` | `Debo 200 euros a mi hermano` | `hermano` |
| `Le debo <X> <M> a <Sujeto>` | `Le debo 100 dólares a la Visa` | `visa` |
| `A <Sujeto> le debo <X> <M>` | `A Carlos le debo 300 dólares` | `carlos` |
| `Yo debo …` / `Yo le debo …` | `Yo debo 300 dólares` | `null` |

Dirección `'me_deben'`:

| Patrón | Ejemplo | `sujeto` |
|---|---|---|
| `<Sujeto> me debe <X> <M>` | `Carlos me debe 300 dólares` | `carlos` |
| `<Sujeto> me debe <X> <M>` | `Mi hermano me debe cien dólares` | `hermano` |
| `<Sujeto> me debe <X> <M>` | `Ana María me debe 1.500 córdobas` | `ana maria` |
| `Me debe <X> <M> <Sujeto>` | `Me debe 300 dólares Carlos` | `carlos` |
| `Me deben <X> <M>` | `Me deben 300 dólares` | `null` |

### Inglés (`en`)

Dirección `'debo'`:

| Patrón | Ejemplo | `sujeto` |
|---|---|---|
| `I owe <X> <M>` | `I owe 300 dollars` | `null` |
| `I owe <X> <M> on <Subject>` | `I owe 200 dollars on the Visa` | `visa` |
| `I owe <X> <M> to <Subject>` | `I owe 300 dollars to Carlos` | `carlos` |
| `I owe <X> <M> on <Subject>` | `I owe 150 euros on my Chase card` | `chase` |
| `I owe <Subject> <X> <M>` | `I owe Carlos 300 dollars` | `carlos` |
| `I owe <Subject> <X> <M>` | `I owe my brother one hundred dollars` | `brother` |
| `On <Subject> I owe <X> <M>` | `On the Visa I owe 200 dollars` | `visa` |

Dirección `'me_deben'`:

| Patrón | Ejemplo | `sujeto` |
|---|---|---|
| `<Subject> owes me <X> <M>` | `Carlos owes me 300 dollars` | `carlos` |
| `<Subject> owes me <X> <M>` | `My brother owes me one hundred dollars` | `brother` |

## 3. Dos fallos de diseño declarados

### (a) Sujeto ausente → `sujeto: null`

Cuando la frase dice una deuda limpia **sin nombrar** acreedor ni deudor, la deuda existe igual. El lector devuelve la lectura con `sujeto: null`:

- `Debo 300 dólares` → `{ direccion: 'debo', sujeto: null, cantidad: 300, moneda: 'USD' }`
- `I owe 300 dollars` → `{ direccion: 'debo', sujeto: null, cantidad: 300, moneda: 'USD' }`
- `Me deben 300 dólares` → `{ direccion: 'me_deben', sujeto: null, cantidad: 300, moneda: 'USD' }`

**Pronombres vagos.** La regla limpia es rechazar el referente que la frase ya marcó y no nombró:

- `Le debo 300 dólares` → `null`. El clítico `le` apunta a un acreedor concreto que no se dijo. No es lo mismo que `Debo 300 dólares`, donde no hay marca de contraparte.
- `Alguien me debe 300 dólares` → `null`. `alguien` es un pronombre, no un deudor.
- `Someone owes me 300 dollars` → `null`. `someone` es un pronombre, no un deudor.

`Me deben 300 dólares` sí entra, con `sujeto: null`: el plural impersonal no marca un referente concreto, solo dice que la deuda existe del lado de quien habla.

### (b) Pasado o deuda ya pagada → `null`

Este lector solo captura deuda **activa en presente** (`debo`, `debe`, `deben`, `owe`, `owes`). El pasado (`debía`, `owed`) describe un corte anterior, no una deuda vigente. Una frase de pago (`Ya le pagué 300 dólares a Carlos`) describe un movimiento ya hecho, no un saldo de deuda. Devolver cualquiera de las dos como deuda actual mezclaría un hecho cerrado con el presente.

Por eso salen `null`:

- `Debía 300 dólares`
- `Le debía 300 dólares a Carlos`
- `Carlos me debía 300 dólares`
- `I owed 200 dollars`
- `Carlos owed me 300 dollars`
- `Ya le pagué 300 dólares a Carlos`

## 4. Separadores, números hablados y monedas

Misma disciplina que `grok/cifras`, `grok/cambio` y `grok/saldos`.

| Idioma | Miles | Decimal | Válido | Cruzado → `null` |
|---|---|---|---|---|
| `es` | `.` en grupos de 3 | `,` | `1.200`, `36,5`, `1.200,50` | `1,200`, `36.5`, `3,650` |
| `en` | `,` en grupos de 3 | `.` | `1,200`, `36.5`, `1,200.50` | `1.200`, `36,5`, `3.650` |

Un token con la agrupación de miles del **otro** idioma se rechaza aunque pudiera leerse como decimal.

Números hablados de 0 a millones, en ambos idiomas: `cien`, `mil doscientos`, `un millón`, `one hundred`, `one thousand two hundred`, `one million`. Decimales hablados: `punto` / `coma` (`es`); `point` (`en`). En español se admite el enlace `de` de `un millón de dólares`.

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

- Si falta la moneda, `null`. Nunca se adivina: un libro de dos monedas no puede conciliar una deuda sin código. `Debo 300`, `Le debo 300 a Carlos`, `Mi hermano me debe cien`, `Carlos owes me 300` e `I owe 200 on the Visa` salen `null`.
- `dólares` / `dollars` a secas → `USD`. El dólar canadiense exige `canadienses` / `Canadian`.
- `córdobas` se acepta en ambos idiomas.
- **`pesos` / `peso` a secas → `null`**: ambiguo entre MXN, COP, ARS y otras.
- **`$` / `€` / `£` / `¥` desnudos → `null`**.
- `dollars` con `idioma: 'es'` y `dólares` con `idioma: 'en'` salen `null`.

## 5. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Verbo de tenencia en vez de verbo de deuda (frontera con `grok/saldos/`).** `La Chase tiene 1.200 dólares`, `En Banpro quedan 850 córdobas`, `Chase has 1,200 dollars`. Esas frases son saldos de cuenta, no deudas. El límite es el verbo: `tiene` / `quedan` / `has` pertenecen a `grok/saldos/`; `debo` / `debe` / `deben` / `owe` / `owes` pertenecen a este lector.
2. **Verbo de movimiento o pago en vez de verbo de deuda.** `Puse 100 dólares en la Visa`, `Le pagué 50 dólares a Carlos`, `Aboné 200 córdobas a la Visa`, `Saqué 50 dólares de Banpro`, `I paid Carlos 50 dollars`, `I deposited 100 dollars on Visa`.
3. **Pasado o deuda ya pagada.** `Debía 300 dólares`, `Le debía 300 dólares a Carlos`, `Carlos me debía 300 dólares`, `I owed 200 dollars`, `Carlos owed me 300 dollars`.
4. **Deuda sin cantidad.** `Le debo a Carlos`, `Debo en la Visa`, `Carlos me debe`, `I owe Carlos`, `Carlos owes me`.
5. **Falta la moneda.** `Debo 300`, `Le debo 300 a Carlos`, `Mi hermano me debe cien`, `Carlos owes me 300`, `I owe 200 on the Visa`.
6. **Dos deudas, dos sujetos o dos montos en una frase.** `Le debo 300 dólares a Carlos y 200 dólares a Ana`, `Carlos y Ana me deben 300 dólares`, `Debo 300 dólares y 500 córdobas en la Visa`, `I owe Carlos 300 dollars and Ana 200 dollars`.
7. **Aproximaciones y rangos.** `Debo como 300 dólares en la Visa`, `Carlos me debe unos 300 dólares`, `I owe about 200 dollars on the Visa`, `Debo entre 100 y 200 dólares en la Visa`, `Debo 100 o 200 dólares en la Visa`.
8. **Cantidad cero o negativa.** `Debo 0 dólares en la Visa`, `Debo -100 dólares en la Visa`, `Carlos me debe 0 dólares`, `I owe 0 dollars on the Visa`, `I owe -50 dollars to Carlos`.
9. **Nombre de moneda ambiguo o símbolo desnudo.** `Debo 300 pesos en la Visa`, `I owe $200 on the Visa`, `Carlos me debe €100`.
10. **Fechas, horas, duraciones, frecuencias o cambios de moneda mezclados.** `Ayer debía 300 dólares`, `Hoy debo 300 dólares en la Visa`, `Debo 300 dólares en la Visa cada mes`, `Debo 300 dólares en la Visa a las 3 pm`, `Cambié 100 dólares por 3.650 córdobas`, `Yesterday I owed 200 dollars`.
11. **Residuo no consumido.** `Debo 300 dólares en la Visa desde enero`, `Le debo 300 dólares a Carlos por la cena`, `I owe 200 dollars on the Visa for groceries`.
12. **Cruce de lengua, separador cruzado, vacío, idioma inválido o deuda de terceros.** `Debo 1,200 dólares en la Visa` (`es`), `I owe 1.200 dollars on the Visa` (`en`), frase española con `idioma: 'en'`, frase inglesa con `idioma: 'es'`, `""`, `idioma = 'fr'`, `Carlos le debe 300 dólares a Ana` (ni `'debo'` ni `'me_deben'`).

También salen `null` los pronombres vagos de la decisión (a): `Le debo 300 dólares`, `Alguien me debe 300 dólares`, `Someone owes me 300 dollars`.

## 6. Archivos creados

- `grok/deudas/index.ts` — boca pública
- `grok/deudas/leerDeuda.ts` — lector y reexportación de tipos
- `grok/deudas/tipos.ts` — `Idioma`, `DireccionDeuda`, `CodigoMoneda`, `ResultadoDeuda`
- `grok/deudas/normalizar.ts` — pliegue de dictado y tokens
- `grok/deudas/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/deudas/monedas.ts` — tabla ISO y rechazo de `pesos` / `$`
- `grok/deudas/decimal.ts` — decimal exacto no negativo
- `grok/deudas/sujetos.ts` — normalización del acreedor, deudor, tarjeta o cuenta
- `grok/deudas/deudas.test.ts` — batería `node:test`
- `grok/deudas/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/deudas/`:

```
 grok/deudas/LEEME.md       | 297 ++++++++++++++++++++++++
 grok/deudas/decimal.ts     |  31 +++
 grok/deudas/deudas.test.ts | 286 +++++++++++++++++++++++
 grok/deudas/index.ts       |   2 +
 grok/deudas/leerDeuda.ts   | 387 +++++++++++++++++++++++++++++++
 grok/deudas/monedas.ts     | 201 ++++++++++++++++
 grok/deudas/normalizar.ts  |  37 +++
 grok/deudas/numeros.ts     | 567 +++++++++++++++++++++++++++++++++++++++++++++
 grok/deudas/sujetos.ts     | 135 +++++++++++
 grok/deudas/tipos.ts       |  28 +++
 10 files changed, 1971 insertions(+)
```

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/deudas/*.test.ts"
```

```
▶ formas puras · español · debo
  ✔ sin sujeto, tarjeta y persona, todos los órdenes (4.326355ms)
✔ formas puras · español · debo (5.00986ms)
▶ formas puras · español · me_deben
  ✔ sujeto nombrado, invertido e impersonal (0.641037ms)
✔ formas puras · español · me_deben (0.743971ms)
▶ formas puras · inglés · debo
  ✔ sin sujeto, on/to, sujeto antepuesto e invertido (1.087424ms)
✔ formas puras · inglés · debo (1.199032ms)
▶ formas puras · inglés · me_deben
  ✔ sujeto owes me (0.243154ms)
✔ formas puras · inglés · me_deben (0.374981ms)
▶ sujeto ausente y pronombres
  ✔ deuda limpia sin contraparte → sujeto null (0.396587ms)
  ✔ le colgante, alguien y someone → null (0.288285ms)
✔ sujeto ausente y pronombres (0.89783ms)
▶ pasado y deuda ya pagada
  ✔ pasado o pago → null (0.150178ms)
✔ pasado y deuda ya pagada (0.209927ms)
▶ normalización de sujeto
  ✔ artículos, posesivos, tarjeta, card y cuenta (0.315567ms)
✔ normalización de sujeto (0.371009ms)
▶ números hablados y separadores
  ✔ español · palabras, miles y decimales (0.78115ms)
  ✔ inglés · palabras, miles y point (0.49749ms)
  ✔ códigos ISO y millones hablados (0.184197ms)
✔ números hablados y separadores (1.57489ms)
▶ censo de ambigüedad · cada clase → null
  ✔ 1 · verbo de tenencia (frontera con grok/saldos/) (0.19105ms)
  ✔ 2 · verbo de movimiento o pago (0.096868ms)
  ✔ 3 · pasado o deuda ya saldada (0.083621ms)
  ✔ 4 · deuda sin cantidad (1.254686ms)
  ✔ 5 · falta la moneda (0.266703ms)
  ✔ 6 · dos deudas, dos sujetos o dos montos (0.232036ms)
  ✔ 7 · aproximaciones y rangos (0.102695ms)
  ✔ 8 · cantidad cero o negativa (0.155392ms)
  ✔ 9 · moneda o símbolo ambiguo (0.167542ms)
  ✔ 10 · fechas, horas, duraciones, frecuencias o cambios (0.115596ms)
  ✔ 11 · residuo no consumido (0.078228ms)
  ✔ 12 · cruce de lengua, separador, vacío, idioma inválido, deuda de terceros (0.125483ms)
✔ censo de ambigüedad · cada clase → null (3.099195ms)
▶ bordes de números y monedas
  ✔ yuxtaposición inglesa 1–9 + decena redonda → null (0.119744ms)
  ✔ dólares bajo en y dollars bajo es → null (0.055329ms)
  ✔ separador cruzado adicional (0.094344ms)
✔ bordes de números y monedas (0.351635ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras (1.244933ms)
  ✔ la misma entrada produce la misma salida (0.196604ms)
✔ pureza y determinismo (1.511645ms)
ℹ tests 28
ℹ suites 11
ℹ pass 28
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 160.61311
```
