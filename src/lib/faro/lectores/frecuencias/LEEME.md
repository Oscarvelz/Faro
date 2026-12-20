# Frecuencias dictadas · `grok/frecuencias`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola frecuencia. Si el fragmento es una frecuencia limpia —intervalo, veces por periodo, días de semana o día mensual— devuelve uno de los cuatro resultados del contrato. Si hay basura, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se extrae una frecuencia de dentro de una oración y nunca se recorta un día mensual al último día del mes.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config, `grok/cordialidad/`, `grok/cifras/`, `grok/fechas/`, `grok/horas/` ni `grok/duraciones/`.

## Qué se construyó

Boca pública:

```ts
export type Idioma = 'es' | 'en';
export type UnidadFrecuencia = 'dias' | 'semanas' | 'meses' | 'anos';
export type ResultadoFrecuencia =
  | { tipo: 'intervalo'; cantidad: number; unidad: UnidadFrecuencia }
  | { tipo: 'veces'; veces: number; unidad: UnidadFrecuencia }
  | { tipo: 'semanal'; dias: number[] }
  | { tipo: 'mensual'; dia: number };

leerFrecuencia(fragmento: string, idioma: Idioma): ResultadoFrecuencia | null
```

- El fragmento entero tiene que ser una sola frecuencia limpia. Nunca se extrae de dentro de una oración (`pago la renta cada mes` → `null`).
- Las unidades del resultado son ASCII: `dias` y `anos` van sin tilde ni eñe.
- `cantidad` y `veces` son enteros estrictamente positivos (`>= 1`).
- Los días de semana son enteros `1` (lunes / `Monday`) … `7` (domingo / `Sunday`), ordenados de menor a mayor. Un duplicado → `null`.
- El día mensual solo vale `1`–`28`. `29`, `30`, `31` y cualquier día fuera de `1`–`31` → `null`. El módulo nunca recorta en silencio.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- No hay parámetro `hoy`. No se usa el reloj, ni zona horaria.

## Decisiones de diseño

### Normalización de dictado

Sobre el texto: recorte, espacios simples, minúsculas y pliegue de acentos (`día` → `dia`, `años` → `anos`, `miércoles` → `miercoles`, `sábado` → `sabado`). Se admite puntuación de borde (`cada día.`). El guion de `twenty-eighth` se trata como espacio. Las comas de lista (`los lunes, miércoles y viernes`) pasan a espacio.

### Las cuatro formas

**1. Intervalo** `{ tipo: 'intervalo', cantidad, unidad }`

- Español: `cada día` / `todos los días` → `1 dias`; `cada dos días` / `cada 2 días` → `2 dias`; `cada semana` / `todas las semanas` → `1 semanas`; `cada mes` / `todos los meses` → `1 meses`; `cada año` / `todos los años` → `1 anos`. También `cada N` con dígitos o palabras.
- Inglés: `every day` → `1 dias`; `every two days` / `every 2 days` / `every other day` → `2 dias`; `every other week|month|year` → `2` de esa unidad.
- Palabras asentadas en español: `diario` / `diaria` / `diariamente` / `a diario` → `1 dias`; `semanal` / `semanalmente` → `1 semanas`; `quincenal` / `quincenalmente` → `2 semanas`; `mensual` / `mensualmente` → `1 meses`; `anual` / `anualmente` → `1 anos`.
- Palabras asentadas en inglés: `daily` → `1 dias`; `weekly` → `1 semanas`; `monthly` → `1 meses`; `yearly` / `annually` → `1 anos`.

**`biweekly`.** Por contrato, `biweekly` **adopta la lectura de intervalo de 2 semanas**: `{ tipo: 'intervalo', cantidad: 2, unidad: 'semanas' }`. No se lee como «dos veces por semana». Esa decisión queda declarada aquí y en el censo: es una ambigüedad viva del inglés, y este módulo elige el intervalo de dos semanas porque el contrato lo fija.

**2. Veces por periodo** `{ tipo: 'veces', veces, unidad }`

- Español: `<cantidad> vez|veces` + `al`/`por` (día, mes, año) o `a la`/`por` (semana). `una vez al día`, `dos veces al día`, `tres veces a la semana`, `una vez por mes`, `una vez al año`. Dígitos y palabras.
- Inglés: `once` / `twice` / `<cantidad> time|times` + `a` o `per` + unidad. `once a day`, `twice a week`, `three times a month`, `3 times per year`.

**3. Semanal con días** `{ tipo: 'semanal', dias }`

- Español: `cada lunes`, `todos los viernes`, `los lunes`, `los lunes y jueves`, `los lunes, miércoles y viernes`, `cada lunes y jueves`, `todos los lunes y miércoles`. Tildes opcionales tras el pliegue.
- Inglés: `every Monday`, `on Mondays`, `Mondays`, `every Monday and Thursday`, `on Mondays and Thursdays`, `Mondays and Thursdays`, `every Monday, Wednesday, and Friday`.
- El singular desnudo (`lunes`, `el lunes`, `Monday`, `on Monday`) no es una frecuencia semanal anclada → `null`.
- La lista se ordena siempre (`los jueves y lunes` → `[1, 4]`).

**4. Mensual con día** `{ tipo: 'mensual', dia }`

- Español: `el día 15 de cada mes`, `el 15 de cada mes`, `día 15 de cada mes`, `el primero de cada mes`, `el día quince de cada mes`, `todos los meses el día 15`, `cada mes el 15`.
- Inglés: `on the 15th of every month`, `the 15th of every month`, `15th of every month`, `on the 15th of each month`, `on the first of every month`, `every month on the 15th`. Dígitos con o sin sufijo `st`/`nd`/`rd`/`th`, y ordinales hablados de `first` a `twenty-eighth`. El sufijo, si aparece, tiene que coincidir con el número (`15th`, no `15st`).

### `cada tercer día`

`cada tercer día` y `cada tercer dia` devuelven **`null`**. En español real esa frase admite dos lecturas vivas de intervalo: el modismo «un día sí y un día no» (intervalo de 2 días, contando de forma inclusiva) frente a la lectura literal (intervalo de 3 días), más la ambigüedad de día ordinal. Bajo la disciplina de confianza sobre cobertura, el módulo se abstiene y no elige.

### Política de lengua cruzada

Las palabras tienen que pertenecer al `idioma` pedido. `cada día` con `en`, `every day` con `es`, `biweekly` con `es` y `diario` con `en` → `null`. Los dígitos son neutros; el resto de la frase no lo es.

## Censo de ambigüedad

Cada clase, con ejemplos y por qué sale `null`.

1. **Frecuencias vagas.** `a veces`, `de vez en cuando`, `seguido`, `frecuentemente`, `rara vez`, `casi siempre`, `sometimes`, `often`, `occasionally`, `rarely`, `frequently`. No hay un intervalo, un conteo ni un día únicos.
2. **Aproximaciones y rangos.** `como cada dos semanas`, `más o menos cada mes`, `cada dos o tres días`, `about every two weeks`, `around once a month`, `every two or three days`. La cantidad no es un entero exacto.
3. **Fechas, horas de reloj y duraciones.** `la semana que viene`, `el mes pasado`, `mañana`, `a las tres`, `por dos semanas`, `durante tres días`, `next week`, `for two weeks`, `at three`. Son calendario, reloj o lapso, no una frecuencia.
4. **Dos frecuencias en un fragmento.** `cada lunes y cada mes`, `diario y semanal`, `every Monday and every month`, `weekly and monthly`. El contrato pide una sola frecuencia limpia.
5. **Días mensuales no universales.** `el día 31 de cada mes`, `el día 30 de cada mes`, `el día 29 de cada mes`, `el día 32 de cada mes`, `on the 31st of every month`, `on the 30th of every month`, `on the 29th of every month`. No todos los meses tienen esos días; el módulo no recorta.
6. **`cada tercer día`.** `cada tercer día`, `cada tercer dia`. Ambigüedad viva: el modismo «un día sí, un día no» (intervalo de 2) frente al intervalo literal de 3, más la lectura ordinal. El módulo se abstiene.
7. **Bi-términos ambiguos.** `bimonthly`, `bimensual`. Pueden oírse como «dos veces al mes» o como «cada dos meses». El módulo no elige. **Contraste declarado:** `biweekly` sí se lee, y se lee como intervalo de 2 semanas, porque el contrato lo fija así pese a ser también una ambigüedad viva del inglés (dos veces por semana frente a cada dos semanas).
8. **Unidades fuera de contrato.** `cada hora`, `cada 15 minutos`, `hourly`, `every hour`, `every 30 minutes`. El lector se detiene en días, semanas, meses y años.
9. **Día de semana singular desnudo y duplicados.** `el lunes`, `lunes`, `Monday`, `on Monday`, `los lunes y lunes`, `every Monday and Monday`. El singular suelto no ancla una costumbre semanal; un día repetido no es una lista limpia.
10. **Cantidades cero, negativas o fraccionarias.** `cada 0 días`, `cada 1,5 semanas`, `cero veces al mes`, `every 0 days`, `every 1.5 weeks`. `cantidad` y `veces` tienen que ser enteros `>= 1`.
11. **Oraciones con texto extra.** `pago la renta cada mes`, `voy al gimnasio los lunes y jueves`, `I get paid every two weeks`. Extraer la frecuencia de dentro de la frase violaría el contrato del fragmento entero.
12. **Cruce de lengua.** Frase española con `idioma: 'en'` o inglesa con `idioma: 'es'`: `cada día` / `en`, `every day` / `es`, `los lunes y jueves` / `en`, `on the 15th of every month` / `es`.

Otras entradas que también salen `null`, sin ser una clase nueva del censo: fragmento vacío, idioma inválido, y sufijo ordinal inglés que no coincide con el número.

## Archivos creados

- `grok/frecuencias/index.ts` — boca pública
- `grok/frecuencias/leerFrecuencia.ts` — lector y reexportación de tipos
- `grok/frecuencias/tipos.ts` — `Idioma`, `UnidadFrecuencia`, `ResultadoFrecuencia`
- `grok/frecuencias/normalizar.ts` — pliegue de dictado
- `grok/frecuencias/numeros.ts` — cantidades enteras en dígitos y en palabras
- `grok/frecuencias/dias.ts` — días de semana (1–7) y día mensual
- `grok/frecuencias/unidades.ts` — tabla de unidades
- `grok/frecuencias/frecuencias.test.ts` — batería `node:test`
- `grok/frecuencias/LEEME.md` — este documento

`git diff main --stat` muestra solo archivos dentro de `grok/frecuencias/`.

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/frecuencias/*.test.ts"
```

```
▶ intervalo · español
  ✔ cada / todos los · unidad implícita 1 (3.308498ms)
  ✔ cada N · dígitos y palabras (0.265809ms)
  ✔ palabras asentadas (0.271912ms)
✔ intervalo · español (4.622592ms)
▶ intervalo · inglés
  ✔ every · unidad implícita 1 (0.499041ms)
  ✔ every N / every other (0.487993ms)
  ✔ palabras asentadas, incluido biweekly = 2 semanas (0.159439ms)
✔ intervalo · inglés (1.317329ms)
▶ veces por periodo · español
  ✔ dígitos y palabras, al / a la / por (0.645324ms)
✔ veces por periodo · español (0.848819ms)
▶ veces por periodo · inglés
  ✔ once / twice / N times, a y per (0.28026ms)
✔ veces por periodo · inglés (0.401875ms)
▶ semanal con días
  ✔ numeración 1=lunes … 7=domingo (0.636468ms)
  ✔ español · listas, orden y tildes (0.346745ms)
  ✔ inglés · every / on / plural desnudo (0.202605ms)
✔ semanal con días (1.291225ms)
▶ mensual con día 1–28
  ✔ español · formas listadas (0.384394ms)
  ✔ inglés · sufijos, ordinales y each/every (0.289482ms)
✔ mensual con día 1–28 (0.744515ms)
▶ cerca de ambigüedad · cada clase → null
  ✔ 1 · frecuencias vagas (0.266372ms)
  ✔ 2 · aproximaciones y rangos (0.114549ms)
  ✔ 3 · fechas, horas de reloj y duraciones (0.110271ms)
  ✔ 4 · dos frecuencias en un fragmento (1.078117ms)
  ✔ 5 · días mensuales no universales (0.188142ms)
  ✔ 6 · cada tercer día (0.092086ms)
  ✔ 7 · bi-términos ambiguos (0.061605ms)
  ✔ 8 · unidades fuera de contrato (0.093483ms)
  ✔ 9 · día de semana singular desnudo y duplicados (0.102316ms)
  ✔ 10 · cantidades cero, negativas o fraccionarias (0.095803ms)
  ✔ 11 · oraciones con texto extra (0.073036ms)
  ✔ 12 · cruce de lengua (0.123139ms)
✔ cerca de ambigüedad · cada clase → null (2.608985ms)
▶ dictado, bordes e idioma inválido
  ✔ mayúsculas, tildes omitidas y puntuación de borde (0.161774ms)
  ✔ vacío e idioma inválido → null (0.053204ms)
  ✔ sufijo ordinal inglés que no coincide → null (0.061731ms)
✔ dictado, bordes e idioma inválido (0.343896ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.567112ms)
  ✔ la misma entrada produce la misma salida (0.211136ms)
✔ pureza y determinismo (0.865563ms)
ℹ tests 30
ℹ suites 9
ℹ pass 30
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 146.918817
```
