# Aproximaciones monetarias dictadas · `grok/aproximaciones`

Módulo autocontenido, puro y sin estado que lee **una frase** como **un** importe monetario aproximado. Si la frase trae una marca de aproximación del idioma pedido, pegada a un único importe estrictamente positivo y a una moneda inequívoca, devuelve `{ cantidad, moneda }`. Si la cifra es exacta, hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda y nunca se lee una cifra exacta como si fuera una aproximación.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas y marcas vive entero dentro de `grok/aproximaciones/`. No hay reloj, no hay estado mutable y no hay escrituras.

## 1. Forma de salida y boca pública

```ts
export type Idioma = 'es' | 'en';
export type LecturaAproximacion = {
  cantidad: number;
  moneda: string; // ISO-4217 inequívoco, p. ej. 'USD', 'DOP', 'NIO', 'EUR', 'MXN'
};

leerAproximacion(frase: string, idioma: Idioma): LecturaAproximacion | null
```

- Solo `'es'` y `'en'` se aceptan. Cualquier otro idioma, o un cruce de lengua, devuelve `null`.
- Hace falta una marca de aproximación **pegada** al importe: justo delante, o en posposición justo detrás de importe+moneda.
- Un preámbulo natural delante de la marca (o delante del importe, si la marca va detrás) sí entra: `gasté como 200 dólares`, `I spent about 50 dollars`.
- Residuo **después** del núcleo (importe, moneda y marca posterior si la hay) produce `null`.
- `cantidad` es finita y **estrictamente `> 0`**. `0` y los negativos salen `null`.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `index.ts` y `leerAproximacion.ts` exportan `leerAproximacion` y los tipos públicos.

### Separadores y números hablados

| Idioma | Decimal | Válido | Rechazo |
|---|---|---|---|
| `es` | `.` y `,` | `50.25`, `50,25` | `1.200`, `1,200` |
| `en` | solo `.` | `50.25` | `50,25`, `1.200`, `1,200` |

Un único separador seguido de **exactamente tres dígitos** (`1.200`, `1,200`) es ambiguo entre decimal y agrupación de miles → `null`. No se elige `1.2` ni `1200`. Los separadores mixtos (`1.200,50`) también salen `null`.

Números hablados: `como doscientos dólares`, `about fifty dollars`, `unos ochenta punto cinco euros`, `around eighty point five euros`. El guion de `thirty-five` se trata como espacio.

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

- `$` desnudo → `null`, también si más adelante aparece un ISO (`como $50 USD`).
- `pesos` / `peso` sin país → `null`.
- Si falta la moneda (`como 200`, `about 50`) → `null`.
- `dollars` con `'es'` y `dólares` con `'en'` → `null`.
- `€` y `£` sí entran: nombran EUR y GBP sin ambigüedad.
- `unos 50 pesos dominicanos` → `{ cantidad: 50, moneda: 'DOP' }`.

## 2. Censo de marcas de aproximación por idioma

Sin una marca válida del idioma pedido, pegada al importe, una cifra exacta **no** es una aproximación → `null`. Esa lectura pertenece a `grok/cifras/`.

### Español (`es`) · preposición

La marca va justo delante del importe (o de la moneda, si la moneda va delante):

- `como` — `como 200 dólares`
- `unos` — `unos 50 pesos dominicanos`
- `unas` — `unas 40 córdobas`
- `como unos` — `como unos 80 dólares`
- `como unas` — `como unas 25 euros`
- `cerca de` — `cerca de 120 euros`
- `alrededor de` — `alrededor de 300 córdobas`
- `más o menos` / `mas o menos` — `más o menos 30 dólares`
- `aproximadamente` — `aproximadamente 75 USD`
- `aprox` / `aprox.` — `aprox 60 euros`, `aprox. 60 euros`
- `casi` — `casi 90 dólares`
- `por ahí de` / `por ahi de` — `por ahí de 45 pesos mexicanos`

### Español (`es`) · posposición

La marca va justo detrás de importe+moneda:

- `más o menos` / `mas o menos` — `200 dólares más o menos`
- `aproximadamente` — `50 euros aproximadamente`
- `aprox` / `aprox.` — `80 USD aprox`, `80 USD aprox.`

### Inglés (`en`) · preposición

- `about` — `about 50 dollars`
- `around` — `around 200 USD`
- `roughly` — `roughly 75 euros`
- `approximately` — `approximately 40 pounds`
- `approx` / `approx.` — `approx 30 USD`, `approx. 30 USD`
- `nearly` — `nearly 90 dollars`
- `almost` — `almost 15 euros`
- `more or less` — `more or less 25 dollars`
- `close to` — `close to 60 USD`

### Inglés (`en`) · posposición

- `or so` — `50 dollars or so`
- `more or less` — `200 USD more or less`
- `approximately` — `75 euros approximately`
- `approx` / `approx.` — `40 pounds approx`

Preámbulos naturales delante de la marca, o delante del importe cuando la marca va detrás:

- `gasté como 200 dólares`
- `cuesta unos 50 pesos dominicanos`
- `fueron cerca de 120 euros`
- `pagué más o menos 30 dólares`
- `gasté 200 dólares más o menos`
- `I spent about 50 dollars`
- `it costs around 200 euros`
- `paid roughly 75 USD`

## 3. Fronteras explícitas

### Contra cifras exactas (`grok/cifras/`)

Una cifra con moneda y **sin** marca de aproximación no es de este lector:

- `200 dólares`, `50 dollars`, `gasté 200 dólares`, `I spent 50 USD` → `null`

### Contra rangos

Dos cifras no son el único importe hablado. El lector no elige un extremo ni un punto medio:

- `entre 40 y 50 dólares`
- `como entre 40 y 50 dólares`
- `unos 40 o 50 dólares`
- `de 40 a 50 euros`
- `between 40 and 50 dollars`
- `about 40 to 50 USD`
- `roughly 40 or 50 dollars`

Todas → `null`. `más o menos` / `more or less` / `or so` no se leen como rango: el `o` / `or` de esas marcas no une dos cifras.

### Contra horas y duraciones

- Hora: `como a las 5`, `alrededor de las 3 pm`, `around 5 pm`, `about 3 o'clock` → `null`
- Duración: `unos días`, `como 3 horas`, `about 3 days`, `roughly two weeks` → `null`
- Conteos llanos: `unos 5 libros`, `about 10 people` → `null`

### Contra `grok/intereses/` (en los dos sentidos)

Este lector no lee tasas ni importes de interés, aunque vengan con marca de aproximación. El lector de intereses, a su vez, no debe tratar estas frases como tasa o interés monetario exacto: aquí salen `null` y no se entrega un `{ cantidad, moneda }` de gasto.

- Tasas: `como 24% anual`, `alrededor del 3% mensual`, `about 24% APR`, `roughly 3 percent` → `null`
- Interés monetario: `como 24 dólares de interés`, `unos 50 dólares de intereses`, `about 50 dollars in interest`, `roughly 30 USD of interest` → `null`

### Contra `grok/cuotas/` (en los dos sentidos)

Este lector no lee cuotas, mensualidades ni pagos periódicos, aunque el importe sea aproximado. El lector de cuotas, a su vez, no debe tomar un gasto aproximado puntual como cuota: aquí un `como 200 dólares` sí entra, y una frase de cuota sale `null`.

- `como 12 cuotas de 80 dólares`
- `la cuota es como de 120 dólares`
- `unos 6 pagos de 50 euros`
- `about 12 payments of 80 dollars`
- `roughly 95 USD monthly payment`
- `about 6 installments of 50 euros`

Todas → `null`.

## 4. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Cifra exacta sin marca (frontera con `grok/cifras/`).** `200 dólares`, `50 dollars`, `gasté 200 dólares`, `I spent 50 USD`, `50 pesos dominicanos`, `120 euros`.
2. **Rangos disfrazados.** `entre 40 y 50 dólares`, `como entre 40 y 50 dólares`, `unos 40 o 50 dólares`, `de 40 a 50 euros`, `between 40 and 50 dollars`, `about 40 to 50 USD`, `roughly 40 or 50 dollars`.
3. **Marca sin cifra.** `como unos dólares`, `cerca de euros`, `about some dollars`, `roughly dollars`, `alrededor de dólares`.
4. **Hora.** `como a las 5`, `alrededor de las 3 pm`, `around 5 pm`, `about 3 o'clock`.
5. **Duración.** `unos días`, `como 3 horas`, `about 3 days`, `roughly two weeks`.
6. **Conteo llano, no dinero.** `unos 5 libros`, `about 10 people`.
7. **Tasa de interés (frontera con `grok/intereses/`).** `como 24% anual`, `alrededor del 3% mensual`, `about 24% APR`, `roughly 3 percent`.
8. **Importe o palabra de interés.** `como 24 dólares de interés`, `unos 50 dólares de intereses`, `about 50 dollars in interest`, `roughly 30 USD of interest`.
9. **Cuota o pago periódico (frontera con `grok/cuotas/`).** `como 12 cuotas de 80 dólares`, `la cuota es como de 120 dólares`, `unos 6 pagos de 50 euros`, `about 12 payments of 80 dollars`, `roughly 95 USD monthly payment`, `about 6 installments of 50 euros`.
10. **Moneda ambigua o ausente.** `como $50`, `about $50`, `como $50 USD`, `unos 50 pesos`, `about 50 pesos`, `como 200`, `about 50`.
11. **Cero o negativo.** `como 0 dólares`, `como cero dólares`, `about 0 dollars`, `about zero dollars`, `como -50 dólares`, `about -50 dollars`, `menos 50 dólares`.
12. **Varios importes.** `como 50 dólares y 20 euros`, `about 50 dollars and 20 euros`.
13. **Separación estricta de lengua.** `como 50 dollars` con `'es'`; `about 50 dólares` con `'en'`; `about 50 dollars` con `'es'`; `como 200 dólares` con `'en'`; `unos 50 pesos dominicanos` con `'en'`; `about 50 Dominican pesos` con `'es'`; `50 dollars or so` con `'es'`; `200 dólares más o menos` con `'en'`.
14. **Marca no pegada al importe, o residuo posterior.** `como ayer 200 dólares` no pega la marca; `como 200 dólares por favor` deja residuo.
15. **Separador ambiguo de tres dígitos, decimal inglés con coma, vacío o idioma inválido.** `como 1.200 dólares`, `about 1,200 dollars`, `about 50,25 dollars`, `como 1.200,50 dólares`, `""`, `idioma = 'fr'`.

## 5. Copias internas

Este módulo **no importa** nada de otras carpetas `grok/`. Las piezas siguientes son copias internas:

- `normalizar.ts` — pliegue de dictado y tokens. Conserva `us$`, `u$s` y `c$`; parte `$` desnudo, `€` y `£`; `aprox.` / `approx.` quedan sin punto. Adaptada de `grok/cuotas` / `grok/intereses`.
- `numeros.ts` — dígitos y palabras, con decimal español `.` y `,`, decimal inglés solo `.`, y rechazo de tres dígitos tras el separador. Adaptada de `grok/cuotas`.
- `decimal.ts` — decimal exacto no negativo. Adaptada de `grok/cuotas`.
- `monedas.ts` — tabla ISO, símbolos inequívocos (`US$`, `U$S`, `C$`, `€`, `£`), `DOP` / `UYU` y rechazo de `$` / `pesos` a secas. Adaptada de `grok/cuotas` / `grok/intereses` / `grok/deudas`.
- `marcas.ts` — marcas de aproximación en preposición y posposición, y cercas de rango, hora, duración, interés y cuota. Propia de este lector.

## 6. Archivos

- `grok/aproximaciones/index.ts` — boca pública
- `grok/aproximaciones/leerAproximacion.ts` — lector y reexportación de tipos
- `grok/aproximaciones/tipos.ts` — `Idioma`, `LecturaAproximacion`
- `grok/aproximaciones/normalizar.ts` — pliegue de dictado y tokens
- `grok/aproximaciones/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/aproximaciones/decimal.ts` — decimal exacto no negativo
- `grok/aproximaciones/monedas.ts` — monedas ISO y rechazo de formas ambiguas
- `grok/aproximaciones/marcas.ts` — marcas de aproximación y cercas
- `grok/aproximaciones/aproximaciones.test.ts` — batería `node:test`
- `grok/aproximaciones/LEEME.md` — este documento

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/aproximaciones/*.test.ts"
```

```
▶ marcas principales · español
  ✔ preposición, posposición, DOP y preámbulos (6.082117ms)
  ✔ decimales, hablados y otras monedas inequívocas (1.5124ms)
✔ marcas principales · español (8.282217ms)
▶ marcas principales · inglés
  ✔ preposition, postposition and natural preambles (2.105287ms)
  ✔ decimals, spoken numbers and unambiguous currencies (0.783206ms)
✔ marcas principales · inglés (3.062109ms)
▶ cifra exacta sin marca de aproximación
  ✔ pertenece a grok/cifras → null (0.323035ms)
✔ cifra exacta sin marca de aproximación (0.415867ms)
▶ rangos disfrazados
  ✔ dos cifras no son un único importe hablado → null (0.327196ms)
✔ rangos disfrazados (0.550903ms)
▶ marca sin cifra
  ✔ aproximación sin importe → null (0.203346ms)
✔ marca sin cifra (0.338875ms)
▶ aproximaciones que no son dinero
  ✔ hora → null (0.185861ms)
  ✔ duración → null (0.204539ms)
  ✔ conteos llanos → null (0.213968ms)
✔ aproximaciones que no son dinero (0.709541ms)
▶ moneda ambigua o ausente
  ✔ $ desnudo, pesos sin país y sin moneda → null (0.183619ms)
✔ moneda ambigua o ausente (0.241403ms)
▶ frontera con grok/intereses
  ✔ tasas → null (0.100772ms)
  ✔ importe de interés → null (0.082852ms)
✔ frontera con grok/intereses (0.238321ms)
▶ frontera con grok/cuotas
  ✔ cuotas y pagos periódicos → null (0.119833ms)
✔ frontera con grok/cuotas (0.160211ms)
▶ cero, negativo, varios importes, lengua y pureza de entrada
  ✔ cero y negativo → null (0.242949ms)
  ✔ varios importes → null (0.116109ms)
  ✔ separación estricta de lengua (0.107694ms)
  ✔ idioma inválido, vacío o separador ambiguo (0.117355ms)
✔ cero, negativo, varios importes, lengua y pureza de entrada (0.674489ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, azar ni escrituras (0.783482ms)
  ✔ la misma entrada produce la misma salida (0.307982ms)
✔ pureza y determinismo (1.182102ms)
ℹ tests 20
ℹ suites 11
ℹ pass 20
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 152.418608
```

