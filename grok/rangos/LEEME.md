# Rangos monetarios dictados · `grok/rangos`

Módulo autocontenido, puro y sin estado que lee **una frase** como **un** rango monetario. Si la frase trae un intervalo cerrado o un techo inclusivo del idioma pedido, con importes estrictamente positivos y una moneda inequívoca, devuelve `{ desde, hasta, moneda }` o `{ hasta, moneda }`. Si hay piso solo, desigualdad estricta, cifra exacta, residuo o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda y nunca se inventa un piso sin techo.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas y marcas vive entero dentro de `grok/rangos/`. No hay reloj, no hay estado mutable y no hay escrituras.

## 1. Forma de salida y boca pública

```ts
export type Idioma = 'es' | 'en';
export type LecturaRango =
  | { desde: number; hasta: number; moneda: string }
  | { hasta: number; moneda: string };

leerRango(frase: string, idioma: Idioma): LecturaRango | null
```

- Solo `'es'` y `'en'` se aceptan. Cualquier otro idioma, o un cruce de lengua, devuelve `null`.
- Intervalo cerrado: `desde > 0`, `hasta > 0` y **estrictamente** `desde < hasta`.
- Solo techo: `hasta > 0`. No existe la forma `{ desde, moneda }`.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- Un preámbulo natural delante del rango sí entra si no trae cifras, monedas, tasas, interés ni cuotas: `gasto entre 200 y 300 dólares`, `I spend between 200 and 300 dollars`.
- Residuo **después** del núcleo produce `null`.
- `index.ts` y `leerRango.ts` exportan `leerRango` y los tipos públicos.

### Separadores y números hablados

Hasta que existan reglas de casa para la tabla española de coma y punto, este lector **no** adopta el contrato de miles de `grok/cifras/`. Un único separador seguido de **exactamente tres dígitos** es ambiguo:

| Idioma | Decimal | Válido | Rechazo |
|---|---|---|---|
| `es` | `.` y `,` | `50.25`, `50,25` | `1.200`, `1,200` |
| `en` | solo `.` | `50.25` | `50,25`, `1.200`, `1,200` |

`1.200` / `1,200` pueden oírse como decimal (`1.2`) o como mil doscientos. No se elige ninguna de las dos. Los separadores mixtos (`1.200,50`) también salen `null`.

Números hablados: `entre doscientos y trescientos dólares`, `up to three hundred dollars`, `entre 50,25 y 80,5 dólares`. El guion de `thirty-five` se trata como espacio. El guion o la raya entre dígitos (`200-300`, `200–300`) es conector de intervalo.

### Moneda inequívoca

| Formas | Código |
|---|---|
| `dólares` / `dolar` (`es`), `dollars` / `dollar` (`en`), `USD`, `US$`, `U$S` | `USD` |
| `pesos dominicanos` (`es`), `Dominican pesos` (`en`), `DOP` | `DOP` |
| `córdobas` / `cordoba`, `C$`, `NIO` | `NIO` |
| `euros` / `euro`, `€`, `EUR` | `EUR` |
| `libras` (`es`), `pounds` (`en`), `£`, `GBP` | `GBP` |
| `pesos mexicanos` (`es`), `Mexican pesos` (`en`), `MXN` | `MXN` |
| `pesos colombianos` / `Colombian pesos` / `COP` | `COP` |
| `pesos argentinos` / `Argentine pesos` / `ARS` | `ARS` |
| `pesos chilenos` / `Chilean pesos` / `CLP` | `CLP` |
| `pesos uruguayos` / `Uruguayan pesos` / `UYU` | `UYU` |
| `soles` / `PEN` | `PEN` |
| `quetzales` / `GTQ` | `GTQ` |
| `lempiras` / `HNL` | `HNL` |
| `colones` / `CRC` | `CRC` |

- `$` desnudo → `null`, también si más adelante aparece un ISO (`up to $300 USD`).
- `pesos` / `peso` sin país → `null`.
- Si falta la moneda (`entre 200 y 300`, `up to 300`) → `null`.
- `dollars` con `'es'` y `dólares` con `'en'` → `null`.
- `€` y `£` sí entran: nombran EUR y GBP sin ambigüedad.
- Si la moneda se repite en las dos cotas, tiene que coincidir: `entre 200 dólares y 300 dólares` → `USD`; `entre 200 dólares y 300 euros` → `null`.

## 2. Censo de marcas por idioma

### Intervalo cerrado · español (`es`)

- `entre X y Y <moneda>` — `entre 200 y 300 dólares`
- `entre <moneda> X y <moneda> Y` — `entre US$ 200 y US$ 300`
- `entre X <moneda> y Y <moneda>` — `entre 200 dólares y 300 dólares`
- `de X a Y <moneda>` — `de 200 a 300 dólares`
- `desde X hasta Y <moneda>` — `desde 100 hasta 250 euros`
- `de X hasta Y <moneda>` — `de 100 hasta 250 euros`
- `X a Y <moneda>` — `200 a 300 dólares`
- `X - Y <moneda>` / `X–Y <moneda>` — `200-300 USD`, `200 - 300 euros`, `200–300 USD`

`X o Y <moneda>` **no** es intervalo. `200 o 300 dólares` es alternancia o disputa → `null`.

### Intervalo cerrado · inglés (`en`)

- `from X to Y <currency>` — `from 200 to 300 dollars`
- `from <currency> X to <currency> Y` — `from US$ 200 to US$ 300`
- `between X and Y <currency>` — `between 200 and 300 dollars`
- `between X <currency> and Y <currency>` — `spent between 50 USD and 80 USD`
- `X to Y <currency>` — `200 to 300 dollars`
- `X - Y <currency>` / `X–Y <currency>` — `200-300 USD`, `200–300 USD`

`X or Y <currency>` **no** es intervalo. `200 or 300 dollars` → `null`.

### Solo techo · español (`es`)

- `hasta Y <moneda>` — `hasta 300 dólares`, `puedo gastar hasta 300 euros`
- `máximo Y <moneda>` / `maximo Y <moneda>` — `máximo 300 dólares`
- `como máximo Y <moneda>` / `como maximo Y <moneda>` — `como máximo 250 euros`
- `un máximo de Y <moneda>` — `un máximo de 180 dólares`
- `no más de Y <moneda>` / `no mas de Y <moneda>` — `no más de 300 dólares`
- `a lo sumo Y <moneda>` — `a lo sumo 90 córdobas`
- `tope de Y <moneda>` / `con tope de Y <moneda>` — `tope de 75 USD`

`como máximo` es techo inclusivo. `como 300 dólares` es aproximación y sale `null`.

### Solo techo · inglés (`en`)

- `up to Y <currency>` — `up to 300 dollars`, `I can spend up to 300 USD`
- `at most Y <currency>` — `at most 300 dollars`
- `max Y <currency>` — `max 200 euros`
- `maximum Y <currency>` — `maximum 200 euros`
- `maximum of Y <currency>` — `maximum of 200 euros`
- `no more than Y <currency>` — `no more than 300 dollars`
- `not more than Y <currency>` — `not more than 150 USD`
- `capped at Y <currency>` — `capped at 90 cordobas`

Preámbulos naturales delante del rango o del techo:

- `gasto entre 200 y 300 dólares`
- `presupuesto de 100 a 200 euros`
- `puedo gastar hasta 300 euros`
- `I spend between 200 and 300 dollars`
- `budget from 100 to 200 USD`
- `I can spend up to 300 USD`

## 3. Decisiones, huecos y fronteras

### Huecos (`huecos`) declarados

1. **Solo piso, fuera de la forma del contrato.** El contrato solo tiene `{ desde, hasta, moneda }` y `{ hasta, moneda }`. No hay `{ desde, moneda }`. Por eso salen `null`:
   - `desde 200 dólares`, `al menos 200 dólares`, `por lo menos 200 euros`, `mínimo 200 USD`
   - `at least 200 dollars`, `minimum 200 USD`, `from 200 dollars`
2. **Desigualdad estricta.** `menos de` / `under` / `below` / `más de` / `over` no son el techo inclusivo `hasta` / `up to`:
   - `menos de 300 dólares`, `under 300 dollars`, `más de 200 dólares`, `over 200 dollars` → `null`
3. **Alternancia `o` / `or`.** No es un intervalo:
   - `200 o 300 dólares`, `200 or 300 dollars` → `null`
4. **Separador de tres dígitos.** `1.200` / `1,200` siguen ambiguos hasta las reglas de casa de la tabla española de coma y punto → `null`. No se lee `1.2` ni `1200`.

### Frontera contra `grok/cifras/`

Una cifra exacta con moneda y **sin** marca de rango no es de este lector:

- `300 dólares`, `300 dollars`, `gasté 300 euros` → `null`

### Frontera contra `grok/aproximaciones/`

Una marca de aproximación, sola o mezclada con un rango, sale `null`. `como máximo` no cuenta como aproximación.

- `como 300 dólares`, `unos 300 euros`, `about 300 dollars`, `roughly 300 USD`
- `como entre 200 y 300 dólares` → `null`

### Frontera contra `grok/intereses/`

Tasas, porcentajes e importes de interés no son un rango de gasto:

- `entre 18% y 24% anual`, `hasta 24% anual`, `entre 20 y 30 dólares de interés`
- `up to 24% APR` → `null`

### Frontera contra `grok/cuotas/`

Cuotas, mensualidades y pagos periódicos no son un rango de gasto:

- `entre 6 y 12 cuotas de 80 dólares`
- `between 6 and 12 payments of 80 dollars` → `null`

### Frontera contra `grok/horas/`, `grok/fechas/` y `grok/duraciones/`

Rangos de hora, fecha o duración no son dinero:

- Hora: `de 2 a 4 pm`, `entre las 3 y las 5`, `from 2 to 4 pm` → `null`
- Fecha: `del 10 al 15 de mayo`, `May 10 to 15` → `null`
- Duración: `entre 2 y 4 días`, `between 2 and 4 days` → `null`

### Otras decisiones

- Cotas invertidas o iguales → `null`: `entre 300 y 200 dólares`, `entre 200 y 200 dólares`, `from 300 to 200 dollars`, `between 200 and 200 USD`.
- Cero o negativo → `null`.
- Tres o más cifras → `null`.
- `máximo de 300 dólares` (sin `un`) no está en el censo de techo → `null`. La forma censada es `un máximo de 180 dólares` o `máximo 300 dólares`.

## 4. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Solo piso (hueco de contrato).** `desde 200 dólares`, `al menos 200 dólares`, `por lo menos 200 euros`, `mínimo 200 USD`, `at least 200 dollars`, `minimum 200 USD`, `from 200 dollars`.
2. **Desigualdad estricta.** `menos de 300 dólares`, `más de 200 dólares`, `under 300 dollars`, `below 300 dollars`, `over 200 dollars`.
3. **Cifra exacta sin marca de rango (frontera con `grok/cifras/`).** `300 dólares`, `300 dollars`, `gasté 300 euros`.
4. **Aproximación (frontera con `grok/aproximaciones/`).** `como 300 dólares`, `unos 300 euros`, `about 300 dollars`, `roughly 300 USD`, `como entre 200 y 300 dólares`.
5. **Tasa o interés (frontera con `grok/intereses/`).** `entre 18% y 24% anual`, `hasta 24% anual`, `entre 20 y 30 dólares de interés`, `up to 24% APR`.
6. **Cuota o pago periódico (frontera con `grok/cuotas/`).** `entre 6 y 12 cuotas de 80 dólares`, `between 6 and 12 payments of 80 dollars`.
7. **Hora, fecha o duración.** `de 2 a 4 pm`, `entre las 3 y las 5`, `del 10 al 15 de mayo`, `entre 2 y 4 días`, `from 2 to 4 pm`, `May 10 to 15`, `between 2 and 4 days`.
8. **Cotas invertidas o degeneradas.** `entre 300 y 200 dólares`, `entre 200 y 200 dólares`, `from 300 to 200 dollars`, `between 200 and 200 USD`.
9. **Alternancia `o` / `or`.** `200 o 300 dólares`, `200 or 300 dollars`.
10. **Monedas en conflicto.** `entre 200 dólares y 300 euros`, `from 200 USD to 300 EUR`.
11. **Moneda ambigua o ausente.** `hasta $300`, `up to $300`, `entre $200 y $300`, `up to $300 USD`, `entre 200 y 300 pesos`, `entre 200 y 300`, `up to 300`.
12. **Cero, negativo o tres cifras.** `hasta 0 dólares`, `entre 0 y 300 dólares`, `hasta -50 dólares`, `entre 100 y 200 y 300 dólares`.
13. **Separador ambiguo de tres dígitos.** `entre 1.200 y 1.500 dólares`, `hasta 1.200 dólares`, `between 1,200 and 1,500 dollars`, `up to 1,200 dollars`.
14. **Separación estricta de lengua.** `entre 200 y 300 dollars` con `'es'`; `between 200 and 300 dólares` con `'en'`; `up to 300 dollars` con `'es'`; `hasta 300 dólares` con `'en'`; `from 200 to 300 dollars` con `'es'`; `de 200 a 300 dólares` con `'en'`.
15. **Vacío o idioma inválido.** `""`, `"   "`, `idioma = 'fr'`.

## 5. Copias internas

Este módulo **no importa** nada de otras carpetas `grok/`. Las piezas siguientes son copias internas:

- `normalizar.ts` — pliegue de dictado y tokens. Conserva `us$`, `u$s` y `c$`; parte `$` desnudo, `€` y `£`; deja el conector `-` / `–` entre dígitos. Adaptada de `grok/aproximaciones` / `grok/cuotas` / `grok/intereses`.
- `numeros.ts` — dígitos y palabras, con decimal español `.` y `,`, decimal inglés solo `.`, y rechazo de tres dígitos tras el separador. Adaptada de `grok/aproximaciones` / `grok/cuotas`.
- `decimal.ts` — decimal exacto no negativo y comparación de cotas. Adaptada de `grok/aproximaciones`.
- `monedas.ts` — tabla ISO, símbolos inequívocos (`US$`, `U$S`, `C$`, `€`, `£`), `DOP` / `UYU` y rechazo de `$` / `pesos` a secas. Adaptada de `grok/aproximaciones` / `grok/cuotas` / `grok/intereses` / `grok/deudas`.
- `marcas.ts` — marcas de intervalo y de techo, y cercas de piso, desigualdad, aproximación, rango no monetario, interés y cuota. Propia de este lector.

## 6. Archivos

- `grok/rangos/index.ts` — boca pública
- `grok/rangos/leerRango.ts` — lector y reexportación de tipos
- `grok/rangos/tipos.ts` — `Idioma`, `LecturaRango`, decimal interno
- `grok/rangos/normalizar.ts` — pliegue de dictado y tokens
- `grok/rangos/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/rangos/decimal.ts` — decimal exacto no negativo
- `grok/rangos/monedas.ts` — monedas ISO y rechazo de formas ambiguas
- `grok/rangos/marcas.ts` — marcas de rango/techo y cercas
- `grok/rangos/rangos.test.ts` — batería `node:test`
- `grok/rangos/LEEME.md` — este documento

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/rangos/*.test.ts"
```

```
▶ intervalo cerrado · español
  ✔ formas principales con dígitos (6.331407ms)
  ✔ decimales, hablados, moneda repetida y otras ISO (3.016945ms)
✔ intervalo cerrado · español (10.046277ms)
▶ intervalo cerrado · inglés
  ✔ main forms with digits (1.269112ms)
  ✔ decimals, spoken numbers and other ISO currencies (0.939868ms)
✔ intervalo cerrado · inglés (2.347876ms)
▶ solo techo · español
  ✔ hasta, máximo, como máximo, no más de y parientes (1.252624ms)
✔ solo techo · español (1.348373ms)
▶ solo techo · inglés
  ✔ up to, at most, max, no more than and relatives (0.837026ms)
✔ solo techo · inglés (1.044194ms)
▶ solo piso · hueco de contrato
  ✔ desde, al menos, at least, minimum → null (0.335863ms)
✔ solo piso · hueco de contrato (0.42324ms)
▶ desigualdad estricta
  ✔ menos de, under, más de, over → null (0.26921ms)
✔ desigualdad estricta (0.333955ms)
▶ cotas invertidas o degeneradas
  ✔ 300..200 y 200..200 → null (0.434945ms)
✔ cotas invertidas o degeneradas (0.564574ms)
▶ alternancia o / or
  ✔ 200 o 300 y 200 or 300 → null (0.235859ms)
✔ alternancia o / or (0.296359ms)
▶ moneda conflictiva, ambigua o ausente
  ✔ conflicto, $, pesos y falta de moneda → null (0.431662ms)
✔ moneda conflictiva, ambigua o ausente (0.491906ms)
▶ frontera con grok/cifras
  ✔ cifra exacta sin marca de rango → null (0.255598ms)
✔ frontera con grok/cifras (0.323143ms)
▶ frontera con grok/aproximaciones
  ✔ aproximación sola o mezclada con rango → null (0.227368ms)
✔ frontera con grok/aproximaciones (0.275236ms)
▶ frontera con grok/intereses
  ✔ tasas e importes de interés → null (0.124336ms)
✔ frontera con grok/intereses (0.170357ms)
▶ frontera con grok/cuotas
  ✔ cuotas y pagos periódicos → null (0.114811ms)
✔ frontera con grok/cuotas (0.159611ms)
▶ frontera con grok/horas, grok/fechas y grok/duraciones
  ✔ hora, fecha y duración → null (0.235397ms)
✔ frontera con grok/horas, grok/fechas y grok/duraciones (0.280133ms)
▶ cero, negativo, tres cifras, separador, lengua y entrada inválida
  ✔ cero y negativo → null (0.394279ms)
  ✔ tres o más cifras → null (0.224618ms)
  ✔ separador ambiguo de tres dígitos → null (0.220177ms)
  ✔ separación estricta de lengua (0.153501ms)
  ✔ idioma inválido o vacío → null (0.066848ms)
✔ cero, negativo, tres cifras, separador, lengua y entrada inválida (1.175077ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (0.781151ms)
  ✔ la misma entrada produce la misma salida (1.269437ms)
✔ pureza y determinismo (2.143648ms)
ℹ tests 23
ℹ suites 16
ℹ pass 23
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 214.108068
```
