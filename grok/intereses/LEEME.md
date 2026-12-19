# Tasas de interés dictadas · `grok/intereses`

Módulo autocontenido, puro y sin estado que lee una frase dictada como **una** tasa de interés. Si hay una sola cifra con marca de tanto (`%`, `por ciento`, `porciento`, `percent`, `per cent`) y contexto de interés, tasa, cobro o periodo, devuelve `{ sujeto, tasa, periodo }`. Si falta la marca, hay dos tasas, un periodo no soportado o una cerca del censo, devuelve `null`. La confianza gana a la cobertura: nunca se divide entre 100, nunca se convierte mes ↔ año y nunca se adivina el periodo.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, sujetos y marcas vive entero dentro de `grok/intereses/`. No hay reloj, no hay estado mutable y no hay escrituras.

## 1. Forma de salida y boca pública

```ts
export type Idioma = 'es' | 'en';
export type PeriodoInteres = 'mes' | 'anio';
export type LecturaInteres = {
  sujeto: string | null;
  tasa: number;
  periodo: PeriodoInteres | null;
};

leerInteres(frase: string, idioma: Idioma): LecturaInteres | null
```

- `tasa` es el número tal como se dijo o se escribió: `24` para `24%`, `3.5` para `3.5%` o `3,5%` en español, `0.75` para `0.75%`. **Nunca** se divide entre 100.
- `periodo` es `'mes'`, `'anio'` o `null`. `anio` va en ASCII, sin eñe.
- `sujeto` es la tarjeta, cuenta, préstamo, banco o persona, ya normalizado, o `null` si la frase no nombra sujeto.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- Hace falta la cifra **con su marca de tanto**. Un número sin esa marca (`la Visa me cobra 24`) sale `null`.
- No hay reloj, no hay estado y no hay escrituras.

## 2. Marcas por idioma

### Marca de tanto (obligatoria)

| Idioma | Formas |
|---|---|
| `es` | `%`, `por ciento`, `porciento` |
| `en` | `%`, `percent`, `per cent` |

`%` es neutro. `por ciento` / `porciento` con `idioma: 'en'` y `percent` / `per cent` con `idioma: 'es'` salen `null`.

### Periodo `'mes'`

| Idioma | Formas soportadas |
|---|---|
| `es` | `mensual`, `mensuales`, `mensualmente`, `al mes`, `por mes`, `cada mes`, `/mes` |
| `en` | `monthly`, `per month`, `a month`, `each month`, `every month`, `/month`, `/mo` |

### Periodo `'anio'`

| Idioma | Formas soportadas |
|---|---|
| `es` | `anual`, `anuales`, `anualmente`, `al año`, `al ano`, `por año`, `por ano`, `cada año`, `cada ano`, `/año`, `/ano`, `TEA`, `TNA` |
| `en` | `annual`, `annually`, `yearly`, `per year`, `a year`, `each year`, `every year`, `/year`, `/yr`, `APR`, `APY` |

`TEA` / `TNA` / `APR` / `APY` solo cuentan como periodo anual cuando la frase ya trae la marca de tanto. `APR 24` sin `%` / `percent` sale `null`.

### Contexto de tasa (hace falta si no hay periodo)

Sin marca de periodo, la frase tiene que traer contexto de interés o de tasa:

- Español: `interés`, `intereses`, `tasa`, verbos `cobra` / `cobran`, o la construcción `al` / `del` delante de la cifra (`al 24%`, `está al 24%`).
- Inglés: `interest`, `rate`, verbos `charge` / `charges`, o `at` / `it is` (`at 3%`, `it's 3%`).

Un porcentaje desnudo (`20%`, `el 50%`, `subió 10%`) sale `null`.

### Números

- Dígitos enteros y decimales. En español se admiten `.` y `,` como decimal (`3.5%`, `3,5%`). En inglés solo `.` (`3.5%`); `3,5%` con `en` sale `null`.
- Tres dígitos tras el separador (`1.200%`, `1,200%`) son ambiguos entre decimal y miles → `null`.
- Palabras: `tres por ciento`, `veinticuatro por ciento`, `dos punto cinco por ciento`, `dos coma cinco por ciento`, `three percent`, `twenty-four percent`, `two point five percent`.
- El guion de `twenty-four` se trata como espacio.

## 3. Juicios explícitos

### Periodo omitido → `periodo: null`

Cuando la frase no nombra mes ni año, **no** se adivina `'anio'`:

- `la Visa me cobra 24%` → `{ sujeto: 'visa', tasa: 24, periodo: null }`
- `24% de interés` → `{ sujeto: null, tasa: 24, periodo: null }`
- `my Visa charges 24% interest` → `{ sujeto: 'visa', tasa: 24, periodo: null }`

### Sujeto omitido → `sujeto: null`

Cuando la tasa es limpia y la frase no nombra tarjeta, cuenta, préstamo, banco ni persona, la lectura sigue en pie:

- `es al 3% mensual` → `{ sujeto: null, tasa: 3, periodo: 'mes' }`
- `al 24% anual` → `{ sujeto: null, tasa: 24, periodo: 'anio' }`
- `it's 3% monthly` → `{ sujeto: null, tasa: 3, periodo: 'mes' }`
- `24% APR` → `{ sujeto: null, tasa: 24, periodo: 'anio' }`

### Importe monetario de interés → `null`

`24 dólares de interés al mes`, `pago $24 de intereses mensuales`, `500 córdobas de interés`, `$50 in interest per month` y `24 dollars of interest monthly` nombran un **importe**, no una tasa. Este lector los rechaza y los deja a los lectores de cifras o gastos. Cualquier moneda o `$` en la frase produce `null`.

### Normalización de `sujeto`

Convención única, alineada con otros lectores `grok/`:

1. Minúsculas y **pliegue ASCII** de diacríticos: `préstamo` → `prestamo`, `La Visa` → `visa`.
2. Espacios colapsados.
3. Se quitan, al frente y de forma repetida, artículos y posesivos: `el/la/los/las/un/una/mi/mis/su/sus` y `the/a/an/my/our/their` (también `tu/tus/your`).
4. Envoltorios `tarjeta` / `cuenta` / `card` se quitan solo si queda un nombre propio: `mi tarjeta Visa` → `visa`, `our Visa card` → `visa`.
5. Un tipo genérico se conserva: `la tarjeta de credito` → `tarjeta de credito`, `my credit card` → `credit card`.

| Dictado | `sujeto` |
|---|---|
| `La Visa me cobra 24% anual` | `visa` |
| `el préstamo es al 3% mensual` | `prestamo` |
| `my Visa charges 24% interest` | `visa` |
| `I pay 24% interest on my Visa` | `visa` |

### `0%` y tasas negativas

- `0%` con contexto de interés, tasa o periodo es una tasa numérica válida: `0% anual`, `0% APR`, `0% de interés` → `tasa: 0`.
- Una tasa negativa (`-3%`, `-3% anual`, `menos 3% anual`) sale `null`. Este lector no registra tasas bajo cero.

### Periodos no soportados y contradicción

Si la frase nombra un periodo distinto de mes o año, o se contradice (`mensual` + `anual`), sale `null`. Nunca se tira un periodo real ni se convierte.

Periodos rechazados:

- Español: `diario` / `diaria` / `diariamente`, `al día` / `al dia`, `por día`, `cada día`, `semanal` / `semanalmente`, `a la semana`, `por semana`, `cada semana`, `quincenal`, `trimestral`, `semestral`.
- Inglés: `daily`, `weekly`, `biweekly`, `quarterly`, `semiannual`, `per day`, `a day`, `per week`, `a week`.

### Separación de lengua

Las claves tienen que pertenecer al `idioma` pedido. `24% anual` con `'en'` → `null`. `3% monthly` con `'es'` → `null`. `24% APR` con `'es'` → `null`. `24% TEA` con `'en'` → `null`.

## 4. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Interés no financiero.** `no tengo interés en eso`, `perdí el interés`, `me interesa mucho`, `I have no interest in that`, `lost interest`, `sounds interesting`. Aquí `interés` / `interest` es curiosidad o atención, no una tasa.
2. **Porcentajes que no son interés (frontera con la calculadora y otros tantos).**
   - Descuentos: `20% de descuento en la tienda`, `15% de rebaja`, `20% discount at the store`, `30% off`.
   - Avance de meta o ahorro: `ya ahorré el 50%`, `llevo el 80% de mi meta`, `I already saved 50%`, `75% of my goal`.
   - Propinas: `dejé 15% de propina`, `18% tip`.
   - Impuestos, comisiones, inflación, cashback, cargos y estadísticas: `15% de IVA`, `10% de comisión`, `5% de inflación anual`, `8% sales tax`, `2% cashback`, `5% annual inflation`, `batería al 20%`.
   - Porcentaje desnudo, sin contexto de interés, tasa o periodo: `20%`, `el 50%`, `subió 10%`.
3. **Interés sin cifra.** `me cobra mucho interés`, `tiene intereses altos`, `sin intereses`, `charges a lot of interest`, `interest-free`. Sin número no hay tasa. `sin intereses` / `interest-free` no se lee como `0%`.
4. **Falta la marca de tanto.** `la Visa me cobra 24`, `my Visa charges 24`, `APR 24`. Hace falta `%`, `por ciento`, `porciento`, `percent` o `per cent`.
5. **Importe monetario de interés.** `24 dólares de interés al mes`, `pago $24 de intereses mensuales`, `500 córdobas de interés`, `$50 in interest per month`, `24 dollars of interest monthly`.
6. **Varias tasas o rangos.** `entre 18% y 24% anual`, `3% to 5% monthly`, `la Visa 24% anual y la Amex 28% anual`.
7. **Periodo no soportado o contradictorio.** `3% diario`, `3% al día`, `3% semanal`, `3% a la semana`, `3% quincenal`, `3% trimestral`, `3% semestral`, `3% daily`, `3% weekly`, `3% biweekly`, `3% quarterly`, `3% semiannual`, `3% mensual anual`, `3% monthly annual`.
8. **Tasa negativa.** `-3%`, `-3% anual`, `-3% monthly`, `menos 3% anual`.
9. **Cruce de lengua, vacío o idioma inválido.** `24% anual` / `en`, `3% monthly` / `es`, `three percent` / `es`, `tres por ciento` / `en`, `""`, `idioma = 'fr'`.
10. **Decimal cruzado o agrupación ambigua.** `3,5% monthly` con `'en'`; `1.200% anual`.

## 5. Copias internas

Este módulo **no importa** nada de otras carpetas `grok/`. Las piezas siguientes son copias internas, adaptadas a tasas:

- `normalizar.ts` — pliegue de dictado y tokens, misma disciplina que `grok/deudas` y `grok/cifras`.
- `numeros.ts` — enteros y decimales en dígitos y en palabras, copiados de la línea `grok/cifras` / `grok/deudas`, con decimal español `.` y `,`.
- `decimal.ts` — decimal exacto no negativo.
- `sujetos.ts` — recorte de artículos, posesivos y envoltorios de tarjeta/cuenta, misma convención ASCII que `grok/deudas`.
- `marcas.ts` — marcas de tanto, periodo, contexto y cercas propias de este lector.

## 6. Archivos

- `grok/intereses/index.ts` — boca pública
- `grok/intereses/leerInteres.ts` — lector y reexportación de tipos
- `grok/intereses/tipos.ts` — `Idioma`, `PeriodoInteres`, `LecturaInteres`
- `grok/intereses/normalizar.ts` — pliegue de dictado y tokens
- `grok/intereses/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/intereses/decimal.ts` — decimal exacto no negativo
- `grok/intereses/sujetos.ts` — normalización del sujeto
- `grok/intereses/marcas.ts` — marcas de tanto, periodo, contexto y cercas
- `grok/intereses/intereses.test.ts` — batería `node:test`
- `grok/intereses/LEEME.md` — este documento

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/intereses/*.test.ts"
```

```
▶ anual y mensual · español
  ✔ formas de periodo anual y mensual (4.60495ms)
✔ anual y mensual · español (5.27379ms)
▶ anual y mensual · inglés
  ✔ formas de periodo annual y monthly (1.103315ms)
✔ anual y mensual · inglés (1.234048ms)
▶ periodo omitido
  ✔ sin marca de periodo → periodo null (0.450916ms)
✔ periodo omitido (0.593094ms)
▶ sujeto omitido
  ✔ sin sujeto nombrado → sujeto null (0.257482ms)
✔ sujeto omitido (0.338415ms)
▶ normalización de sujeto
  ✔ artículos, posesivos y pliegue ASCII (0.75204ms)
✔ normalización de sujeto (0.97342ms)
▶ decimales y números hablados
  ✔ español · punto, coma y palabras (0.73452ms)
  ✔ inglés · punto y palabras (1.239592ms)
✔ decimales y números hablados (2.154107ms)
▶ cero y negativos
  ✔ 0% con contexto es tasa válida (0.208458ms)
  ✔ tasas negativas → null (0.214957ms)
✔ cero y negativos (0.589878ms)
▶ interés sin cifra
  ✔ interés sin número → null (0.243278ms)
✔ interés sin cifra (0.297756ms)
▶ interés no financiero
  ✔ curiosidad o interés personal → null (0.158733ms)
✔ interés no financiero (0.203259ms)
▶ porcentajes que no son interés
  ✔ descuentos, metas, propinas, impuestos, inflación y cifras desnudas → null (0.323297ms)
✔ porcentajes que no son interés (0.388265ms)
▶ importe monetario de interés
  ✔ cantidad de dinero de interés → null (0.139649ms)
✔ importe monetario de interés (0.188528ms)
▶ periodos no soportados y contradicción
  ✔ otro periodo o mensual + anual → null (0.253364ms)
✔ periodos no soportados y contradicción (0.294591ms)
▶ varias tasas o rangos
  ✔ más de una tasa o un rango → null (0.110607ms)
✔ varias tasas o rangos (0.146573ms)
▶ separación estricta de lengua
  ✔ clave del otro idioma → null (0.104085ms)
  ✔ idioma inválido, vacío o marca ausente → null (0.084643ms)
✔ separación estricta de lengua (0.234331ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (0.710587ms)
  ✔ la misma entrada produce la misma salida (0.381999ms)
✔ pureza y determinismo (1.166004ms)
ℹ tests 19
ℹ suites 15
ℹ pass 19
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 150.006348
```
