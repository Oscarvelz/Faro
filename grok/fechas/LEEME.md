# Fechas dictadas · `grok/fechas`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola fecha o un solo periodo. Si el fragmento es una fecha limpia —con nombre, numérica, relativa o de periodo— devuelve `{ fecha }` o `{ desde, hasta }` en ISO `YYYY-MM-DD`. Si hay basura, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la lectura «más común».

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config, `grok/cordialidad/` ni `grok/cifras/`.

## Qué se construyó

Boca pública:

```ts
export type Idioma = 'es' | 'en';
export type OpcionesLeerFecha = { hoy: string; idioma: Idioma };
export type ResultadoFecha =
  | { fecha: string }
  | { desde: string; hasta: string };

leerFecha(fragmento: string, opciones: OpcionesLeerFecha): ResultadoFecha | null
```

- El fragmento entero tiene que ser una sola fecha o un solo periodo limpio. Nunca se extrae una fecha de dentro de una oración.
- `hoy` es obligatorio y se valida como fecha ISO real `YYYY-MM-DD`. Un `hoy` mal formado o imposible (`2025-02-29`) produce `null`.
- Toda fecha parseada se valida como día civil real. `30 de febrero`, `February 29, 2025`, `31/04` y `02/29` cuando el año de `hoy` no es bisiesto → `null`. `2024-02-29` sí entra.
- Todas las fechas devueltas son ISO estricto `YYYY-MM-DD`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- Aritmética civil en enteros. No se usa el reloj, ni zona horaria, ni horario de verano.

## Decisiones de diseño

### Normalización de dictado

Sobre el texto: recorte, espacios simples, minúsculas y pliegue de acentos (`miércoles` → `miercoles`, `sábado` → `sabado`, `próximo` → `proximo`, `año` → `ano`, `mañana` → `manana`). Se admite puntuación de borde (`5 de diciembre.`). Se conservan `/`, `-`, `,` y `.` internos porque forman parte de fechas numéricas, ISO y del inglés `December 5, 2026`.

### Año omitido

**Supuesto explícito:** si una fecha con nombre o una fecha numérica de dos partes no trae año, se usa el año de `hoy`. `5 de diciembre` con `hoy = 2026-12-19` es `2026-12-05`, aunque ese día ya haya pasado o aún no haya llegado. Lo mismo vale para `December 5`, `05/12` y `5/12`.

### Fechas con nombre

**Español.** `5 de diciembre`, `5 de diciembre de 2026`, `5 de diciembre del 2026`, `el 5 de diciembre`, `el 5 de diciembre de 2026`, `primero de enero` / `1 de enero`, y días dictados (`cinco de diciembre`, `veinticinco de diciembre`, `treinta y uno de enero`). También `setiembre` como variante de `septiembre`.

**Inglés.** `December 5`, `December 5th`, `December 5, 2026`, `December 5th, 2026`, `5 December`, `5 December 2026`, `the 5th of December`, `Dec 5`, `Dec 5, 2026`. El sufijo ordinal, si aparece, tiene que coincidir con el número (`5th`, no `5st`). Se aceptan abreviaturas habituales (`Jan`, `Feb`, `Mar`, `Apr`, `Jun`, `Jul`, `Aug`, `Sep`/`Sept`, `Oct`, `Nov`, `Dec`).

### Fechas numéricas

| Forma | `es` | `en` |
|---|---|---|
| `YYYY-MM-DD` | ISO, igual en ambos idiomas | ISO, igual en ambos idiomas |
| dos partes `05/12`, `5/12`, `5-12`, `05-12` | `DD/MM`, año de `hoy` | `MM/DD`, año de `hoy` |
| tres partes `05/12/2026`, `5-12-2026` | `DD/MM/YYYY` | `MM/DD/YYYY` |

Se rechazan años de 2 dígitos (`05/12/26`), separadores mixtos (`05/12-2026`) y días imposibles (`31/05` en `en`, `05/31` en `es`, `31/04`). El separador de las dos o tres partes tiene que ser el mismo en todo el fragmento: `/` o `-`. ISO solo entra con guiones y ceros a la izquierda (`2026-12-05`, no `2026-12-5`).

### Relativas de día

Siempre un solo día, derivado de `hoy` por suma o resta de días enteros.

- `hoy` / `today` = `hoy`
- `ayer` / `yesterday` = `hoy − 1`
- `anteayer` / `antier` / `the day before yesterday` = `hoy − 2`
- `mañana` / `tomorrow` = `hoy + 1`
- `pasado mañana` / `the day after tomorrow` = `hoy + 2`
- `hace N días` / `N days ago` = `hoy − N`
- `en N días` / `in N days` = `hoy + N`
- `hace N semanas` / `N weeks ago` = `hoy − 7N`
- `en N semanas` / `in N weeks` = `hoy + 7N`

**Supuesto explícito:** `en dos semanas` / `in two weeks` es el día `hoy + 14`, no un rango de semana. `mañana` aislado se lee como el día siguiente, no como la franja de la mañana.

Se aceptan cantidades en dígitos (1–366) y en palabras (`un`/`una`/`a`/`one`, `dos`/`two`, …, `treinta y uno`/`thirty-one`). El singular y el plural tienen que concordar (`hace un día`, `hace tres días`).

### Días de semana

Semana civil: lunes = 0 … domingo = 6.

- `el viernes pasado` / `viernes pasado` / `last Friday`: el viernes más reciente **estrictamente anterior** a `hoy`. Si `hoy` es viernes, 7 días atrás.
- `el viernes que viene` / `viernes que viene` / `el próximo viernes` / `próximo viernes` / `next Friday`: el viernes **estrictamente posterior** a `hoy`. Si `hoy` es viernes, 7 días adelante.
- `este viernes` / `this Friday`: el viernes venidero; si `hoy` es viernes, `este viernes` = `hoy`.

Los siete días entran en ambos idiomas, con y sin tilde. El día de semana desnudo (`el viernes`, `viernes`, `Friday`, `on Friday`) es ambiguo → `null`.

### Periodos `{ desde, hasta }`

Las semanas corren de **lunes a domingo**.

**Supuestos explícitos de cierre en `hoy`:**

- `este mes` / `this month` = día 1 del mes de `hoy` hasta `hoy` (no hasta el último día del mes).
- `este año` / `this year` = 1 de enero del año de `hoy` hasta `hoy` (no hasta el 31 de diciembre).
- `esta semana` / `this week` = lunes de la semana de `hoy` hasta `hoy` (no hasta el domingo).

El resto de periodos son civiles completos:

- mes con nombre, con o sin año (`en noviembre`, `noviembre`, `November 2025`): día 1 al último día de ese mes; sin año, el de `hoy`.
- `el mes pasado` / `last month`: mes civil anterior (enero → diciembre del año previo; febrero bisiesto incluido).
- `el mes que viene` / `el próximo mes` / `next month`: mes civil siguiente (diciembre → enero del año siguiente).
- `el año pasado` / `last year`: 1 enero–31 diciembre de `hoy.año − 1`.
- `el año que viene` / `el próximo año` / `next year`: 1 enero–31 diciembre de `hoy.año + 1`.
- `en 2025` / `año 2025` / `in 2025`: 1 enero–31 diciembre de 2025. El año desnudo `2025` es un número, no un periodo → `null`.
- `la semana pasada` / `last week`: lunes a domingo de la semana anterior.
- `la semana que viene` / `la próxima semana` / `next week`: lunes a domingo de la semana siguiente.

Se aceptan las formas listadas con o sin artículo (`mes pasado`, `próximo mes`) porque el dictado a menudo lo omite y la lectura sigue siendo una sola.

### Política de lengua cruzada

Las palabras tienen que pertenecer al `idioma` pedido. `ayer` con `en`, `today` con `es`, `5 de diciembre` con `en` y `December 5` con `es` → `null`. **Solo ISO `YYYY-MM-DD` es neutro.** Las fechas numéricas con `/` o `-` no son neutras: el mismo `05/12` es 5 de diciembre en `es` y 12 de mayo en `en`.

## Censo de ambigüedad

Cada clase, con ejemplos y por qué sale `null`.

1. **Día de semana desnudo.** `el viernes`, `viernes`, `Friday`, `on Friday`. Puede ser el pasado, el de esta semana o el que viene. Sin ancla (`pasado` / `este` / `que viene` / `last` / `this` / `next`) hay tres lecturas defendibles.
2. **Día desnudo sin mes.** `el cinco`, `el 5`, `the fifth`, `the 5th`. Falta el mes: el 5 de este mes, del mes pasado o de otro mes son lecturas distintas.
3. **Bordes de mes o periodo sin fijar.** `a principios de mes`, `a fin de mes`, `a mediados de mes`, `early this month`, `end of the month`, `mid-November`. El intervalo no tiene un primer y un último día únicos.
4. **Quincenas / fortnights.** `la quincena`, `esta quincena`, `la quincena pasada`, `fortnight`. En español la quincena puede ser 1–15, 16–fin de mes, o un pago; en inglés *fortnight* es un lapso de 14 días sin ancla única.
5. **Varias fechas o rangos en un fragmento.** `5 de diciembre y 6 de diciembre`, `del 5 al 10 de diciembre`, `ayer o anteayer`, `Monday and Tuesday`, `yesterday or today`. El contrato pide una sola fecha o un solo periodo limpio; un rango dictado no está en la boca pública.
6. **Años de dos dígitos.** `05/12/26`, `12/05/26`. `26` puede ser 1926 o 2026, y el orden día/mes sigue dependiendo del idioma. Se rechaza.
7. **Números desnudos y años de 4 dígitos desnudos.** `2026`, `150`, `ciento cincuenta`, `fifty`. Un año suelto no dice si es el año entero, el día de un mes o una cifra. Un número sin mes no es fecha.
8. **Horas y fecha+hora.** `a las tres`, `las tres y media`, `3:30 pm`, `ayer a las cinco`, `tomorrow at 3`. El módulo lee días, no instantes. Una fecha con hora deja de ser un día limpio.
9. **No-fechas, órdenes y oraciones que contienen una fecha.** `hola`, `gasté ayer`, `muéstrame este mes`, `what did I spend yesterday`, `borra todo`. Extraer la fecha de dentro de la frase violaría el contrato del fragmento entero.
10. **Cruce de lengua.** Palabras españolas con `idioma: 'en'` (`ayer`, `5 de diciembre`, `el viernes pasado`, `este mes`) y palabras inglesas con `idioma: 'es'` (`today`, `December 5`, `last Friday`, `this month`). Solo ISO `YYYY-MM-DD` se lee igual en ambos idiomas.
11. **Fechas de calendario imposibles.** `30 de febrero`, `29 de febrero` en un año no bisiesto, `31/04`, `February 30`, `February 29, 2025`, `2025-02-29`. El día no existe en el calendario gregoriano.
12. **Desplazamientos relativos de mes o año.** `hace un mes`, `en un mes`, `hace un año`, `en un año`, `one month ago`, `in a month`. En un 31 de enero, «hace un mes» no tiene un día civil único (¿3 de enero? ¿28/29 de febrero hacia atrás?). No se aproxima.
13. **Relativas vagas.** `hace unos días`, `el otro día`, `recientemente`, `a few days ago`, `the other day`, `recently`. El desplazamiento no es un entero conocido.
14. **Estaciones y fiestas móviles o dependientes del hemisferio.** `en verano`, `en primavera`, `Semana Santa`, `in summer`, `this winter`, `Easter`. El intervalo cambia con el hemisferio o con el año litúrgico; no hay un `{ desde, hasta }` único.
15. **`hoy` inválido.** `hoy` no ISO (`19/12/2026`, `2026-2-5`) o imposible (`2025-02-29`, `2026-02-30`). Sin un ancla civil real no se calcula nada.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/fechas/index.ts` | Reexporta `leerFecha` y los tipos públicos. |
| `grok/fechas/leerFecha.ts` | Boca del módulo: valida `hoy` e `idioma`, despacha ISO, numéricas, nombres, relativas y periodos. |
| `grok/fechas/tipos.ts` | `Idioma`, `OpcionesLeerFecha`, `ResultadoFecha`, fecha civil interna. |
| `grok/fechas/calendario.ts` | Aritmética gregoriana en enteros: bisiestos, suma de días, día de semana, semanas lunes–domingo. |
| `grok/fechas/normalizar.ts` | Pliegue de dictado, bordes y recorte. |
| `grok/fechas/nombres.ts` | Meses, días de semana, ordinales y números de día dictados. |
| `grok/fechas/numericas.ts` | ISO neutro y fechas numéricas `DD/MM` vs `MM/DD`. |
| `grok/fechas/relativas.ts` | Relativas de día, semanas como 7 días, y días de semana con ancla. |
| `grok/fechas/periodos.ts` | Periodos `{ desde, hasta }` de mes, año y semana. |
| `grok/fechas/fechas.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/fechas/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/fechas/*.test.ts"
```

## Salida completa de las pruebas

```
▶ hoy inválido
  ✔ ISO mal formado o imposible → null (0.80046ms)
  ✔ 2024-02-29 sí es un hoy válido (2.303281ms)
✔ hoy inválido (3.785006ms)
▶ ISO neutro
  ✔ YYYY-MM-DD se lee igual en es y en (0.302274ms)
  ✔ ISO imposible → null (0.149511ms)
✔ ISO neutro (0.637805ms)
▶ fechas con nombre · español
  ✔ día numérico, artículo, año de/del (0.442757ms)
  ✔ día dictado en palabras (0.249923ms)
  ✔ sin año usa el año de hoy (0.325173ms)
  ✔ tildes, mayúsculas y puntuación de dictado (0.260804ms)
✔ fechas con nombre · español (1.506087ms)
▶ fechas con nombre · inglés
  ✔ Month D, ordinal, año, D Month, the Nth of Month, abreviatura (0.641905ms)
  ✔ sin año usa el año de hoy (0.294585ms)
✔ fechas con nombre · inglés (1.067714ms)
▶ fechas numéricas
  ✔ dos partes: es DD/MM, en MM/DD, año de hoy (0.427022ms)
  ✔ tres partes con año de 4 dígitos (0.13124ms)
  ✔ 02/29 solo si el año de hoy es bisiesto (0.097902ms)
  ✔ años de 2 dígitos, separadores mixtos e imposibles → null (0.124717ms)
✔ fechas numéricas (0.958672ms)
▶ relativas de día
  ✔ español (1.366147ms)
  ✔ inglés (1.263068ms)
  ✔ en dos semanas es un solo día, no un rango (0.133679ms)
✔ relativas de día (2.908515ms)
▶ días de semana
  ✔ hoy NO es viernes: pasado / este / que viene (0.740857ms)
  ✔ hoy SÍ es viernes: pasado = −7, este = hoy, que viene = +7 (0.189046ms)
  ✔ los siete días, con y sin tilde (0.25064ms)
✔ días de semana (2.342304ms)
▶ periodos
  ✔ meses con y sin año (0.836595ms)
  ✔ mes pasado / este mes / mes que viene, con vuelco enero-diciembre (0.2584ms)
  ✔ años (0.245607ms)
  ✔ semanas lunes-domingo; esta semana cierra en hoy (0.248386ms)
✔ periodos (1.714728ms)
▶ cerca de ambigüedad · cada clase → null
  ✔ 1 · día de semana desnudo (0.226582ms)
  ✔ 2 · día desnudo sin mes (0.089451ms)
  ✔ 3 · bordes de mes o periodo sin fijar (0.076377ms)
  ✔ 4 · quincenas / fortnights (0.072465ms)
  ✔ 5 · varias fechas o rangos en un fragmento (0.06988ms)
  ✔ 6 · años de dos dígitos (0.067182ms)
  ✔ 7 · números desnudos y años de 4 dígitos desnudos (0.117816ms)
  ✔ 8 · horas y fecha+hora (0.115567ms)
  ✔ 9 · no-fechas, órdenes y oraciones que contienen una fecha (0.119417ms)
  ✔ 10 · cruce de lengua; solo ISO es neutro (0.174277ms)
  ✔ 11 · fechas de calendario imposibles (0.263263ms)
  ✔ 12 · desplazamientos relativos de mes o año (0.142952ms)
  ✔ 13 · relativas vagas (0.125582ms)
  ✔ 14 · estaciones y fiestas móviles (0.157263ms)
  ✔ 15 · hoy inválido (0.085052ms)
✔ cerca de ambigüedad · cada clase → null (2.204593ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.69843ms)
  ✔ la misma entrada produce la misma salida (0.1626ms)
  ✔ idioma inválido → null (0.060221ms)
✔ pureza y determinismo (1.025521ms)
ℹ tests 42
ℹ suites 10
ℹ pass 42
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 173.178252
```
