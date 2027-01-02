# Duraciones dictadas · `grok/duraciones`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola duración. Si el fragmento es una duración limpia —en dígitos o en palabras, con fracción asentada y/o envoltorio que no cambia el valor— devuelve `{ cantidad, unidad }`. Si hay basura, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se convierte de una unidad a otra y nunca se extrae una duración de dentro de una oración.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config, `grok/cordialidad/`, `grok/cifras/`, `grok/fechas/` ni `grok/horas/`.

## Qué se construyó

Boca pública:

```ts
export type Idioma = 'es' | 'en';
export type UnidadDuracion =
  | 'minutos'
  | 'horas'
  | 'dias'
  | 'semanas'
  | 'meses'
  | 'anos';
export type ResultadoDuracion = {
  cantidad: number;
  unidad: UnidadDuracion;
};

leerDuracion(fragmento: string, idioma: Idioma): ResultadoDuracion | null
```

- El fragmento entero tiene que ser una sola duración limpia, más un envoltorio opcional (`por`/`durante`/`en`, `for`/`during`/`in`). Nunca se extrae una duración de dentro de una oración (`esperé por dos horas` → `null`).
- Las unidades del resultado son ASCII: `dias` y `anos` van sin tilde ni eñe.
- Nunca se convierte: `tres semanas` → `{ cantidad: 3, unidad: 'semanas' }`; `dos meses` → `{ cantidad: 2, unidad: 'meses' }`.
- `cantidad` es siempre `> 0`. Cero o negativo → `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- No hay parámetro `hoy`. No se usa el reloj, ni `Date`, ni zona horaria.

## Decisiones de diseño

### Normalización de dictado

Sobre el texto: recorte, espacios simples, minúsculas y pliegue de acentos (`día` → `dia`, `años` → `anos`, `más` → `mas`). Se admite puntuación de borde (`tres días.`). El guion de `twenty-five` se trata como espacio. Un guion entre dígitos (`2-3`) se conserva y el fragmento sale `null` porque es un rango.

### Unidades admitidas

| Resultado | Español | Inglés |
|---|---|---|
| `minutos` | `minuto`, `minutos` | `minute`, `minutes` |
| `horas` | `hora`, `horas` | `hour`, `hours` |
| `dias` | `día`, `días`, `dia`, `dias` | `day`, `days` |
| `semanas` | `semana`, `semanas` | `week`, `weeks` |
| `meses` | `mes`, `meses` | `month`, `months` |
| `anos` | `año`, `años`, `ano`, `anos` | `year`, `years` |

Cualquier otra unidad (`segundo`, `second`, `quincena`, `fortnight`, `década`, `decade`, `trimestre`) deja el fragmento fuera de contrato → `null`.

### Cantidades

**Dígitos.** Enteros (`3 días`, `15 minutes`) o un decimal con el separador del idioma: coma en `es` (`1,5 horas`), punto en `en` (`1.5 hours`). El separador cruzado (`1.5 horas` en `es`, `1,5 hours` en `en`) → `null`. No se admiten miles (`1.200 horas`).

**Palabras.** Español: 0–999 canónico (`un`/`una`/`uno`, `quince`, `veinticuatro`, `treinta y cinco`, `cien`, `ciento veinte`). Inglés: 0–999 (`a`/`an` como 1, `twenty`, `twenty-five` / `twenty five`, `one hundred`, `a hundred and five`). El `0` hablado o en dígitos se lee y luego se rechaza porque la cantidad tiene que ser `> 0`.

El singular o el plural de la unidad no tiene que concordar con la cifra (`1 horas`, `2 hour` se aceptan): el dictado a menudo no concuerda, y la unidad sigue siendo inequívoca.

### Fracciones asentadas

Solo se aceptan mitades (en las seis unidades) y cuartos de hora. Otras fracciones (`un tercio de hora`, `dos cuartos de hora`) → `null`.

**Español.** `medio`/`media` y `y medio`/`y media` concuerdan con el género de la unidad:

- femenino (`hora`, `semana`): `media hora`, `una hora y media`, `hora y media`, `dos horas y media`
- masculino (`minuto`, `día`, `mes`, `año`): `medio día`, `un día y medio`, `día y medio`, `medio mes`, `un mes y medio`, `medio año`, `un año y medio`, `medio minuto`, `un minuto y medio`

`un cuarto de hora` / `cuarto de hora` → `0.25` horas. `tres cuartos de hora` → `0.75` horas.

**Inglés.** `half an hour` / `a half hour` / `half hour` → `0.5` horas. `half a day` / `half a week` / `half a month` / `half a year` / `half a minute` → `0.5` de esa unidad. También `a half day` y formas con `a`/`an`.

`an hour and a half` / `one hour and a half` / `one and a half hours` → `1.5`. `two and a half hours` / `two hours and a half` → `2.5`. El mismo patrón vale para las seis unidades (`a day and a half`, `one and a half days`, `a week and a half`, `a month and a half`, `a year and a half`, `a minute and a half`).

`a quarter of an hour` / `quarter of an hour` → `0.25` horas. `three quarters of an hour` → `0.75` horas.

La cantidad delante de `y media` / `and a half` tiene que ser un entero positivo. `1,5 horas y media` → `null`.

### Envoltorios

Estos prefijos no cambian la duración; solo marcan que el resto es una duración:

- `es`: `por`, `durante`, `en`
- `en`: `for`, `during`, `in`

`por dos semanas`, `durante tres días`, `en quince minutos`, `en media hora`, `for two weeks`, `in fifteen minutes`, `in half an hour` se leen igual que el núcleo sin envoltorio.

Si hay cualquier texto fuera del envoltorio + duración (`esperé por dos horas`, `walk for 10 minutes`) → `null`. El envoltorio solo vale al frente y una sola vez.

### `un mes` / `a month`

`un mes`, `1 mes`, `a month`, `one month` y `1 month` **sin** envoltorio son ambiguos entre periodo de calendario y duración → `null`.

Con envoltorio de duración (`por un mes`, `durante un mes`, `en un mes`, `for a month`, `for one month`, `in a month`) se leen como `{ cantidad: 1, unidad: 'meses' }`. El contrato lista `en`/`in` entre los envoltorios, así que `en un mes` e `in a month` entran como duración de un mes.

Otras cantidades de mes no son ambiguas: `dos meses`, `medio mes`, `un mes y medio`, `half a month`, `a month and a half`.

### Política de lengua cruzada

Las palabras de la cantidad, la unidad, la fracción y el envoltorio tienen que pertenecer al `idioma` pedido. `tres días` con `en`, `two weeks` con `es`, `3 hours` con `es` y `3 horas` con `en` → `null`. Los dígitos son neutros; el separador decimal no lo es.

## Censo de ambigüedad

Cada clase, con ejemplos y por qué sale `null`.

1. **Rangos y dudas con dos números.** `dos o tres días`, `entre dos y tres horas`, `de 2 a 3 semanas`, `2-3 días`, `two or three days`, `between two and three hours`, `2 to 3 weeks`. Hay dos cantidades defendibles; el módulo no elige.
2. **Aproximaciones.** `como dos horas`, `unas tres horas`, `unos cinco minutos`, `alrededor de dos días`, `aproximadamente una hora`, `casi dos horas`, `más o menos una semana`, `about two hours`, `around three days`, `roughly an hour`, `approximately 15 minutes`, `nearly two hours`. La cantidad no es exacta.
3. **Fechas y horas de reloj.** `la semana que viene`, `el mes pasado`, `este año`, `mañana`, `ayer`, `a las tres`, `3 pm`, `15:30`, `next week`, `last month`, `tomorrow`, `at three`. Son calendario o reloj, no una duración.
4. **`un mes` / `a month` desnudo.** `un mes`, `1 mes`, `a month`, `one month`, `1 month` sin envoltorio. Periodo de calendario frente a duración.
5. **Varias duraciones en un fragmento.** `dos días y tres horas`, `una hora y veinte minutos`, `1 hora 30 minutos`, `two days and three hours`, `one hour and twenty minutes`. El contrato pide una sola unidad. `y media` / `and a half` no entra en esta clase: es fracción asentada de la misma unidad.
6. **Duraciones vagas o sin cantidad.** `un rato`, `unos días`, `varios meses`, `un par de horas`, `mucho tiempo`, `todo el día`, `a while`, `a few days`, `several months`, `a couple of hours`. No hay una cantidad exacta de una unidad del contrato.
7. **Cero o cantidades negativas.** `cero horas`, `0 minutos`, `menos dos días`, `-3 hours`. La cantidad tiene que ser `> 0`.
8. **Números sin unidad o unidades sin cantidad.** `tres`, `15`, `horas`, `días`, `three`, `hours`, `weeks`. Falta la otra mitad de la duración.
9. **Unidades fuera de contrato.** `30 segundos`, `30 seconds`, `dos quincenas`, `two fortnights`, `una década`, `a decade`, `dos trimestres`. El lector se detiene en minutos, horas, días, semanas, meses y años.
10. **Texto extra u oraciones con una duración.** `esperé por dos horas`, `dormí tres días`, `walked for two hours`, `meeting for 30 minutes`, `walk for 10 minutes`. Extraer la duración violaría el contrato del fragmento entero.
11. **Cruce de lengua.** Palabras españolas con `idioma: 'en'` o inglesas con `idioma: 'es'`: `tres días` / `en`, `two weeks` / `es`, `media hora` / `en`, `half an hour` / `es`.
12. **Separador decimal cruzado.** `1.5 horas` en `es`, `1,5 hours` en `en`. El decimal tiene que ser el del idioma.

Otras entradas que también salen `null`, sin ser una clase nueva del censo: fragmento vacío, idioma inválido, género cruzado en la fracción asentada (`medio hora`, `media día`), y cuartos que no son de hora (`un cuarto de día`).

## Archivos creados

- `grok/duraciones/index.ts` — boca pública
- `grok/duraciones/leerDuracion.ts` — lector y reexportación de tipos
- `grok/duraciones/tipos.ts` — `Idioma`, `UnidadDuracion`, `ResultadoDuracion`
- `grok/duraciones/normalizar.ts` — pliegue de dictado
- `grok/duraciones/numeros.ts` — cantidades en dígitos y en palabras
- `grok/duraciones/unidades.ts` — tabla de unidades y género
- `grok/duraciones/duraciones.test.ts` — batería `node:test`
- `grok/duraciones/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/duraciones/`.

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/duraciones/*.test.ts"
```

```
▶ unidades · español · dígitos y palabras
  ✔ las seis unidades en dígitos (2.294776ms)
  ✔ las seis unidades en palabras (2.408725ms)
  ✔ decimales con coma en español (0.474786ms)
  ✔ nunca convierte unidades (0.456678ms)
✔ unidades · español · dígitos y palabras (6.643944ms)
▶ unidades · inglés · dígitos y palabras
  ✔ las seis unidades en dígitos (0.808905ms)
  ✔ las seis unidades en palabras (0.423957ms)
  ✔ decimales con punto en inglés (0.351844ms)
  ✔ nunca convierte unidades (0.392253ms)
✔ unidades · inglés · dígitos y palabras (2.382661ms)
▶ fracciones asentadas · español
  ✔ media / medio en las seis unidades (0.381144ms)
  ✔ unidad y media / y medio (0.568446ms)
  ✔ cuartos de hora (0.179283ms)
✔ fracciones asentadas · español (1.417631ms)
▶ fracciones asentadas · inglés
  ✔ half en las seis unidades (0.247783ms)
  ✔ and a half en las seis unidades (0.273326ms)
  ✔ cuartos de hora (0.141202ms)
✔ fracciones asentadas · inglés (0.786947ms)
▶ envoltorios que no cambian la duración
  ✔ español: por / durante / en (0.370519ms)
  ✔ inglés: for / during / in (0.224714ms)
✔ envoltorios que no cambian la duración (0.798855ms)
▶ un mes / a month · periodo frente a duración
  ✔ desnudo → null (0.208903ms)
  ✔ con envoltorio → 1 mes (0.158838ms)
  ✔ otras cantidades de mes no son ambiguas (0.147265ms)
✔ un mes / a month · periodo frente a duración (0.624814ms)
▶ cerca de ambigüedad · cada clase → null
  ✔ 1 · rangos y dudas con dos números (0.302696ms)
  ✔ 2 · aproximaciones (0.20582ms)
  ✔ 3 · fechas y horas de reloj (0.211866ms)
  ✔ 4 · un mes / a month desnudo (0.128203ms)
  ✔ 5 · varias duraciones en un fragmento (0.128163ms)
  ✔ 6 · duraciones vagas o sin cantidad (0.156708ms)
  ✔ 7 · cero o cantidades negativas (0.131601ms)
  ✔ 8 · números sin unidad o unidades sin cantidad (0.113556ms)
  ✔ 9 · unidades fuera de contrato (0.123376ms)
  ✔ 10 · texto extra u oraciones con una duración (0.126197ms)
  ✔ 11 · cruce de lengua (0.127648ms)
  ✔ 12 · separador decimal cruzado (0.10623ms)
✔ cerca de ambigüedad · cada clase → null (3.775135ms)
▶ dictado, bordes e idioma inválido
  ✔ mayúsculas, tildes omitidas y puntuación de borde (0.287045ms)
  ✔ vacío e idioma inválido → null (0.124731ms)
✔ dictado, bordes e idioma inválido (0.532185ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.932412ms)
  ✔ la misma entrada produce la misma salida (1.13633ms)
✔ pureza y determinismo (2.198643ms)
ℹ tests 35
ℹ suites 9
ℹ pass 35
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 175.167081
```
