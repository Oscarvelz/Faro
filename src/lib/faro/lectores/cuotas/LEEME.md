# Cuotas dictadas · `grok/cuotas`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **una** cuota o mensualidad. Si la frase trae marca de cuota del idioma pedido, un importe estrictamente positivo y una moneda inequívoca, devuelve `{ cantidad, moneda, cuotas }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se divide un total entre el número de cuotas y nunca se lee un pago puntual como si fuera una cuota.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas y marcas vive entero dentro de `grok/cuotas/`. No hay reloj, no hay estado mutable y no hay escrituras.

## 1. Forma de salida y boca pública

```ts
export type Idioma = 'es' | 'en';
export type LecturaCuota = {
  cantidad: number;
  moneda: string; // ISO-4217 inequívoco, p. ej. 'USD', 'NIO', 'EUR', 'MXN'
  cuotas: number | null; // entero positivo si se dijo el conteo; null si se omitió
};

leerCuota(frase: string, idioma: Idioma): LecturaCuota | null
```

- La frase entera tiene que consumirse. Cualquier residuo produce `null`, salvo el preámbulo admisible del toque (sección 2).
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `cantidad` es el importe de **cada** cuota, finito y **estrictamente `> 0`**.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `cuotas` es un entero `>= 1` cuando la frase nombra cuántos pagos hay, o `null` cuando el importe está dicho y el conteo se omite.
- `index.ts` y `leerCuota.ts` exportan `leerCuota` y los tipos públicos.

## 2. Juicios explícitos

### Conteo omitido → `cuotas: null`

Cuando la frase nombra el importe de la cuota con una marca válida y **no** dice cuántos pagos hay, el lector no inventa `1` ni deja el campo fuera. Devuelve `cuotas: null`. Motivo: la casa pide no adivinar un dato que el hablante no dijo; un `1` silencioso convertiría una mensualidad abierta en un plan de un solo pago.

- `la cuota es de 120 dólares` → `{ cantidad: 120, moneda: 'USD', cuotas: null }`
- `la mensualidad es de 95 dólares` → `{ cantidad: 95, moneda: 'USD', cuotas: null }`
- `the payment is 95 dollars a month` → `{ cantidad: 95, moneda: 'USD', cuotas: null }`
- `monthly installment of 120 USD` → `{ cantidad: 120, moneda: 'USD', cuotas: null }`

### `cantidad > 0`

`0`, `cero`, `zero` y los negativos (`-80 dólares de cuota`) salen `null`. Una cuota de cero no es un cobro, y este lector no registra importes bajo cero.

### `cuotas` entero `>= 1`

Si el conteo se dice, tiene que ser un entero positivo. `0 cuotas`, `-3 cuotas` y `2.5 cuotas` salen `null`. Un conteo fraccionario no es un número de pagos.

### Toque · preámbulo natural ante conteo primero

Las construcciones desnudas con conteo delante ya se leían (`son 6 pagos de 200 euros`, `en 6 pagos de 200 euros`). El habla real suele anteponer un sujeto o un verbo. Ese preámbulo ahora entra **solo** cuando detrás viene una construcción de conteo primero y el importe de cada cuota va después del nombre:

- `N pagos/cuotas/mensualidades de X`
- `N payments/installments of X`
- `N monthly payments of X`

**Preámbulo admisible.** Palabras de sujeto o verbo **antes** del conteo, sin cifra, sin moneda, sin tasa, sin interés, sin rango y sin verbo de deuda. El tramo entre el conteo y el importe, y cualquier resto **después** del importe, sigue exigiendo relleno. Ejemplos que ahora se leen:

- `la compra es en 6 pagos de 200 dólares` → `{ cantidad: 200, moneda: 'USD', cuotas: 6 }`
- `pagaré en 6 cuotas de 200 euros` → `{ cantidad: 200, moneda: 'EUR', cuotas: 6 }`
- `voy a pagar en 6 pagos de 80 dólares` → `{ cantidad: 80, moneda: 'USD', cuotas: 6 }`
- `quedó en 12 cuotas de 50 dólares` → `{ cantidad: 50, moneda: 'USD', cuotas: 12 }`
- `el teléfono quedó en 12 pagos de 80 USD` → `{ cantidad: 80, moneda: 'USD', cuotas: 12 }`
- `lo saqué en 6 cuotas de 100 dólares` → `{ cantidad: 100, moneda: 'USD', cuotas: 6 }`
- `me lo dejaron en 12 mensualidades de 50 euros` → `{ cantidad: 50, moneda: 'EUR', cuotas: 12 }`
- `the purchase is in 6 payments of 200 dollars` → `{ cantidad: 200, moneda: 'USD', cuotas: 6 }`
- `I will pay in 6 installments of 200 euros` → `{ cantidad: 200, moneda: 'EUR', cuotas: 6 }`
- `I'm paying in 6 payments of 80 USD` → `{ cantidad: 80, moneda: 'USD', cuotas: 6 }`
- `the phone is 12 payments of 80 dollars` → `{ cantidad: 80, moneda: 'USD', cuotas: 12 }`
- `it comes to 6 monthly payments of 50 euros` → `{ cantidad: 50, moneda: 'EUR', cuotas: 6 }`

**Lo que sigue fuera.**

- Preámbulo con cifra, importe o total delante de `en N cuotas` / `in N payments`: `la compra de 1200 dólares es en 6 pagos`, `the purchase of 1200 dollars is in 6 payments`, `debo 1200 dólares en 12 cuotas` → `null`. Nunca se divide el total.
- Si hay conteo y el único importe con moneda va **delante** del conteo, es un total partido → `null`, aunque el preámbulo sea natural.
- Tasa, interés o rango en el preámbulo o en cualquier otro sitio: `la compra es en 6 pagos de 200 dólares al 24% anual` → `null`.
- Pago puntual sin construcción de cuota: `pagué 80 dólares`, `I paid 80 dollars` → `null`. El pasado `pagué` / `paid` sigue siendo cerca global.
- Preámbulo sin conteo primero (`pagaré la cuota de 120 dólares` no entra por este toque: no hay `N cuotas de X`).
- Residuo detrás del importe (`… de 200 dólares desde enero`) → `null`.

`I'm` / `I'll` / `we're` se pliegan a `i am` / `i will` / `we are` antes de tokenizar.

### Total partido → `null`, nunca se divide

Si la frase pone un importe con moneda **delante** de `en` / `in` + conteo + nombre de cuota, y no hay `de` / `of` que marque el importe de **cada** cuota, el número es el total que se parte, no la cuota. El lector se abstiene y **nunca** divide el total entre el conteo.

- `debo 1200 dólares en 12 cuotas` → `null` (además es deuda; ver frontera con `grok/deudas/`)
- `1200 dólares en 12 cuotas` → `null`
- `1200 dollars in 12 installments` → `null`
- `12 cuotas de 100 dólares` sí entra: el `de` marca el importe de cada cuota.

### Separadores de miles y decimales

Alineado con `grok/intereses`, no con el contrato de miles de `grok/cifras` / `grok/deudas`:

| Idioma | Decimal | Válido | Rechazo |
|---|---|---|---|
| `es` | `.` y `,` | `80.5`, `80,5` | `1.200`, `1,200` |
| `en` | solo `.` | `80.5` | `80,5`, `1.200`, `1,200` |

Un único separador seguido de **exactamente tres dígitos** (`1.200`, `1,200`) es ambiguo entre decimal y agrupación de miles → `null`. No se elige `1.2` ni `1200`. Los separadores mixtos (`1.200,50`) también salen `null`.

Números hablados: `ochenta dólares`, `seis cuotas`, `ninety-five dollars`, `ochenta punto cinco`, `eighty point five`. El guion de `ninety-five` se trata como espacio.

### Moneda inequívoca

| Formas | Código |
|---|---|
| `dólares` / `dolar` (`es`), `dollars` / `dollar` (`en`), `USD`, `US$`, `U$S` | `USD` |
| `córdobas` / `cordoba`, `C$`, `NIO` | `NIO` |
| `euros` / `euro`, `€`, `EUR` | `EUR` |
| `libras` (`es`), `pounds` (`en`), `£`, `GBP` | `GBP` |
| `pesos mexicanos` (`es`), `Mexican pesos` (`en`), `MXN` | `MXN` |
| `pesos colombianos` / `COP` | `COP` |
| `pesos argentinos` / `ARS` | `ARS` |
| `pesos chilenos` / `CLP` | `CLP` |
| `soles` (`es`), `PEN` | `PEN` |
| `quetzales` / `GTQ` | `GTQ` |
| `lempiras` / `HNL` | `HNL` |
| `colones` / `CRC` | `CRC` |

- `$` desnudo → `null`, también si más adelante aparece un ISO (`$80 USD`).
- `pesos` / `peso` sin país → `null`.
- Si falta la moneda (`12 cuotas de 80`) → `null`.
- `dollars` con `'es'` y `dólares` con `'en'` → `null`.
- `€` y `£` sí entran: nombran EUR y GBP sin ambigüedad.

## 3. Censo de marcas de cuota por idioma

Sin una marca válida del idioma pedido, un importe suelto o un pago puntual **no** es una cuota → `null`.

### Español (`es`)

Marcas fuertes, bastan por sí solas:

- `cuota`, `cuotas` — `la cuota es de 120 dólares`, `son 12 cuotas de 80 dólares`, `cuota mensual de 120 USD`, `a 12 cuotas de 80 dólares`
- `mensualidad`, `mensualidades` — `la mensualidad es de 120 dólares`, `12 mensualidades de 80 dólares`
- `abono mensual` — `abono mensual de 80 dólares`

`pago` / `pagos` **solo** con construcción de cuota:

- conteo delante: `en 6 pagos de 80 dólares`, `son 12 pagos de 80 dólares`, `6 pagos mensuales de 80 dólares`
- periódico: `pago mensual de 80 dólares`, `el pago es de 80 dólares al mes`, `pagos mensuales de 80 dólares`

Pago puntual **sin** esa construcción → `null`: `pagué 80 dólares`, `hice un pago de 80 dólares`, `pago 80 dólares`, `el pago es de 80 dólares`.

### Inglés (`en`)

Marcas fuertes:

- `installment`, `installments`, `instalment`, `instalments` — `12 installments of 80 dollars`, `the installment is 120 USD`, `monthly installment of 120 USD`

`payment` / `payments` **solo** con construcción de cuota:

- conteo delante: `12 payments of 80 dollars`, `in 6 payments of 50 euros`, `6 monthly payments of 80 dollars`
- periódico: `the payment is 95 dollars a month`, `monthly payment of 95 USD`, `monthly payments of 80 dollars`

Pago puntual **sin** esa construcción → `null`: `I paid 80 dollars`, `made a payment of 80 dollars`, `a payment of 80 dollars`, `the payment is 95 dollars`.

`80 dollars a month` y `80 dólares al mes`, sin marca de cuota ni de pago periódico, salen `null`.

## 4. Fronteras

### Contra `grok/intereses/`

Cualquier tasa o cualquier palabra o importe de interés saca la frase de este lector:

- Tasas: `24% anual`, `3 percent a month`, `24% APR`, `%`, `por ciento`, `percent` → `null`
- Interés monetario: `me cobraron 24 dólares de interés`, `50 dollars in interest this month`, `interés`, `intereses`, `interest` → `null`
- Frases mixtas cuota + interés: `12 cuotas de 80 dólares al 24% anual`, `12 cuotas de 80 dólares con 10 dólares de interés`, `12 payments of 80 USD at 18% APR`, `12 payments of 80 USD plus 10 USD interest` → `null`

### Contra `grok/deudas/`

- Deuda o préstamo **sin** lectura de cuota: `debo 1.200 dólares`, `debo 1200 dólares`, `I owe 1200 dollars`, `préstamo de 5000 dólares`, `loan of 5000 USD`, `me prestaron 500 dólares` → `null`
- Total partido: `debo 1200 dólares en 12 cuotas`, `1200 dólares en 12 cuotas` → `null`. El `1200` es el total, no el importe de cada cuota. **Nunca** se calcula `1200/12`.

## 5. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Pago puntual sin construcción de cuota.** `pagué 80 dólares`, `hice un pago de 80 dólares`, `I paid 80 dollars`, `made a payment of 80 dollars`, `the payment is 95 dollars`, `el pago es de 80 dólares`.
2. **Deuda o préstamo sin marca de cuota (frontera con `grok/deudas/`).** `debo 1.200 dólares`, `debo 1200 dólares`, `I owe 1200 dollars`, `préstamo de 5000 dólares`, `loan of 5000 USD`, `me prestaron 500 dólares`.
3. **Total partido sin importe por cuota.** `debo 1200 dólares en 12 cuotas`, `1200 dólares en 12 cuotas`, `1200 dollars in 12 installments`, `1200 dollars in 12 payments`. No se divide.
4. **Tasa de interés (frontera con `grok/intereses/`).** `24% anual`, `3 percent a month`, `24% APR`, `3 por ciento mensual`.
5. **Importe o palabra de interés.** `me cobraron 24 dólares de interés`, `50 dollars in interest this month`, `interés`, `intereses`, `interest`.
6. **Cuota mezclada con interés.** `12 cuotas de 80 dólares al 24% anual`, `12 cuotas de 80 dólares con 10 dólares de interés`, `12 payments of 80 USD at 18% APR`, `12 payments of 80 USD plus 10 USD interest`.
7. **Cuota sin cifra.** `pago en cuotas`, `pagar en cuotas`, `a mensualidades`, `pay in installments`, `monthly payments`.
8. **Moneda ambigua o ausente.** `la cuota es de $120`, `12 cuotas de 500 pesos`, `12 payments of $80`, `12 cuotas de 80`, `$80 a month`, `12 payments of 80`.
9. **Rangos y cifras rivales.** `entre 80 y 100 dólares de cuota`, `10 a 12 cuotas de 80 dólares`, `de 80 a 100 USD mensuales`, `80 or 100 dollars a month`, `12 cuotas de 80 dólares y 6 de 50 dólares`.
10. **Cero, negativo o conteo fraccionario.** `0 cuotas de 80 dólares`, `12 cuotas de 0 dólares`, `2.5 cuotas de 80 dólares`, `-80 dólares de cuota`, `0 payments of 80 dollars`, `12 payments of 0 dollars`, `2.5 installments of 80 dollars`.
11. **Separación estricta de lengua.** `12 cuotas de 80 dollars` con `'es'`; `12 payments of 80 dólares` con `'en'`; `12 cuotas de 80 USD` con `'en'`; `12 payments of 80 USD` con `'es'`; `la cuota es de 120 dólares` con `'en'`; `the installment is 120 USD` con `'es'`.
12. **Importe periódico sin marca de cuota.** `80 dollars a month`, `80 dólares al mes`.
13. **Separador ambiguo de tres dígitos, decimal inglés con coma, vacío o idioma inválido.** `12 cuotas de 1.200 dólares`, `12 payments of 1,200 dollars`, `12 payments of 80,5 dollars`, `""`, `idioma = 'fr'`.
14. **Preámbulo con total, deuda, interés o pago puntual.** `la compra de 1200 dólares es en 6 pagos`, `the purchase of 1200 dollars is in 6 payments`, `debo 1200 dólares en 12 cuotas`, `la compra es en 6 pagos de 200 dólares al 24% anual`, `pagué 80 dólares`, `I paid 80 dollars`.

## 6. Copias internas

Este módulo **no importa** nada de otras carpetas `grok/`. Las piezas siguientes son copias internas:

- `normalizar.ts` — pliegue de dictado y tokens. Conserva `us$`, `u$s` y `c$`; parte `$` desnudo, `€` y `£`. Pliega `I'm` / `I'll` / `we're`. Adaptada de `grok/intereses`.
- `numeros.ts` — dígitos y palabras, con decimal español `.` y `,`, decimal inglés solo `.`, y rechazo de tres dígitos tras el separador. Adaptada de `grok/intereses`, con millones hablados de la línea `grok/deudas`.
- `decimal.ts` — decimal exacto no negativo.
- `monedas.ts` — tabla ISO, símbolos inequívocos (`US$`, `U$S`, `C$`, `€`, `£`) y rechazo de `$` / `pesos` a secas. Adaptada de `grok/intereses`.
- `marcas.ts` — marcas de cuota, construcción de pago, cercas de interés, deuda, rango y lengua. Propia de este lector.

## 7. Archivos

- `grok/cuotas/index.ts` — boca pública
- `grok/cuotas/leerCuota.ts` — lector y reexportación de tipos
- `grok/cuotas/tipos.ts` — `Idioma`, `LecturaCuota`
- `grok/cuotas/normalizar.ts` — pliegue de dictado y tokens
- `grok/cuotas/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/cuotas/decimal.ts` — decimal exacto no negativo
- `grok/cuotas/monedas.ts` — monedas ISO y rechazo de formas ambiguas
- `grok/cuotas/marcas.ts` — marcas de cuota, pago periódico y cercas
- `grok/cuotas/cuotas.test.ts` — batería `node:test`
- `grok/cuotas/LEEME.md` — este documento

## 8. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/cuotas/*.test.ts"
```

```
▶ cuota con conteo · español
  ✔ dígitos, palabras y monedas inequívocas (6.634293ms)
✔ cuota con conteo · español (7.291154ms)
▶ cuota con conteo · inglés
  ✔ digits, spoken numbers and unambiguous currencies (2.336373ms)
✔ cuota con conteo · inglés (2.442522ms)
▶ cuota sin conteo · cuotas null
  ✔ español · cuota, mensualidad y pago periódico (0.945998ms)
  ✔ inglés · installment y payment periódico (0.572357ms)
✔ cuota sin conteo · cuotas null (1.71568ms)
▶ pago puntual sin construcción de cuota
  ✔ pagué / I paid / made a payment → null (0.448479ms)
✔ pago puntual sin construcción de cuota (0.675131ms)
▶ frontera con grok/deudas · total sin marca y total partido
  ✔ deuda sin marca de cuota → null (0.236048ms)
  ✔ total partido sin importe por cuota → null, nunca se divide (0.203367ms)
✔ frontera con grok/deudas · total sin marca y total partido (0.60685ms)
▶ frontera con grok/intereses · tasas, importes y frases mixtas
  ✔ tasas → null (0.12521ms)
  ✔ importe de interés → null (0.176174ms)
  ✔ cuota mezclada con interés → null (0.218529ms)
✔ frontera con grok/intereses · tasas, importes y frases mixtas (0.607203ms)
▶ cuota sin cifra
  ✔ marca sin importe → null (0.189663ms)
✔ cuota sin cifra (0.240458ms)
▶ moneda ambigua o ausente
  ✔ $ desnudo, pesos sin país y sin moneda → null (0.145343ms)
✔ moneda ambigua o ausente (0.18604ms)
▶ rangos, cifras rivales, cero, negativo y conteo fraccionario
  ✔ rangos y dos importes → null (0.171065ms)
  ✔ cero, negativo y conteo fraccionario → null (0.22396ms)
✔ rangos, cifras rivales, cero, negativo y conteo fraccionario (0.460426ms)
▶ separación estricta de lengua
  ✔ marca o moneda del otro idioma → null (0.149528ms)
  ✔ idioma inválido, vacío o separador ambiguo (0.111241ms)
✔ separación estricta de lengua (0.330342ms)
▶ toque · preámbulo natural ante conteo primero
  ✔ español · sujeto o verbo antes de N pagos/cuotas/mensualidades de X (0.448497ms)
  ✔ inglés · sujeto o verbo antes de N payments/installments of X (0.278894ms)
  ✔ preámbulo con total, deuda, interés o pago puntual → null (0.25746ms)
✔ toque · preámbulo natural ante conteo primero (1.056546ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (0.846852ms)
  ✔ la misma entrada produce la misma salida (0.280921ms)
✔ pureza y determinismo (1.194573ms)
ℹ tests 21
ℹ suites 12
ℹ pass 21
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 150.534909
```
