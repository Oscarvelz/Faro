# Cambios de moneda dictados · `grok/cambio`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como un solo cambio de moneda. Si la frase es un cambio limpio —dos montos, o un monto con tasa nombrada y ambas monedas— devuelve el resultado del contrato. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda destino, nunca se extrae un cambio de dentro de una oración y nunca se fabrica una tasa.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números y monedas vive entero dentro de `grok/cambio/`.

## Qué se construyó

Boca pública:

```ts
export type Idioma = 'es' | 'en';
export type CodigoMoneda = string;

export type ResultadoCambio = {
  cantidadOrigen: number;
  monedaOrigen: CodigoMoneda;
  cantidadDestino: number;
  monedaDestino: CodigoMoneda;
  tasa: number;
  tasaEsCalculada: boolean;
  cantidadDestinoEsCalculada: boolean;
};

leerCambio(frase: string, idioma: Idioma): ResultadoCambio | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`en el banco`, `ayer`, `a las 3 pm`, `cada mes`, `downtown`) produce `null`.
- Todas las cantidades y la tasa son finitas y estrictamente `> 0`.
- `monedaOrigen` y `monedaDestino` son códigos ISO 4217 en mayúsculas y **siempre difieren**.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- No hay reloj, no hay estado y no hay escrituras.

## Forma del resultado

Hay dos formas puras.

**Forma 1 — dos montos.** `tasaEsCalculada: true`, `cantidadDestinoEsCalculada: false`.

Orden directo (el primero es origen, el segundo es destino):

- ES: `Cambié <X> <M1> y me dieron <Y> <M2>`, `Cambié <X> <M1> y recibí <Y> <M2>`, `Cambié <X> <M1> por <Y> <M2>`. También `cambiamos`, `cambiaron`, `cambiaste`.
- EN: `(I) exchanged/changed/converted/swapped <X> <M1> for <Y> <M2>`, `(I) exchanged/changed/converted <X> <M1> and got/received <Y> <M2>`.

Orden invertido (`me dieron Y por X` → `Y` es destino, `X` es origen):

- ES: `Me dieron <Y> <M2> por <X> <M1>`, `Recibí <Y> <M2> por <X> <M1>`.
- EN: `They gave me <Y> <M2> for <X> <M1>`, `(I) got/received <Y> <M2> for <X> <M1>`.

**Regla de origen en el orden invertido.** En `Me dieron 3.650 córdobas por 100 dólares`, el monto que sigue a `por` / `for` es el origen: `cantidadOrigen = 100`, `monedaOrigen = USD`, `cantidadDestino = 3650`, `monedaDestino = NIO`. El módulo no invierte esa lectura.

**Forma 2 — tasa nombrada.** `tasaEsCalculada: false`, `cantidadDestinoEsCalculada: true`.

Hace falta el monto de origen, **las dos monedas nombradas** y la tasa detrás del marcador explícito `a` (`es`) o `at` (`en`). Si falta la moneda destino, sale `null`: nunca se adivina.

- ES: `Cambié <X> <M1> a <M2> a <T>`, `Cambié <X> <M1> a <T> <M2>`, `Cambié <X> <M1> a <T> <M2> por <M1_singular>`, `Cambié <X> <M1> por <M2> a <T>`.
- EN: `(I) exchanged/changed/converted <X> <M1> to/into/for <M2> at <T>`, `(I) exchanged/changed/converted <X> <M1> at <T> <M2>`, `(I) exchanged/changed/converted <X> <M1> at <T> <M2> per <M1_singular>`.

En `a <T> <M2> por <M1>` / `at <T> <M2> per <M1>`, la moneda que sigue a `por` / `per` tiene que ser la de origen. Si no coincide, `null`.

## Redondeo

Aritmética interna en enteros/`bigint`. El `number` IEEE se construye al final.

- **Tasa calculada (forma 1):** `tasa = roundHalfAwayFromZero(cantidadDestino / cantidadOrigen, 4)`. Cuatro decimales, mitad lejos de cero. Si el cociente es exacto con menos plazas, se deja exacto: `3650 / 100 = 36.5`. Ejemplo de mitad: `1 / 32 = 0.03125` → `0.0313`.
- **Destino calculado (forma 2):** `cantidadDestino = roundHalfAwayFromZero(cantidadOrigen * tasa, 2)`. Dos decimales, mitad lejos de cero. Ejemplo: `3 * 1.1150 = 3.345` → `3.35`.

## Separadores y números hablados

| Idioma | Miles | Decimal | Válido | Cruzado → `null` |
|---|---|---|---|---|
| `es` | `.` en grupos de 3 | `,` | `3.650`, `36,5`, `1.200,50` | `3,650`, `36.5`, `1,200.50` |
| `en` | `,` en grupos de 3 | `.` | `3,650`, `36.5`, `1,200.50` | `3.650`, `36,5`, `1.200,50` |

Un token con la agrupación de miles del **otro** idioma (`1–3` dígitos + grupos de exactamente 3) se rechaza aunque pudiera leerse como decimal de este idioma. Por eso `3,650` en `es` y `3.650` en `en` salen `null`.

Números hablados de 0 a millones, en ambos idiomas: `cien`, `tres mil seiscientos cincuenta`, `un millón`, `two hundred`, `seven thousand three hundred`, `one million`. Decimales hablados: `treinta y seis punto cinco` / `treinta y seis coma cinco` (`es`); `thirty-six point five` / `thirty six point five` (`en`).

## Tabla de monedas

| Formas aceptadas | Código |
|---|---|
| `dólar(es)`, `dollar(s)`, `dólares estadounidenses`, `US dollars`, `USD` | `USD` |
| `córdoba(s)`, `cordoba(s)`, `NIO` | `NIO` |
| `euro(s)`, `EUR` | `EUR` |
| `colón` / `colon`, `colones`, `CRC` | `CRC` |
| `pesos mexicanos`, `peso mexicano`, `Mexican pesos`, `MXN` | `MXN` |
| `libra(s)`, `pound(s)`, `libras esterlinas`, `pounds sterling`, `GBP` | `GBP` |
| `dólares canadienses`, `Canadian dollars`, `CAD` | `CAD` |
| `quetzal(es)`, `GTQ` | `GTQ` |
| `lempira(s)`, `HNL` | `HNL` |
| `real(es)`, `reais`, `BRL` | `BRL` |
| `yen`, `yenes`, `JPY` | `JPY` |
| `pesos colombianos` / `Colombian pesos`, `COP` | `COP` |
| `pesos argentinos` / `Argentine pesos`, `ARS` | `ARS` |
| otros ISO 4217 de tres letras (`PEN`, `CHF`, `CRC`, …) | el mismo código |

Decisiones declaradas:

- `dólares` / `dollars` a secas → `USD` (uso de Faro y de la región). El dólar canadiense exige `canadienses` / `Canadian`.
- `colones` a secas → `CRC`.
- `libras` / `pounds` a secas → `GBP`.
- **`pesos` / `peso` a secas → `null`**: ambiguo entre MXN, COP, ARS, UYU, DOP, CUP, CLP y otras.
- **`$` desnudo → `null`**: no nombra una moneda única. Lo mismo para `€`, `£` y `¥`.

`córdobas` se acepta en ambos idiomas: el dictado de ejemplo mezcla `dollars` con `córdobas`. `dollars` con `idioma: 'es'` y `dólares` con `idioma: 'en'` salen `null`.

## Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Falta la moneda destino con tasa nombrada.** `Cambié 100 dólares a 36,5`, `Exchanged 100 dollars at 36.5`, `Lo cambié a treinta y seis punto cinco`. Sin las dos monedas no hay cambio; el módulo no inventa el destino.
2. **Un solo monto o una sola moneda.** `Cambié 100 dólares`, `Me dieron córdobas`, `Exchanged 100 dollars`. Falta un lado del cambio.
3. **Tasa sin marcador `a` / `at`.** `Cambié 100 dólares, 36,5 córdobas`, `Exchanged 100 dollars, 36.5 córdobas`. Sin el marcador, `36,5` podría ser tasa o un segundo monto mal dicho.
4. **Misma moneda en ambos lados.** `Cambié 100 dólares por 90 dólares`, `Exchanged 100 dollars for 90 dollars`, `Cambié 100 euros a euros a 1,1`. Un cambio exige dos códigos distintos.
5. **Tres montos en la frase.** `Cambié 100 dólares por 3.650 córdobas a 36,5`, `Exchanged 100 dollars for 3,650 córdobas at 36.5`. Hay dos montos y una tasa: dos formas a la vez.
6. **Rangos y aproximaciones.** `Cambié como 100 dólares por 3.650 córdobas`, `Cambié 100 o 200 dólares por 3.650 córdobas`, `Exchanged about 100 dollars for 3,650 córdobas`. La cantidad no es un número exacto.
7. **Dos cambios en una frase.** `Cambié 100 dólares por 3.650 córdobas y 50 euros por 2.000 córdobas`. El contrato pide un solo cambio.
8. **Fechas, horas, duraciones o frecuencias.** `Ayer cambié 100 dólares por 3.650 córdobas`, `Cambié 100 dólares por 3.650 córdobas a las 3 pm`, `Cambio 100 dólares por 3.650 córdobas cada mes`, `Yesterday I exchanged 100 dollars for 3,650 córdobas`. El calendario, el reloj, el lapso o la costumbre quedan fuera de esta tajada.
9. **Residuo no consumido.** `Cambié 100 dólares por 3.650 córdobas en el banco`, `Exchanged 100 dollars for 3,650 córdobas downtown`. La frase entera tiene que ser el cambio.
10. **Nombre o símbolo ambiguo.** `pesos` sin país, `$` desnudo: `Cambié 100 pesos por 3.650 córdobas`, `Exchanged $100 for 3,650 córdobas`.
11. **Cero o negativo.** `Cambié 0 dólares por 100 córdobas`, `Cambié -100 dólares por 3.650 córdobas`. Cantidades y tasas tienen que ser `> 0`.
12. **Cruce de lengua y separador cruzado.** `Cambié 100 dólares por 3,650 córdobas` con `es`; `Exchanged 100 dollars for 3.650 córdobas` con `en`; frase española con `idioma: 'en'`. El separador o la lengua no coinciden con el `idioma` pedido.

Otras entradas que también salen `null`, sin ser una clase nueva: frase vacía, idioma inválido, `ciento` suelto, y `un millón de dólares` (el `de` es residuo).

## Archivos creados

- `grok/cambio/index.ts` — boca pública
- `grok/cambio/leerCambio.ts` — lector y reexportación de tipos
- `grok/cambio/tipos.ts` — `Idioma`, `CodigoMoneda`, `ResultadoCambio`
- `grok/cambio/normalizar.ts` — pliegue de dictado y tokens
- `grok/cambio/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/cambio/monedas.ts` — tabla ISO y rechazo de `pesos` / `$`
- `grok/cambio/redondeo.ts` — mitad lejos de cero (4 y 2 decimales)
- `grok/cambio/cambio.test.ts` — batería `node:test`
- `grok/cambio/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/cambio/`.

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/cambio/*.test.ts"
```

```
▶ forma 1 · español · orden directo
  ✔ cambié X M1 y me dieron / y recibí / por Y M2 (3.990684ms)
  ✔ cambiamos / cambiaron / cambiaste (0.615733ms)
  ✔ otras plazas y dígitos sin miles (0.277049ms)
✔ forma 1 · español · orden directo (5.676694ms)
▶ forma 1 · español · orden invertido
  ✔ me dieron Y M2 por X M1 → origen = X (0.394532ms)
✔ forma 1 · español · orden invertido (0.486473ms)
▶ forma 1 · inglés · orden directo e invertido
  ✔ exchanged / changed / converted / swapped X for Y (0.614813ms)
  ✔ and got / and received (0.254904ms)
  ✔ they gave me / I got / I received Y for X (0.398677ms)
✔ forma 1 · inglés · orden directo e invertido (1.517604ms)
▶ forma 1 · tasa calculada y redondeo
  ✔ 3650 / 100 = 36.5 exacto a 4 decimales (0.169701ms)
  ✔ mitad lejos de cero a 4 decimales (0.352198ms)
✔ forma 1 · tasa calculada y redondeo (0.81927ms)
▶ forma 2 · tasa nombrada · español
  ✔ a M2 a T / a T M2 / a T M2 por M1 / por M2 a T (1.008882ms)
  ✔ destino calculado a 2 decimales (0.251769ms)
✔ forma 2 · tasa nombrada · español (1.356159ms)
▶ forma 2 · tasa nombrada · inglés
  ✔ to/into/for M2 at T · at T M2 · at T M2 per M1 (0.645776ms)
✔ forma 2 · tasa nombrada · inglés (0.709067ms)
▶ números hablados y separadores
  ✔ español · palabras y decimales hablados (0.648731ms)
  ✔ inglés · palabras y point (0.424027ms)
  ✔ separadores del idioma (0.304797ms)
  ✔ millones hablados y dictado con bordes (0.183927ms)
✔ números hablados y separadores (1.680075ms)
▶ censo de ambigüedad · cada clase → null
  ✔ 1 · falta moneda destino con tasa nombrada (0.470538ms)
  ✔ 2 · un solo monto o una sola moneda (0.206912ms)
  ✔ 3 · tasa sin marcador a/at (0.112543ms)
  ✔ 4 · misma moneda en ambos lados (0.151786ms)
  ✔ 5 · tres montos en la frase (0.139796ms)
  ✔ 6 · rangos y aproximaciones (0.087762ms)
  ✔ 7 · dos cambios en una frase (0.080468ms)
  ✔ 8 · fechas, horas, duraciones o frecuencias (0.082492ms)
  ✔ 9 · residuo no consumido (0.094456ms)
  ✔ 10 · moneda o símbolo ambiguo (0.067694ms)
  ✔ 11 · cero o negativo (0.128881ms)
  ✔ 12 · cruce de lengua y separador cruzado (0.146178ms)
✔ censo de ambigüedad · cada clase → null (3.150851ms)
▶ bordes e idioma inválido
  ✔ vacío, basura e idioma inválido → null (0.101847ms)
  ✔ códigos ISO y pesos con país (0.204694ms)
✔ bordes e idioma inválido (0.393026ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.673735ms)
  ✔ la misma entrada produce la misma salida (0.225458ms)
✔ pureza y determinismo (0.996069ms)
ℹ tests 32
ℹ suites 10
ℹ pass 32
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 151.860784
```
