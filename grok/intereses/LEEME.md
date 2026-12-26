# Tasas e importes de interés dictados · `grok/intereses`

Módulo autocontenido, puro y sin estado que lee una frase dictada como **una** tasa de interés o como **un** importe de interés.

La tajada 1, `leerInteres`, lee una tasa. Si hay una sola cifra con marca de tanto (`%`, `por ciento`, `porciento`, `percent`, `per cent`) y contexto de interés, tasa, cobro o periodo, devuelve `{ sujeto, tasa, periodo }`. Si falta la marca, hay dos tasas, un periodo no soportado o una cerca del censo, devuelve `null`. La confianza gana a la cobertura: nunca se divide entre 100, nunca se convierte mes ↔ año y nunca se adivina el periodo.

La tajada 2, `leerInteresMonto`, lee un **importe** cobrado como interés. Si hay una sola cantidad `> 0` con moneda inequívoca y la palabra de interés del idioma pedido, devuelve `{ sujeto, cantidad, moneda }`. Las tasas de la tajada 1, el `$` desnudo, `pesos` sin país, el cero, los negativos y las demás cercas del censo salen `null`.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, sujetos, marcas y monedas vive entero dentro de `grok/intereses/`. No hay reloj, no hay estado mutable y no hay escrituras.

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
| `en` | `annual`, `annually`, `yearly`, `per year`, `a year`, `each year`, `every year`, `per annum`, `/year`, `/yr`, `APR`, `APY` |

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
6. El instrumento genérico a secas se conserva: `my card charges 24% per annum` → `card`.

| Dictado | `sujeto` |
|---|---|
| `La Visa me cobra 24% anual` | `visa` |
| `el préstamo es al 3% mensual` | `prestamo` |
| `my Visa charges 24% interest` | `visa` |
| `I pay 24% interest on my Visa` | `visa` |
| `La Visa cobra el 24 por ciento al año` | `visa` |
| `my card charges 24% per annum` | `card` |

### Toque de casa · periodo anual inglés y artículo colgante

Este toque queda declarado aquí, sin mover las 19 pruebas originales.

**Censo inglés de año, antes del toque.** El lector ya listaba `annual`, `annually`, `yearly`, `per year`, `a year`, `each year`, `every year`, `/year`, `/yr`, `APR`, `APY`. En aislamiento, `24% annually`, `24% a year` y `24% per year` sí leían `periodo: 'anio'`. Las formas que se quedaban cortas eran estas:

- `per annum` no estaba en el censo. Sin otra marca de contexto, `24% per annum` y `18.5 percent per annum` salían `null`. Con sujeto, `per annum` no se consumía y se filtraba: `my card charges 18% per annum` devolvía `sujeto: 'card per annum'` y `periodo: null`.
- `a year` / `per year` fallaban cuando el sujeto era el instrumento genérico a secas. `normalizarSujeto` trataba `card` / `account` solos como envoltorio vacío y devolvía `null`, y el lector tiraba la frase entera. Por eso `my card charges 18% a year` y `the card charges 18% per year` salían `null`, aunque el periodo sí se había reconocido. Esa colisión de sujeto, no un fallo de tokenizar `a year`, era la causa de los `null` en esas combinaciones.

**Censo inglés de año, después del toque.** `annual`, `annually`, `yearly`, `per year`, `a year`, `each year`, `every year`, `per annum`, `/year`, `/yr`, `APR`, `APY`. `per annum` se consume como periodo `'anio'` y nunca entra en `sujeto`. El instrumento genérico a secas (`card`, `account`, `tarjeta`, `cuenta`) se conserva como sujeto.

**Regla del borde final de `sujeto`.** Tras recoger los tokens que no son tasa, marca, periodo ni relleno, se recortan del **final** las palabras colgadas justo delante de la cifra:

- Se recortan, en español: `el`, `la`, `los`, `las`, `un`, `una`, `de`, `del`, `al`.
- Se recortan, en inglés: `the`, `a`, `an`, `of`.
- Esas mismas palabras también se marcan como usadas cuando van inmediatamente delante del número de la tasa (`cobra el 24%`).
- Se conservan en el interior del nombre: `de` en `tarjeta de credito`, `of` no aparece en sujetos ingleses típicos, y el instrumento o la marca (`visa`, `prestamo`, `card`, `banpro`).
- No se recorta un nombre propio ni un genérico de tipo (`credito`, `credit`).

Así, `La Visa cobra el 24 por ciento al año` → `sujeto: 'visa'`, no `visa el`.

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

## 6. Archivos de la tajada 1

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

## 8. Tajada 2 · `leerInteresMonto`

Lee un importe de interés dictado. Hace falta la palabra de interés del idioma (`interés` / `interes` / `intereses` en `'es'`; `interest` en `'en'`), **una** cantidad estrictamente positiva y **una** moneda inequívoca.

### 8.1 Forma de salida y boca pública

```ts
export type LecturaInteresMonto = {
  sujeto: string | null;
  cantidad: number;
  moneda: string; // ISO-4217, p. ej. 'USD', 'NIO', 'EUR', 'MXN'
};

leerInteresMonto(frase: string, idioma: Idioma): LecturaInteresMonto | null
```

- `cantidad` es el número tal como se dijo o se escribió. Dígitos con decimal: `.` y `,` en `'es'`; solo `.` en `'en'`. También números hablados, reutilizando `numeros.ts`. Tiene que ser finita y **`> 0`**.
- `moneda` es un código ISO 4217 en mayúsculas. Nunca se adivina.
- `sujeto` usa la misma normalización ASCII de la tajada 1, o `null` si la frase no nombra sujeto.
- El periodo del cobro **no** viaja en el objeto: el importe es un asiento, no una tasa.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `index.ts` exporta `leerInteres` y `leerInteresMonto`.

### 8.2 Juicios explícitos

**Sujeto omitido → `sujeto: null`.** Cuando el cobro es limpio y la frase no nombra tarjeta, cuenta, préstamo, banco ni persona, la lectura sigue en pie:

- `me cobraron 24 dólares de interés` → `{ sujeto: null, cantidad: 24, moneda: 'USD' }`
- `50 dollars in interest this month` → `{ sujeto: null, cantidad: 50, moneda: 'USD' }`
- `paid 50 USD in interest` → `{ sujeto: null, cantidad: 50, moneda: 'USD' }`

**Periodo del cobro omitido y recortado del sujeto.** `al mes`, `mensuales`, `este mes`, `el mes pasado`, `this month`, `last month`, `per month`, `monthly`, `anual`, `this year` no entran en `{ sujeto, cantidad, moneda }`. Esos tokens se consumen para que no se filtren a `sujeto`:

- `me cobraron 24 dólares de interés al mes` → `sujeto: null`
- `my Visa charged 50 USD in interest this month` → `sujeto: 'visa'`

La fecha o el periodo pertenecen a los lectores de fechas, de frecuencias o a la fecha del asiento.

**`0` y cantidades negativas → `null`.** Un asiento de interés tiene que ser `> 0`. `0 dólares de interés`, `cero dólares de interés`, `0 dollars in interest`, `-24 dólares de interés` y `menos 24 dólares de interés` salen `null`. Distinto de la tajada 1, donde `0%` sí es una tasa válida.

**Moneda ambigua → `null`.** El `$` desnudo y `pesos` / `peso` sin país no nombran un ISO único:

- `$50 in interest`, `$24 de interés`, `pago $50 de intereses mensuales` → `null`
- `200 pesos de interés`, `500 pesos in interest` → `null`
- `24 de interés` (sin moneda) → `null`

**`$` desnudo + código ISO → se queda fuera.** `"$50 USD in interest"` y `"$24 USD de interés"` salen `null`, aunque el código `USD` aparezca después del `$`. La regla es uniforme en las dos tajadas: el `$` desnudo se rechaza siempre, también si más adelante hay un ISO explícito. Entran, en cambio, los símbolos prefijados inequívocos (`US$`, `U$S`, `C$`) y el ISO suelto (`50 USD`). Motivo: un rechazo uniforme del `$` desnudo evita el conflicto o la ambigüedad entre símbolo y código, y entre las monedas que comparten `$`, y deja una sola cerca simple. No se abre una excepción que combine `$` con ISO.

Formas inequívocas, con disciplina de lengua en las palabras de moneda:

| Formas | Código |
|---|---|
| `dólares` / `dolar` (`es`), `dollars` / `dollar` (`en`), `USD`, `US$`, `U$S` | `USD` |
| `córdobas` / `cordoba`, `C$`, `NIO` | `NIO` |
| `euros` / `euro`, `€`, `EUR` | `EUR` |
| `libras` / `libras esterlinas` (`es`), `pounds` (`en`), `£`, `GBP` | `GBP` |
| `pesos mexicanos` (`es`), `Mexican pesos` (`en`), `MXN` | `MXN` |
| `pesos colombianos` / `COP` | `COP` |
| `pesos argentinos` / `ARS` | `ARS` |
| `pesos chilenos` / `CLP` | `CLP` |
| `soles` (`es`), `PEN` | `PEN` |
| `quetzales` / `GTQ` | `GTQ` |
| `lempiras` / `HNL` | `HNL` |
| `colones` / `CRC` | `CRC` |

`dollars` con `'es'` y `dólares` con `'en'` salen `null`. `córdobas` y `euros` valen en ambos idiomas.

**Normalización de `sujeto`.** La misma convención de la tajada 1: minúsculas, pliegue ASCII, artículos al frente recortados, envoltorio quitado solo si queda nombre propio, instrumento genérico a secas conservado.

| Dictado | `sujeto` |
|---|---|
| `la Visa me cobró 24 dólares de interés` | `visa` |
| `el préstamo me cobró 500 córdobas de intereses` | `prestamo` |
| `my Visa charged 50 USD in interest this month` | `visa` |
| `my card charged 30 dollars in interest` | `card` |
| `la tarjeta de credito me cobró 24 dólares de interés` | `tarjeta de credito` |
| `I was charged 50 dollars in interest` | `null` |
| `I was charged 50 dollars in interest by my Visa` | `visa` |
| `I was charged 50 dollars in interest on my Visa` | `visa` |
| `I got charged 30 USD in interest by Chase` | `chase` |

### 8.3 Censo de la tajada 2

Cada clase, con ejemplos. Todas devuelven `null` en `leerInteresMonto`, salvo donde se nombra `leerInteres`.

1. **Frontera de dos vías con la tajada 1.** Las tasas salen `null` en `leerInteresMonto`: `24% anual`, `3 percent a month`, `la Visa me cobra 24% de interés anual`, `24% APR`, `3% monthly`. Los importes monetarios siguen saliendo `null` en `leerInteres`: `24 dólares de interés al mes`, `pago $24 de intereses mensuales`, `500 córdobas de interés`, `$50 in interest per month`, `24 dollars of interest monthly`. Una frase mixta de tasa e importe también sale `null`: `la Visa cobra 24% anual y me cobró 50 dólares de interés`.
2. **Interés sin cifra de dinero.** `me cobra mucho interés`, `tiene intereses altos`, `charges a lot of interest`, `24 de interés`.
3. **Interés no financiero y sin intereses.** `perdí el interés`, `no tengo interés en 20 dólares`, `sin intereses`, `interest-free`.
4. **Cargos que no son interés.** `me cobraron 24 dólares de envío`, `pagué 50 dólares de comisión`, `charged 24 USD for shipping`, `paid 50 dollars in fees`, `50 USD shipping fee`, `24 dollars for coffee`. Sin la palabra de interés del idioma, no hay lectura.
5. **Moneda ambigua o ausente.** `$50 in interest`, `$24 de interés`, `200 pesos de interés`, `24 de interés`. También `$50 USD in interest` y `$24 USD de interés`: el `$` desnudo sigue fuera aunque haya ISO.
6. **Cero, negativos, rangos y varios montos.** `0 dólares de interés`, `-24 dólares de interés`, `entre 20 y 30 dólares de interés`, `20 y 30 dólares de interés`.
7. **Cruce de lengua, vacío o idioma inválido.** `24 dollars in interest` con `'es'`; `24 dólares de interés` con `'en'`; `idioma = 'fr'`; `""`.
8. **Palabra de interés del otro idioma.** `'es'` exige `interés` / `interes` / `intereses` y rechaza `interest`. `'en'` exige `interest` y rechaza `interés` / `intereses`.

### 8.3.1 Toque · voz pasiva inglesa

La revisión de casa encontró que `"I was charged 50 dollars in interest"` leía bien `cantidad` y `moneda`, pero devolvía `sujeto: 'was'`. El auxiliar de la pasiva no es el sujeto del cobro.

**Censo de auxiliares y perífrasis pasivas**, todos relleno, nunca `sujeto`:

- `was charged`, `were charged`
- `got charged`, `get charged`, `getting charged`
- `been charged`, `has been charged`, `have been charged`, `had been charged`
- `is charged`, `am charged`, `are charged`, `be charged`, `being charged`

También se consumen las preposiciones `by`, `on` y `from` delante del sujeto nombrado.

- Sin sujeto nombrado: `I was charged 50 dollars in interest`, `we were charged 30 USD in interest`, `I got charged 25 dollars in interest this month` → `sujeto: null`.
- Con sujeto nombrado: `I was charged 50 dollars in interest by my Visa` → `visa`; `… on my Visa` → `visa`; `I got charged 30 USD in interest by Chase` → `chase`.

`from` deja de tratarse como marca de rango en esta tajada: en `from Chase` nombra al sujeto, no un intervalo.

### 8.4 Copias internas de la tajada 2

Además de las copias de la tajada 1:

- `monedas.ts` — tabla ISO, símbolos inequívocos (`US$`, `U$S`, `C$`, `€`, `£`) y rechazo de `$` / `pesos` a secas. Copia interna adaptada de `grok/deudas` / `grok/transferencias`.
- `marcasMonto.ts` — palabra de interés obligatoria, cargos ajenos, periodo del cobro y relleno propios de este lector.
- `normalizar.ts` — se extendió para conservar `us$`, `u$s` y `c$` y para partir `€` y `£`. El `$` desnudo sigue siendo token propio.
- `marcas.ts` — `hayMoneda` de la tajada 1 ahora también ve `US$`, `U$S`, `C$`, `€`, `£`, `soles` y los ISO de la tajada 2, para que el importe monetario siga saliendo `null` en `leerInteres`.

### 8.5 Archivos

- `grok/intereses/index.ts` — boca pública (`leerInteres`, `leerInteresMonto`)
- `grok/intereses/leerInteres.ts` — lector de tasas
- `grok/intereses/leerInteresMonto.ts` — lector de importes
- `grok/intereses/tipos.ts` — `Idioma`, `PeriodoInteres`, `LecturaInteres`, `LecturaInteresMonto`
- `grok/intereses/normalizar.ts` — pliegue de dictado y tokens
- `grok/intereses/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/intereses/decimal.ts` — decimal exacto no negativo
- `grok/intereses/sujetos.ts` — normalización del sujeto
- `grok/intereses/marcas.ts` — marcas de tanto, periodo, contexto y cercas de la tajada 1
- `grok/intereses/marcasMonto.ts` — marcas y cercas de la tajada 2
- `grok/intereses/monedas.ts` — monedas ISO y rechazo de formas ambiguas
- `grok/intereses/intereses.test.ts` — batería de la tajada 1 (22 pruebas, sin tocar)
- `grok/intereses/intereses.v2.test.ts` — batería de la tajada 2
- `grok/intereses/LEEME.md` — este documento

## 9. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/intereses/*.test.ts"
```

```
▶ anual y mensual · español
  ✔ formas de periodo anual y mensual (4.666947ms)
✔ anual y mensual · español (7.718265ms)
▶ anual y mensual · inglés
  ✔ formas de periodo annual y monthly (1.626704ms)
✔ anual y mensual · inglés (1.731833ms)
▶ periodo omitido
  ✔ sin marca de periodo → periodo null (0.458397ms)
✔ periodo omitido (0.59672ms)
▶ sujeto omitido
  ✔ sin sujeto nombrado → sujeto null (1.347636ms)
✔ sujeto omitido (1.448601ms)
▶ normalización de sujeto
  ✔ artículos, posesivos y pliegue ASCII (0.763534ms)
✔ normalización de sujeto (0.983721ms)
▶ decimales y números hablados
  ✔ español · punto, coma y palabras (0.584621ms)
  ✔ inglés · punto y palabras (0.267306ms)
✔ decimales y números hablados (1.011438ms)
▶ cero y negativos
  ✔ 0% con contexto es tasa válida (0.184868ms)
  ✔ tasas negativas → null (0.201445ms)
✔ cero y negativos (0.539851ms)
▶ interés sin cifra
  ✔ interés sin número → null (0.247158ms)
✔ interés sin cifra (0.300957ms)
▶ interés no financiero
  ✔ curiosidad o interés personal → null (0.126817ms)
✔ interés no financiero (0.167404ms)
▶ porcentajes que no son interés
  ✔ descuentos, metas, propinas, impuestos, inflación y cifras desnudas → null (0.309812ms)
✔ porcentajes que no son interés (0.35917ms)
▶ importe monetario de interés
  ✔ cantidad de dinero de interés → null (0.141819ms)
✔ importe monetario de interés (0.179096ms)
▶ periodos no soportados y contradicción
  ✔ otro periodo o mensual + anual → null (0.251665ms)
✔ periodos no soportados y contradicción (0.288832ms)
▶ varias tasas o rangos
  ✔ más de una tasa o un rango → null (0.113178ms)
✔ varias tasas o rangos (0.148632ms)
▶ separación estricta de lengua
  ✔ clave del otro idioma → null (0.109377ms)
  ✔ idioma inválido, vacío o marca ausente → null (0.083508ms)
✔ separación estricta de lengua (0.237754ms)
▶ toque · periodo anual inglés a year / per year / per annum
  ✔ a year, per year y per annum con % y percent, entero y decimal (0.387693ms)
  ✔ con sujeto · per annum no se filtra al sujeto (0.459151ms)
✔ toque · periodo anual inglés a year / per year / per annum (0.907643ms)
▶ toque · artículo colgante en sujeto español
  ✔ el artículo delante de la cifra no entra en sujeto (0.37895ms)
✔ toque · artículo colgante en sujeto español (0.431939ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (0.927725ms)
  ✔ la misma entrada produce la misma salida (0.318219ms)
✔ pureza y determinismo (1.32185ms)
▶ v2 · importe de interés · español
  ✔ dígitos, decimales, palabras y monedas inequívocas (7.233564ms)
✔ v2 · importe de interés · español (7.878365ms)
▶ v2 · importe de interés · inglés
  ✔ digits, decimals, spoken numbers and unambiguous currencies (2.790641ms)
✔ v2 · importe de interés · inglés (2.895732ms)
▶ v2 · sujeto nombrado y omitido
  ✔ con sujeto · tarjeta, préstamo e instrumento genérico (1.18965ms)
  ✔ sin sujeto nombrado → sujeto null (0.370439ms)
✔ v2 · sujeto nombrado y omitido (1.698371ms)
▶ v2 · periodo del cobro no viaja y no se filtra al sujeto
  ✔ al mes, este mes, this month y per month se consumen (1.633735ms)
✔ v2 · periodo del cobro no viaja y no se filtra al sujeto (1.879415ms)
▶ v2 · frontera de dos vías con la tajada 1
  ✔ tasas → null en leerInteresMonto (0.309083ms)
  ✔ importes monetarios → null en leerInteres (0.496271ms)
  ✔ frase mixta de tasa e importe → null (0.181309ms)
✔ v2 · frontera de dos vías con la tajada 1 (1.190418ms)
▶ v2 · interés sin cifra de dinero
  ✔ interés sin monto → null (0.283456ms)
✔ v2 · interés sin cifra de dinero (0.399446ms)
▶ v2 · interés no financiero y sin intereses
  ✔ curiosidad, sin intereses e interest-free → null (0.227375ms)
✔ v2 · interés no financiero y sin intereses (0.282563ms)
▶ v2 · cargos que no son interés
  ✔ envío, comisión, shipping y fees → null (0.150807ms)
✔ v2 · cargos que no son interés (0.194112ms)
▶ v2 · moneda ambigua o ausente
  ✔ $ desnudo, pesos sin país y sin moneda → null (0.16888ms)
✔ v2 · moneda ambigua o ausente (0.208609ms)
▶ v2 · toque · voz pasiva inglesa
  ✔ auxiliares pasivos sin sujeto nombrado → sujeto null (0.421662ms)
  ✔ sujeto nombrado tras by / on / from · preposiciones fuera de sujeto (0.373241ms)
✔ v2 · toque · voz pasiva inglesa (0.88956ms)
▶ v2 · cero, negativos, rangos y varios montos
  ✔ 0, negativos, rangos y dos cantidades → null (0.239717ms)
✔ v2 · cero, negativos, rangos y varios montos (0.289639ms)
▶ v2 · separación estricta de lengua
  ✔ clave del otro idioma → null (0.124027ms)
  ✔ idioma inválido o vacío → null (0.066889ms)
✔ v2 · separación estricta de lengua (0.252149ms)
▶ v2 · pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (1.064148ms)
  ✔ la misma entrada produce la misma salida (0.450362ms)
✔ v2 · pureza y determinismo (1.594818ms)
ℹ tests 41
ℹ suites 30
ℹ pass 41
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 195.910822
```
