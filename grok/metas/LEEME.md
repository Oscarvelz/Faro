# Metas financieras dictadas · `grok/metas`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **una** meta financiera: lo que la persona quiere ahorrar, alcanzar, tener o bajar a un objetivo, opcionalmente para un sujeto/cuenta y opcionalmente con un plazo. Si la frase es una meta limpia —marcador de meta, cantidad, moneda nombrada y, si hay plazo, un `hoy` válido— devuelve `{ cantidad, moneda, sujeto, fecha }`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se extrae una meta de dentro de una oración y nunca se lee el reloj.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. El análisis de números, monedas, sujetos y calendario vive entero dentro de `grok/metas/`, con la misma disciplina de `grok/cifras`, `grok/fechas`, `grok/cambio`, `grok/saldos` y `grok/deudas`. El calendario usa aritmética civil entera (algoritmos de Howard Hinnant): no hay reloj, no hay `Math.random` y no hay escrituras.

## 1. Boca pública y forma del resultado

```ts
export type Idioma = 'es' | 'en';
export type CodigoMoneda = string;

export type ResultadoMeta = {
  cantidad: number;
  moneda: CodigoMoneda;
  sujeto: string | null;
  fecha: string | null;
};

leerMeta(frase: string, idioma: Idioma, hoy?: string): ResultadoMeta | null
```

- La frase entera tiene que consumirse. Cualquier residuo (`porque sí`, `cada mes`, `a las 3 pm`) produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `cantidad` es finita y `>= 0`. El cero solo entra en las formas de baja a cero (decisión 3.a).
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `sujeto` es la cuenta, tarjeta o propósito normalizado, o `null` si la frase no nombra sujeto.
- `fecha` es el plazo ISO `YYYY-MM-DD` cuando la frase trae un ancla y `hoy` es un día gregoriano real; sin plazo, `fecha` es `null`.
- **Sin `hoy`:** no se intenta ninguna forma con plazo. Una frase con ancla temporal (relativa, mes nombrado o fecha nombrada, incluso con año explícito) devuelve `null` **sin leer ningún reloj**. Una meta sin plazo se lee igual y devuelve `fecha: null`.
- **Con `hoy`:** se valida estrictamente como `YYYY-MM-DD` gregoriano real, incluidos bisiestos. `2026-02-30`, `2026-13-01` o `not-a-date` → `null`, también si la frase no trae plazo.
- No hay reloj, no hay estado y no hay escrituras.

### Normalización de `sujeto`

Los tokens del sujeto se pliegan igual que el resto del dictado: minúsculas, sin diacríticos, espacios colapsados. Luego:

1. Se quitan, de forma repetida, artículos y posesivos al frente: `la`, `el`, `los`, `las`, `mi`, `mis`, `un`, `una`, `the`, `my`, `a`, `an`, `our`.
2. Envoltorios de tarjeta o cuenta se quitan **solo** si queda un nombre propio: `en la cuenta de Banpro` → `banpro`, `la Visa` → `visa`, `the Visa card` → `visa`.
3. Un tipo genérico se conserva: `cuenta de ahorros`, `savings account`.
4. El propósito también se pliega: `el viaje` → `viaje`, `the trip` → `trip`.

| Dictado | `sujeto` |
|---|---|
| `en Banpro` | `banpro` |
| `en la cuenta de Banpro` | `banpro` |
| `en la cuenta de ahorros` | `cuenta de ahorros` |
| `para el viaje` | `viaje` |
| `la Visa` | `visa` |
| `the Visa card` | `visa` |
| `the savings account` | `savings account` |
| `for the trip` | `trip` |

Si la frase no nombra sujeto, `sujeto` es `null`. Un nombre vacío, un pronombre o la palabra `cuenta` / `account` / `tarjeta` / `card` a secas produce `null`. Este lector **no** casa el nombre con las cuentas del libro.

## 2. Marcadores de meta y patrones

Un marcador de meta, deseo u objetivo es obligatorio. Sin él no hay meta hablada.

### Español (`es`)

| Patrón | Ejemplo |
|---|---|
| `Quiero ahorrar <X> <M>` | `Quiero ahorrar 500 dólares` |
| `Mi meta es ahorrar <X> <M>` | `Mi meta es ahorrar 500 dólares` |
| `Quiero juntar <X> <M>` | `Quiero juntar 500 dólares` |
| `Mi meta es juntar <X> <M>` | `Mi meta es juntar 500 dólares` |
| `Quiero llegar a <X> <M>` | `Quiero llegar a 1.000 dólares` |
| `Mi meta es llegar a <X> <M>` | `Mi meta es llegar a 1.000 dólares` |
| `Quiero tener <X> <M>` | `Quiero tener 500 dólares` |
| `Mi meta es tener <X> <M>` | `Mi meta es tener 500 dólares` |
| `Mi meta es <X> <M>` | `Mi meta es 5.000 dólares para diciembre` |
| `Mi meta es bajar <Sujeto> a <X> <M>` | `Mi meta es bajar la Visa a cero dólares` |
| `Quiero bajar <Sujeto> a <X> <M>` | `Quiero bajar la Visa a 0 dólares` |
| `Mi meta es llevar <Sujeto> a <X> <M>` | `Mi meta es llevar la Visa a 200 dólares` |
| `Quiero llevar <Sujeto> a <X> <M>` | `Quiero llevar la Visa a cero dólares` |

`Yo` inicial es opcional: `Yo quiero ahorrar 500 dólares`.

Sujeto opcional: `en <Cuenta>` / `para <Propósito>` (`en Banpro`, `en la cuenta de ahorros`, `para el viaje`, `para la casa`).

Plazo opcional: `para <Fecha>`, `antes del <Fecha>`, `el <Fecha>` cuando es claramente una fecha.

Órdenes admitidos: `Quiero ahorrar 1.000 dólares para el viaje para diciembre`, `Para diciembre quiero ahorrar 1.000 dólares en Banpro`, `Quiero ahorrar 500 dólares en Banpro para el 15 de marzo`.

### Inglés (`en`)

| Patrón | Ejemplo |
|---|---|
| `I want to save <X> <M>` | `I want to save 500 dollars` |
| `My goal is to save <X> <M>` | `My goal is to save 500 dollars` |
| `I want to reach <X> <M>` | `I want to reach 1,000 dollars` |
| `My goal is to reach <X> <M>` | `My goal is to reach 1,000 dollars` |
| `I want to have <X> <M>` | `I want to have 500 dollars` |
| `My goal is to have <X> <M>` | `My goal is to have 500 dollars` |
| `My goal is <X> <M>` | `My goal is 5,000 dollars` |
| `My goal is to bring <Subject> [down] to <X> <M>` | `My goal is to bring the Visa down to zero dollars` |
| `I want to bring <Subject> [down] to <X> <M>` | `I want to bring the Visa to 0 dollars` |
| `My goal is to get <Subject> [down] to <X> <M>` | `My goal is to get the Visa down to 150 dollars` |
| `I want to get <Subject> [down] to <X> <M>` | `I want to get the Visa card to 0 dollars` |

Sujeto opcional: `in <Account>` / `for <Purpose>` (`in Banpro`, `for the trip`).

Plazo opcional: `by <Date>`.

Órdenes admitidos: `By December, I want to save 1,000 dollars`, `I want to save 1,000 dollars for the trip by December`.

## 3. Tres decisiones de diseño

### (a) Cantidad cero (`cantidad === 0`)

`cantidad === 0` (`0`, `cero`, `zero`) se acepta **solo** en formas de baja a cero, donde hay un sujeto (tarjeta, deuda o cuenta) **y** la moneda está nombrada. Así `moneda` sigue siendo un ISO 4217 no nulo, sin inventar código:

- `Mi meta es bajar la Visa a cero dólares` → `{ cantidad: 0, moneda: 'USD', sujeto: 'visa', fecha: null }`
- `Quiero bajar la Visa a 0 dólares`
- `Quiero llevar la Visa a cero dólares`
- `My goal is to bring the Visa down to zero dollars`
- `I want to bring the Visa to 0 dollars`

Una meta de ahorro o acumulación con cero (`Quiero ahorrar 0 dólares`, `I want to save 0 dollars`) y cualquier cantidad negativa (`-100`, `-500`) salen `null`. `Mi meta es bajar la Visa a cero` sin moneda también sale `null`: la regla de moneda obligatoria no se relaja.

**Motivo.** Bajar una deuda a cero es un objetivo real y frecuente. Ahorrar cero no es una meta. Inventar la moneda rompería un libro de dos monedas.

### (b) Día del mes nombrado y vuelco de año

Un plazo de mes nombrado (`para diciembre`, `para marzo`, `by December`, `by March`, o con año explícito `para diciembre de 2027`, `by December 2027`) se resuelve al **último día civil de ese mes** (28/29/30/31 y bisiestos incluidos), porque el plazo mensual cierra al terminar el mes.

Sin año explícito: si el último día de ese mes en el año de `hoy` es `>= hoy`, se usa el año de `hoy`; si ese mes ya cerró del todo (`último día < hoy`), se pasa a `hoyYear + 1`.

Fechas nombradas sin año (`para el 15 de marzo`, `by March 15`): si `hoyYear-MM-DD >= hoy`, se usa el año de `hoy`; si `< hoy`, se pasa a `hoyYear + 1`, exigiendo validez de bisiesto para el 29 de febrero.

Plazos relativos futuros:

| Dictado | Día devuelto |
|---|---|
| `para el mes que viene` / `para el próximo mes` / `by next month` | último día civil del mes siguiente |
| `para el año que viene` / `para el próximo año` / `by next year` | 31 de diciembre de `hoyYear + 1` |
| `para fin de mes` / `para este mes` / `by the end of the month` | último día civil del mes de `hoy` |
| `para fin de año` / `para este año` / `by the end of the year` | 31 de diciembre del año de `hoy` |
| `para la próxima semana` / `para la semana que viene` / `by next week` | domingo de la semana lunes–domingo siguiente |
| `para mañana` / `by tomorrow` | `hoy + 1 día` |

**Plazo pasado (`resolved < hoy`).** Cualquier plazo estrictamente anterior a `hoy` —relativo (`para el mes pasado`, `para ayer`, `by last month`, `by yesterday`) o con año explícito pasado (`para el 5 de diciembre de 2025` con `hoy = 2026-12-19`)— no es una meta viva y sale `null`.

Ejemplos con `hoy = 2026-12-19`:

- `para diciembre` → `2026-12-31`
- `para marzo` → `2027-03-31`
- `para el 15 de marzo` → `2027-03-15`
- `para el 25 de diciembre` → `2026-12-25`
- `para el mes que viene` → `2027-01-31`
- `para la próxima semana` → `2026-12-27` (hoy es sábado; el domingo de la semana siguiente es 27)

`hoy = 2024-01-10` y `para febrero` → `2024-02-29`. `hoy = 2025-01-10` y `para febrero` → `2025-02-28`.

**Motivo.** Un mes nombrado no es un día suelto: la meta mensual se cumple al cierre. El vuelco evita devolver un plazo ya vencido cuando el mes o el día de este año ya pasó. Un plazo pasado no describe una meta vigente.

### (c) Frontera con programa / movimiento

Se separa estrictamente por **marcador de meta frente a verbo de movimiento**. Una meta exige un marcador explícito de meta, deseo u objetivo (`quiero ahorrar`, `mi meta es`, `quiero llegar a`, `quiero tener`, `quiero juntar`, `quiero bajar ... a`, `quiero llevar ... a`, `I want to save`, `my goal is`, `I want to reach`, `I want to have`, `I want to bring ... down to`).

Las acciones de movimiento planeadas o ya hechas (`Voy a poner 100 dólares en Banpro el viernes`, `Voy a transferir 200 dólares el lunes`, `I'm going to deposit 100 dollars in Chase on Friday`, `Puse 100 dólares en la Chase`) usan verbos de movimiento **sin** marcador de meta y pertenecen al frente de movimiento/programa → `null`.

**Motivo.** Un depósito programado mueve dinero en una fecha; una meta nombra un objetivo. Mezclarlos convertiría un plan de movimiento en un saldo objetivo, o al revés.

## 4. Separadores, números hablados y monedas

Misma disciplina que `grok/cifras`, `grok/cambio`, `grok/saldos` y `grok/deudas`.

| Idioma | Miles | Decimal | Válido | Cruzado → `null` |
|---|---|---|---|---|
| `es` | `.` en grupos de 3 | `,` | `1.000`, `36,5`, `1.000,50` | `1,000`, `36.5`, `3,650` |
| `en` | `,` en grupos de 3 | `.` | `1,000`, `36.5`, `1,000.50` | `1.000`, `36,5`, `3.650` |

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

- Si falta la moneda, `null`. Nunca se adivina: un libro de dos monedas no puede conciliar una meta sin código. `Quiero ahorrar 500`, `I want to save 500 by December` y `Mi meta es bajar la Visa a cero` salen `null`.
- `dólares` / `dollars` a secas → `USD`. El dólar canadiense exige `canadienses` / `Canadian`.
- `córdobas` se acepta en ambos idiomas.
- **`pesos` / `peso` a secas → `null`**: ambiguo entre MXN, COP, ARS y otras.
- **`$` / `€` / `£` / `¥` desnudos → `null`**.
- `dollars` con `idioma: 'es'` y `dólares` con `idioma: 'en'` salen `null`.

## 5. Censo de ambigüedad

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Verbo de tenencia / saldo actual (frontera con `grok/saldos/`).** `La Chase tiene 1.200 dólares`, `En Banpro quedan 850 córdobas`, `Chase has 1,200 dollars`. Esas frases son saldos de cuenta, no metas. El límite es el marcador: `tiene` / `quedan` / `has` pertenecen a `grok/saldos/`; `quiero ahorrar` / `mi meta es` / `I want to save` pertenecen a este lector.
2. **Verbo de deuda (frontera con `grok/deudas/`).** `Debo 300 dólares en la Visa`, `Carlos me debe 300 dólares`, `I owe 200 dollars on the Visa`.
3. **Movimiento o programa (frontera con movimiento/programa).** `Voy a poner 100 dólares en Banpro el viernes`, `Voy a transferir 200 dólares el lunes`, `I'm going to deposit 100 dollars in Chase on Friday`, `Puse 100 dólares en la Chase`, `I deposited 100 dollars in Chase`.
4. **Plazo pasado respecto de `hoy`.** `Quiero ahorrar 500 dólares para el mes pasado`, `Quiero ahorrar 500 dólares para ayer`, `I want to save 500 dollars by last month`, `Quiero ahorrar 500 dólares para el 5 de diciembre de 2025` (con `hoy = 2026-12-19`).
5. **Meta con plazo pero `hoy` ausente o inválido.** `Quiero ahorrar 500 dólares para diciembre` sin `hoy` → `null`; `I want to save 500 dollars by December 31` sin `hoy` → `null`; `hoy = '2026-02-30'` → `null`.
6. **Meta sin cantidad.** `Quiero ahorrar más`, `Mi meta es ahorrar más en Banpro`, `I want to save more`, `My goal is to save for the trip`.
7. **Falta la moneda.** `Quiero ahorrar 500`, `Mi meta es llegar a 1.000 para diciembre`, `I want to save 500 by December`, `Mi meta es bajar la Visa a cero`.
8. **Dos metas, dos montos o dos plazos en una frase.** `Quiero ahorrar 500 dólares para el viaje y 300 dólares para la casa`, `Quiero ahorrar 500 dólares para marzo y diciembre`, `I want to save 500 dollars and 200 euros`.
9. **Aproximaciones y rangos.** `Quiero ahorrar como 500 dólares`, `Quiero juntar unos 1.000 dólares`, `I want to save about 500 dollars`, `Quiero ahorrar entre 500 y 1.000 dólares`, `Quiero ahorrar 500 o 600 dólares`.
10. **Cero de ahorro o cantidad negativa.** `Quiero ahorrar 0 dólares`, `I want to save 0 dollars`, `Quiero ahorrar -500 dólares`, `I want to save -100 dollars`.
11. **Nombre de moneda ambiguo o símbolo desnudo.** `Quiero ahorrar 500 pesos`, `I want to save $500`, `Quiero ahorrar €300`.
12. **Horas, frecuencias, duraciones, cambios de moneda, residuo, cruce de lengua/separador, vacío, idioma inválido.** `Quiero ahorrar 500 dólares cada mes` (frecuencia, no un solo objetivo), `Quiero ahorrar 500 dólares a las 3 pm`, `Quiero ahorrar 500 dólares por dos semanas`, `Quiero ahorrar 1,000 dólares` (`es`), `I want to save 1.000 dollars` (`en`), `Quiero ahorrar 500 dólares porque sí`.

También sale `null` un día de semana desnudo como plazo (`para el viernes`, `by Friday`): puede ser este viernes o el siguiente.

## 6. Archivos creados

- `grok/metas/index.ts` — boca pública
- `grok/metas/leerMeta.ts` — lector y reexportación de tipos
- `grok/metas/tipos.ts` — `Idioma`, `CodigoMoneda`, `ResultadoMeta`
- `grok/metas/normalizar.ts` — pliegue de dictado y tokens
- `grok/metas/numeros.ts` — dígitos, palabras y decimales hablados
- `grok/metas/monedas.ts` — tabla ISO y rechazo de `pesos` / `$`
- `grok/metas/decimal.ts` — decimal exacto no negativo
- `grok/metas/sujetos.ts` — normalización de cuenta, tarjeta o propósito
- `grok/metas/calendario.ts` — aritmética civil gregoriana pura
- `grok/metas/plazos.ts` — plazos de mes, fecha nombrada y relativas
- `grok/metas/metas.test.ts` — batería `node:test`
- `grok/metas/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/metas/`:

```
 grok/metas/LEEME.md      | 327 +++++++++++++++++++++++++++
 grok/metas/calendario.ts | 158 +++++++++++++
 grok/metas/decimal.ts    |  31 +++
 grok/metas/index.ts      |   2 +
 grok/metas/leerMeta.ts   | 513 ++++++++++++++++++++++++++++++++++++++++++
 grok/metas/metas.test.ts | 347 +++++++++++++++++++++++++++++
 grok/metas/monedas.ts    | 201 +++++++++++++++++
 grok/metas/normalizar.ts |  37 ++++
 grok/metas/numeros.ts    | 567 +++++++++++++++++++++++++++++++++++++++++++++++
 grok/metas/plazos.ts     | 488 ++++++++++++++++++++++++++++++++++++++++
 grok/metas/sujetos.ts    | 135 +++++++++++
 grok/metas/tipos.ts      |  26 +++
 12 files changed, 2832 insertions(+)
```

## 7. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/metas/*.test.ts"
```

```
▶ formas puras · español · sin plazo
  ✔ todos los marcadores, con y sin sujeto (6.000021ms)
  ✔ cada marcador con plazo (1.052925ms)
✔ formas puras · español · sin plazo (8.705296ms)
▶ formas puras · inglés · sin plazo
  ✔ todos los marcadores, con y sin sujeto (1.309003ms)
  ✔ cada marcador con plazo (0.785402ms)
✔ formas puras · inglés · sin plazo (2.252063ms)
▶ formas puras · baja a un objetivo
  ✔ español e inglés, cero y positivo (0.77092ms)
✔ formas puras · baja a un objetivo (0.864471ms)
▶ plazos · mes nombrado
  ✔ español e inglés, con y sin año, ambos órdenes (0.734303ms)
  ✔ febrero bisiesto cierra el 29 (0.331538ms)
✔ plazos · mes nombrado (1.368392ms)
▶ plazos · fecha nombrada
  ✔ con y sin año, vuelco y bisiesto (0.628193ms)
✔ plazos · fecha nombrada (0.707617ms)
▶ plazos · relativas futuras
  ✔ mes, año, semana, mañana y cierres (1.227116ms)
✔ plazos · relativas futuras (1.414213ms)
▶ órdenes de sujeto y plazo
  ✔ propósito + plazo y plazo al frente (0.441126ms)
✔ órdenes de sujeto y plazo (0.504612ms)
▶ sin hoy y hoy inválido
  ✔ ancla sin hoy → null; hoy inválido → null (0.277453ms)
✔ sin hoy y hoy inválido (0.326396ms)
▶ números hablados y separadores
  ✔ español · palabras, miles y decimales (0.596206ms)
  ✔ inglés · palabras, miles y point (0.303786ms)
  ✔ códigos ISO y millones hablados (0.206583ms)
✔ números hablados y separadores (1.248078ms)
▶ censo de ambigüedad · cada clase → null
  ✔ 1 · verbo de tenencia (frontera con grok/saldos/) (0.184827ms)
  ✔ 2 · verbo de deuda (frontera con grok/deudas/) (0.091187ms)
  ✔ 3 · movimiento o programa (frontera con programa/movimiento) (0.121784ms)
  ✔ 4 · plazo pasado respecto de hoy (0.466254ms)
  ✔ 5 · plazo sin hoy o hoy inválido (0.118406ms)
  ✔ 6 · meta sin cantidad (0.106708ms)
  ✔ 7 · falta la moneda (0.190436ms)
  ✔ 8 · dos metas, dos montos o dos plazos (0.165966ms)
  ✔ 9 · aproximaciones y rangos (0.101692ms)
  ✔ 10 · cero de ahorro o cantidad negativa (0.137477ms)
  ✔ 11 · moneda o símbolo ambiguo (0.178458ms)
  ✔ 12 · horas, frecuencias, duraciones, cambios, residuo, cruce, vacío, idioma (0.228413ms)
✔ censo de ambigüedad · cada clase → null (2.338078ms)
▶ bordes de números y monedas
  ✔ yuxtaposición inglesa 1–9 + decena redonda → null (0.140018ms)
  ✔ separador cruzado adicional (0.139215ms)
✔ bordes de números y monedas (0.349967ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras (1.400166ms)
  ✔ la misma entrada produce la misma salida (0.251009ms)
✔ pureza y determinismo (1.732634ms)
ℹ tests 30
ℹ suites 12
ℹ pass 30
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 206.38341
```
