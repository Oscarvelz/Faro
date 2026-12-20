# Horas dictadas · `grok/horas`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como una sola hora de reloj. Si el fragmento es una hora limpia —con meridiano nombrado, fracción, forma de 24 h o minutos hablados— devuelve `{ hora }` en `HH:MM` de 24 horas (`00:00`–`23:59`, con cero a la izquierda). Si hay basura, una frase más larga o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina AM contra PM, ni se extrae una hora de dentro de una oración.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config, `grok/cordialidad/`, `grok/cifras/` ni `grok/fechas/`.

## Qué se construyó

Boca pública:

```ts
export type Idioma = 'es' | 'en';
export type ResultadoHora = { hora: string };

leerHora(fragmento: string, idioma: Idioma): ResultadoHora | null
```

- El fragmento entero tiene que ser una sola hora de reloj limpia. Nunca se extrae una hora de dentro de una oración ni junto a una fecha (`el viernes a las tres` → `null`).
- No hay parámetro `hoy`: si el fragmento depende del día para resolverse, queda fuera y devuelve `null`.
- Nunca se redondea ni se trunca. `15:30:45` → `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- No se usa el reloj, ni `Date`, ni zona horaria.

## Decisiones de diseño

### Normalización de dictado

Sobre el texto: recorte, espacios simples, minúsculas y pliegue de acentos (`mañana` → `manana`, `mediodía` → `mediodia`). Se admite puntuación de borde (`las tres de la tarde.`). Se unifican `a.m.` / `p.m.` / `a. m.` / `p. m.` / `am` / `pm`, también pegados al número (`3pm`, `3:15pm`). `o'clock` / `o’clock` pasa a `oclock`. El guion de `forty-five` se trata como espacio.

### Reloj de 24 h inequívoco

Solo estas formas digitales son 24 h sin meridiano, y son **neutras de idioma**:

| Forma | Por qué es inequívoca | Ejemplo |
|---|---|---|
| `00:xx` | La hora 0 no existe en el reloj de 12 h (`12 am` / `12 pm` se dicen con 12). | `00:00` → `00:00` |
| `01:xx`–`09:xx` con cero a la izquierda | El cero inicial marca notación de 24 h, no un `1:00`–`9:00` de conversación. | `08:30` → `08:30` |
| `13:xx`–`23:xx` | Esas horas no caben en el ciclo 1–12. | `15:30` → `15:30`, `23:59` → `23:59` |

En cambio:

- `1:00`–`9:59` **sin** cero a la izquierda (`3:30`, `8:30`) admiten AM y PM → `null`.
- `10:00`–`12:59` (`10:30`, `12:00`) también admiten AM y PM aunque la hora ya tenga dos dígitos → `null`.
- Un número desnudo (`15`, `quince`, `fifteen`) no es una hora: falta `a las` / `las` / `horas` / `at` / `hours` / minutos.

Las formas habladas de 24 h (`a las 15`, `15 horas`, `quince treinta`, `at 15`, `fifteen thirty`, `fifteen hundred`) sí entran porque el valor 0 o 13–23 no tiene lectura de 12 h.

### Meridianos nombrados y rangos válidos

Una hora 1–12 (o 12 en medianoche / mediodía) más un meridiano natural solo se acepta si la hora cae en el rango declarado. Fuera de rango es contradicción → `null`.

**Español**

| Meridiano | Horas habladas válidas | Reloj 24 h | Ejemplos |
|---|---|---|---|
| madrugada | 12, 1–5 | `00:00`–`05:00` | `las dos de la madrugada` → `02:00`; `las doce de la madrugada` → `00:00` |
| mañana | 1–11 | `01:00`–`11:00` | `las ocho de la mañana` → `08:00` |
| mediodía | solo 12 | `12:00` | `las doce del mediodía` → `12:00` |
| tarde | 1–7 | `13:00`–`19:00` | `las tres de la tarde` → `15:00`; `la una de la tarde` → `13:00` |
| noche | 7–12 | `19:00`–`23:00` y `00:00` | `las ocho de la noche` → `20:00`; `las doce de la noche` → `00:00` |

Por eso `las nueve de la madrugada`, `las tres del mediodía` y `las diez de la tarde` salen `null`. El 7 vale en tarde y en noche (`19:00` en ambos). El 1–5 vale en madrugada y en mañana.

**Inglés**

| Meridiano | Horas habladas válidas | Reloj 24 h | Ejemplos |
|---|---|---|---|
| morning | 1–11 | `01:00`–`11:00` | `eight in the morning` → `08:00` |
| afternoon | 1–6 | `13:00`–`18:00` | `three in the afternoon` → `15:00` |
| evening | 5–9 | `17:00`–`21:00` | `seven in the evening` → `19:00` |
| night | 8–12 | `20:00`–`23:00` y `00:00` | `ten at night` → `22:00`; `twelve at night` → `00:00` |
| noon | solo 12 | `12:00` | `twelve noon` / `noon` / `12 noon` → `12:00` |
| midnight | solo 12 | `00:00` | `twelve midnight` / `midnight` → `00:00` |

Por eso `nine in the afternoon` y `two in the evening` salen `null`.

**AM/PM.** Solo con hora 1–12. `12 am` → `00:00`, `12 pm` → `12:00`. `15 pm`, `0 am`, `13 pm` y `15:00 pm` → `null`. AM/PM se acepta en ambos idiomas porque el contrato lo lista en `es` y en `en`.

### Fracciones y restas

Las fracciones de una hora 1–12 **exigen meridiano**. Sin meridiano, `las tres y media`, `half past three` y `three o'clock` → `null`. Con forma de 24 h sí entran: `quince y media` → `15:30`, `las quince en punto` → `15:00`.

- Español: `y media` = +30, `y cuarto` = +15, `en punto` = +0, `y M` / `con M` con `0 <= M <= 59`.
- Resta: `cuarto para las H`, `un cuarto para las H`, `H menos cuarto`, `M para las H`, `H menos M` con `1 <= M <= 29`.
- Inglés: `half past`, `quarter past` / `a quarter past` / `quarter after`, `quarter to` / `a quarter to` / `quarter of`, `M past` / `M after` / `M to` con `1 <= M <= 29`, `o'clock`.

La resta se hace **después** de resolver H con su meridiano, en minutos enteros, con vuelco de medianoche:

- `cuarto para la una de la tarde` → `12:45`
- `cuarto para la una de la madrugada` → `00:45`
- `cuarto para las doce de la noche` → `23:45`
- `cuarto para las doce del mediodía` → `11:45`
- `quarter to twelve midnight` → `23:45`
- `quarter to one am` → `00:45`

`M >= 30` en una resta (`las tres menos treinta de la tarde`) → `null`.

### Política de lengua cruzada

Las palabras tienen que pertenecer al `idioma` pedido. `las tres de la tarde` con `en`, `three in the afternoon` con `es`, `noon` con `es` y `mediodía` con `en` → `null`. **Solo el digital 24 h inequívoco `HH:MM` es neutro** (`15:30`, `00:00`, `08:30`). AM/PM suelto (`3 pm`) entra en ambos idiomas porque el contrato lo nombra en las dos listas; el resto de la frase (`a las` / `at`) sigue siendo de un solo idioma.

### Otras lecturas aceptadas

- Prefijos opcionales: `a las` / `las` / `la una` en español; `at` en inglés.
- Minutos hablados: `las tres y cuarenta y cinco de la tarde` → `15:45`; `three oh five pm` → `15:05`.
- Doces nombradas: `medianoche`, `a medianoche`, `la medianoche`, `mediodía`, `al mediodía`, `el mediodía`.
- `las quince`, `a las quince`, `las cero` cuentan como hora de 24 h porque llevan `las`, a diferencia del número desnudo.

## Censo de ambigüedad

Cada clase, con ejemplos y por qué sale `null`.

1. **12 h sin meridiano.** `las tres`, `tres y media`, `las tres y cuarto`, `cuarto para las tres`, `las tres en punto`, `at three`, `half past three`, `quarter past three`, `three o'clock`, `3:30`, `8:30`, `10:30`. AM y PM son dos lecturas defendibles.
2. **Doce desnuda.** `las doce`, `a las doce`, `twelve`, `at twelve`, `12:00`, `twelve o'clock`. Puede ser mediodía o medianoche.
3. **Dos horas o un rango.** `de 3 pm a 5 pm`, `entre las ocho y las nueve de la mañana`, `3 pm or 4 pm`, `from 2 pm to 4 pm`, `15:00 y 16:00`. El contrato pide una sola hora.
4. **Hora junto a una fecha.** `el viernes a las tres`, `ayer a las cinco de la tarde`, `mañana a las 15:00`, `tomorrow at 3 pm`, `December 5 at 10 am`. Sin `hoy` no hay instante civil, y el fragmento ya no es solo una hora. `mañana` aislado o junto a `a las` se lee como el día siguiente, no como la franja; `de la mañana` sí es meridiano.
5. **Hora y meridiano contradictorios.** `15:00 pm`, `15 am`, `las quince de la tarde`, `las tres del mediodía`, `las nueve de la madrugada`, `las diez de la tarde`, `nine in the afternoon`, `two in the evening`, `0 am`. La hora no cabe en ese meridiano, o ya es 24 h y el AM/PM sobra.
6. **Fuera de rango o reloj inválido.** `24:00`, `25:00`, `15:60`, `0:30 pm`, `13 pm`, `las veinticinco horas`, `las tres y sesenta de la tarde`.
7. **Números desnudos, no-horas y oraciones.** `15`, `quince`, `fifteen`, `150`, `hola`, `despiértame a las 7 am`, `wake me up at 7 am`. Extraer la hora de una orden violaría el contrato del fragmento entero.
8. **Duraciones.** `dos horas`, `media hora`, `en quince minutos`, `two hours`, `half an hour`, `in ten minutes`. Miden un lapso, no un punto del reloj. `15 horas` sí es hora porque 15 no es duración de 12 h.
9. **Franjas vagas sin hora de reloj.** `por la mañana`, `en la tarde`, `de noche`, `in the morning`, `this evening`, `at night`.
10. **Segundos o precisión bajo el minuto.** `15:30:45`, `3:30:10 pm`. No se trunca a `HH:MM`.
11. **Cruce de lengua.** Español con `idioma: 'en'`, inglés con `idioma: 'es'`. Solo `HH:MM` digital 24 h inequívoco es neutro.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/horas/index.ts` | Reexporta `leerHora` y los tipos públicos. |
| `grok/horas/leerHora.ts` | Boca del módulo: normaliza, rechaza ambigüedad y resuelve `es` / `en`. |
| `grok/horas/tipos.ts` | `Idioma`, `ResultadoHora`, meridiano y reloj interno. |
| `grok/horas/normalizar.ts` | Pliegue de dictado, AM/PM, `o'clock` y detección de segundos. |
| `grok/horas/numeros.ts` | Horas y minutos en dígitos o en palabras. |
| `grok/horas/meridiano.ts` | Rangos por meridiano natural y paso a 24 h. |
| `grok/horas/formato.ts` | `HH:MM` y resta de minutos con vuelco. |
| `grok/horas/horas.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/horas/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/horas/*.test.ts"
```

## Salida completa de las pruebas

```
▶ meridiano nombrado · español
  ✔ tarde, mañana, madrugada y noche (3.166197ms)
  ✔ las dos doces y formas de mediodía / medianoche (0.640742ms)
  ✔ am/pm explícito (0.505228ms)
✔ meridiano nombrado · español (5.15815ms)
▶ meridiano nombrado · inglés
  ✔ am/pm y las dos doces (0.792565ms)
  ✔ meridianos naturales (0.397398ms)
✔ meridiano nombrado · inglés (1.378048ms)
▶ fracciones · español
  ✔ y media / y cuarto / en punto con meridiano o 24 h (0.61259ms)
  ✔ cuarto para / menos cuarto, con vuelco (0.515837ms)
  ✔ M para las H / H menos M (0.257317ms)
  ✔ fracciones 1–12 sin meridiano → null (0.281294ms)
✔ fracciones · español (2.030207ms)
▶ fracciones · inglés
  ✔ half / quarter / oclock con meridiano (0.329124ms)
  ✔ quarter to / M to, con vuelco (0.258609ms)
  ✔ fracciones 1–12 sin meridiano → null (0.166956ms)
✔ fracciones · inglés (0.874915ms)
▶ formas de 24 horas
  ✔ digital inequívoco, neutro de idioma (0.261812ms)
  ✔ español hablado de 24 h (0.208364ms)
  ✔ inglés hablado de 24 h (0.219231ms)
  ✔ número desnudo y 10–12 digital sin meridiano → null (0.188493ms)
✔ formas de 24 horas (1.055857ms)
▶ minutos hablados tras la hora
  ✔ español (0.234633ms)
  ✔ inglés (0.139666ms)
✔ minutos hablados tras la hora (0.450702ms)
▶ cerca de ambigüedad · cada clase → null
  ✔ 1 · 12 h sin meridiano (0.247887ms)
  ✔ 2 · doce desnuda (0.136392ms)
  ✔ 3 · dos horas o un rango (1.381983ms)
  ✔ 4 · hora junto a una fecha (0.174514ms)
  ✔ 5 · hora y meridiano contradictorios (0.249245ms)
  ✔ 6 · fuera de rango o reloj inválido (0.164084ms)
  ✔ 7 · números desnudos, no-horas y oraciones (0.147521ms)
  ✔ 8 · duraciones (0.100985ms)
  ✔ 9 · franjas vagas sin hora de reloj (0.08283ms)
  ✔ 10 · segundos o precisión bajo el minuto (0.053866ms)
  ✔ 11 · cruce de lengua; solo HH:MM digital 24 h es neutro (0.159797ms)
✔ cerca de ambigüedad · cada clase → null (3.119393ms)
▶ dictado, bordes e idioma inválido
  ✔ mayúsculas, tildes omitidas y puntuación de borde (0.129921ms)
  ✔ vacío e idioma inválido → null (0.053744ms)
✔ dictado, bordes e idioma inválido (0.249137ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date ni Math.random ni escrituras (0.652464ms)
  ✔ la misma entrada produce la misma salida (0.818718ms)
✔ pureza y determinismo (1.585204ms)
ℹ tests 33
ℹ suites 9
ℹ pass 33
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 184.032629

```
