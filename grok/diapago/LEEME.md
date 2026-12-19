# Días de pago dictados · `grok/diapago`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **un** día de pago. Si la frase nombra una marca de pago del idioma pedido y un único día del mes (`1..31`) o un único día de la semana, devuelve `{ diaDelMes }` o `{ diaDeSemana }`. Si falta la marca, hay basura, cruce de lengua o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se extrae un día de una fecha desnuda, nunca se inventa el último día del mes y nunca se lee el reloj.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Normalización, números de día, días de semana y marcas de pago viven enteras dentro de `grok/diapago/`, declaradas abajo como copias internas.

## 1. Forma de salida, boca pública y enumerado canónico

```ts
export type Idioma = 'es' | 'en';
export type DiaDeSemana =
  | 'lunes'
  | 'martes'
  | 'miércoles'
  | 'jueves'
  | 'viernes'
  | 'sábado'
  | 'domingo';
export type LecturaDiaPago = { diaDelMes: number } | { diaDeSemana: DiaDeSemana };

leerDiaPago(frase: string, idioma: Idioma): LecturaDiaPago | null
```

- La frase entera tiene que consumirse. Cualquier residuo produce `null`.
- Hace falta una **marca de pago explícita** del idioma pedido. Sin ella, `null`.
- `diaDelMes` es un entero `1..31` inclusive. El día 31 se devuelve tal cual.
- **Enumerado canónico de día de semana:** tanto `'es'` como `'en'` mapean al mismo unión `DiaDeSemana` en español. `"I get paid on Fridays"` → `{ diaDeSemana: 'viernes' }`. `"payday is every Monday"` → `{ diaDeSemana: 'lunes' }`. `"cobro los viernes"` → `{ diaDeSemana: 'viernes' }`.
- Si `idioma` no es `'es'` ni `'en'`, o viene vacío, devuelve `null`.
- No hay parámetro `hoy`. No se usa reloj (`Date`, `Intl`, `Temporal`, `performance`), ni zona horaria, ni estado mutable, ni escrituras.

Boca: `grok/diapago/index.ts` y `grok/diapago/leerDiaPago.ts`.

## 2. Juicios explícitos

### 2.1 Disputa / dos días → `null`

Dos días del mes (`"me pagan el 15 y el 30"`, `"cobro el 1 y el 15"`, `"payday is the 1st and 15th"`, `"I get paid on the 15th and 30th"`), dos días de semana (`"cobro lunes y viernes"`, `"I get paid on Mondays and Fridays"`), o un día de semana junto a un día del mes (`"me pagan el viernes 15"`, `"I get paid on Friday the 15th"`) → `null`.

**Razón:** alineado con la inclinación de la casa y con la disciplina de rango/disputa. Este lector devuelve un único día de pago inequívoco, no un par ni un calendario.

### 2.2 Fin de mes → `null`

`"me pagan a fin de mes"`, `"cobro a finales de mes"`, `"me pagan el último día del mes"`, `"payday is at the end of the month"`, `"I get paid on the last day of the month"` → `null`.

**Razón:** «fin de mes» no es un entero fijo en `1..31` (los meses tienen 28, 29, 30 o 31 días). Inventar `30` o `31` fabricaría un día que la persona no dijo.

### 2.3 Monto en la misma frase → `null`

`"me pagan 800 dólares el 15"`, `"cobro 500 euros los viernes"`, `"I get paid 800 dollars on the 15th"`, `"they pay me $1200 every Friday"` → `null`. También `"me pagan 15"` sin artículo: el `15` se oye a la vez como día y como monto.

**Razón:** una frase que mezcla monto y día de pago es un enunciado compuesto de programa recurrente (linda con `grok/cifras/` y `grok/programas/`). Rechazarla evita confundir cantidades de dinero con números de día y deja limpia la frontera contra `grok/cifras/`.

### 2.4 Día 31 en meses cortos: asunto del consumidor

`"me pagan el 31"` → `{ diaDelMes: 31 }`. `"payday is on the 31st"` → `{ diaDelMes: 31 }`.

**Razón:** este lector no tiene mes ni año ni reloj. Recortar `31` a `28`/`29`/`30` inventaría un día. Si febrero o abril no tienen 31, lo resuelve quien consuma la lectura, no este módulo.

## 3. Censo de marcas de pago y formas de día

### 3.1 Marcas · español (`es`)

Sin una de estas marcas, `null`. Formas plegadas (sin tilde) también entran.

| Marca | Ejemplo que sí lee |
|---|---|
| `me pagan` | `me pagan el 15` |
| `nos pagan` | `nos pagan el 10` |
| `cobro` | `cobro los viernes` |
| `me depositan` | `me depositan el primero` |
| `nos depositan` | `nos depositan el 28` |
| `día de pago` / `dia de pago` | `día de pago el 8` |
| `mi día de pago` / `mi dia de pago` | `mi día de pago es el 20` |
| `recibo mi pago` | `recibo mi pago el 5` |
| `recibo mi sueldo` | `recibo mi sueldo el 12` |
| `recibo el sueldo` | `recibo el sueldo el 12` |
| `me llega el pago` | `me llega el pago el 7` |
| `me llega el sueldo` | `me llega el sueldo el 7` |
| `me cae el pago` | `me cae el pago el 3` |
| `me cae el sueldo` | `me cae el sueldo el 3` |
| `me cae la nómina` / `nomina` | `me cae la nómina el 25` |
| `me pagan el sueldo` | `me pagan el sueldo el 18` |
| `me pagan la nómina` / `nomina` | `me pagan la nómina el 18` |
| `me pagan la quincena` | solo con un día: `me pagan la quincena el 15` |

`me pagan la quincena` sola, sin día, → `null`.

### 3.2 Marcas · inglés (`en`)

| Marca | Ejemplo que sí lee |
|---|---|
| `payday` | `payday is on the 1st` |
| `pay day` | `pay day is the 10th` |
| `my payday` | `my payday is the 31st` |
| `my pay day` | `my pay day is the 10th` |
| `I get paid` | `I get paid on Fridays` |
| `we get paid` | `we get paid on the 1st of every month` |
| `get paid` | `get paid on the 4th` |
| `they pay me` | `they pay me on the 15th` |
| `they pay us` | `they pay us on the 22nd` |
| `my paycheck comes` | `my paycheck comes on the 6th` |
| `my paycheck arrives` | `my paycheck arrives on the 9th` |
| `my pay comes` | `my pay comes on the 11th` |
| `I receive my pay` | `I receive my pay on the 13th` |
| `I receive my paycheck` | `I receive my paycheck on the 14th` |
| `direct deposit hits` | `direct deposit hits on the 16th` |

### 3.3 Día del mes · español

Dígitos `1`..`31` con artículo o ancla de día: `el 15`, `día 1`, `el 1ro`, `el 1º`, `el 15 de cada mes`, `todos los 15`, `cada mes el 15`.

Palabras cardinales: `uno`, `dos`, `tres`, `cuatro`, `cinco`, `seis`, `siete`, `ocho`, `nueve`, `diez`, `once`, `doce`, `trece`, `catorce`, `quince`, `dieciséis`/`dieciseis`, `diecisiete`, `dieciocho`, `diecinueve`, `veinte`, `veintiuno`/`veintiún`, `veintidós`, `veintitrés`, `veinticuatro`, `veinticinco`, `veintiséis`, `veintisiete`, `veintiocho`, `veintinueve`, `treinta`, `treinta y uno`.

Ordinales: `primero`/`primer`, `segundo`, `tercero`/`tercer`, `cuarto`, `quinto`, `sexto`, `séptimo`, `octavo`, `noveno`, `décimo`.

Sufijos de dígito: `1ro`, `1er`, `1º`, `2do`, `3ro`, `3er`.

### 3.4 Día del mes · inglés

Dígitos con sufijo ordinal obligatorio coincidente: `the 1st`, `on the 1st`, `the 2nd`, `the 3rd`, `the 15th`, `on the 31st`, `the 15th of every month`. También `on the 15` / `the 15` (dígito con `the`). Sufijo que no coincide (`15st`, `1th`) → `null`.

Ordinales: `first`, `second`, `third`, `fourth`, `fifth`, `sixth`, `seventh`, `eighth`, `ninth`, `tenth`, `eleventh`, `twelfth`, `thirteenth`, `fourteenth`, `fifteenth`, `sixteenth`, `seventeenth`, `eighteenth`, `nineteenth`, `twentieth`, `twenty-first` … `twenty-ninth`, `thirtieth`, `thirty-first`.

Cardinales: `one` … `nineteen`, `twenty`, `twenty-one` … `twenty-nine`, `thirty`, `thirty-one`. El guion de `twenty-first` / `thirty-first` se pliega a espacio.

### 3.5 Día de semana · español

`lunes`, `martes`, `miércoles`/`miercoles`, `jueves`, `viernes`, `sábado`/`sabado`/`sábados`/`sabados`, `domingo`/`domingos`. Formas habituales: `los viernes`, `todos los viernes`, `cada viernes`, `el lunes`.

### 3.6 Día de semana · inglés

`Monday`/`Mondays`, `Tuesday`/`Tuesdays`, `Wednesday`/`Wednesdays`, `Thursday`/`Thursdays`, `Friday`/`Fridays`, `Saturday`/`Saturdays`, `Sunday`/`Sundays`. Formas: `on Fridays`, `every Friday`, `each Friday`, `on Monday`. La salida sigue siendo el enumerado español (`Friday` → `'viernes'`).

### 3.7 Envoltorio mensual con día

`cada mes el 15`, `el 15 de cada mes`, `on the 1st of every month` sí leen el día del mes. El ritmo mensual **sin** día (`cobro cada mes`, `I get paid every month`) → `null`.

## 4. Fronteras contra otros lectores `grok/`

### Contra `grok/fechas/`

Una fecha desnuda, una fecha civil con mes o año, o una relativa de calendario pertenece a fechas, no a este lector.

- Sin marca: `"el 15 de mayo vence la tarjeta"`, `"el 15"`, `"los viernes"`, `"on the 1st"`, `"every Friday"`, `"the 15th of May"` → `null`.
- Con marca pero fecha concreta: `"me pagan el 15 de mayo"`, `"me pagan el 15 de enero de 2027"`, `"I get paid on May 15th"`, `"payday is May 1st"` → `null`. Un día con mes o año nombrado es fecha de calendario, no un día de pago recurrente.
- Relativas: `"me pagan mañana"`, `"cobro hoy"`, `"me pagan pasado mañana"`, `"me pagaron ayer"`, `"I get paid tomorrow"`, `"payday is today"` → `null`.
- Relativas de día de semana con ancla: `"el próximo viernes"`, `"next Friday"`, `"próximo"` / `"next"` / `"pasado"` / `"last"` / `"este"` / `"this"` → `null`. Eso es el viernes venidero o el pasado, no el hábito de cobro.

### Contra `grok/frecuencias/`

Un ritmo sin día no es un día de pago: `"me pagan cada dos semanas"`, `"cobro semanal"`, `"me pagan quincenal"`, `"cobro cada mes"`, `"me pagan mensual"`, `"I get paid biweekly"`, `"I get paid every two weeks"`, `"payday is weekly"`, `"I get paid monthly"` → `null`.

### Contra `grok/cifras/`

Un monto, con o sin moneda nombrada, en la misma frase → `null` (juicio 2.3). Este módulo no lee cifras ni monedas. Un dígito de día sin artículo (`"me pagan 15"`) también sale `null` para no pisar esa frontera.

## 5. Censo de ambigüedad (todas las clases `null`)

1. **Sin marca de pago.** `"el 15"`, `"los viernes"`, `"on the 1st"`, `"every Friday"`, `"the 15th of May"`, `"el 15 de mayo vence la tarjeta"`.
2. **Marca sin día.** `"me pagan"`, `"cobro pronto"`, `"payday soon"`, `"I get paid"`, `"me pagan la quincena"`.
3. **Fecha de calendario con mes o año.** `"me pagan el 15 de mayo"`, `"me pagan el 15 de enero de 2027"`, `"I get paid on May 15th"`, `"payday is May 1st"`.
4. **Fecha relativa.** `"me pagan mañana"`, `"cobro hoy"`, `"me pagan pasado mañana"`, `"me pagaron ayer"`, `"I get paid tomorrow"`, `"payday is today"`, `"me pagan el próximo viernes"`, `"I get paid next Friday"`, `"me pagan este viernes"`, `"I get paid this Friday"`, `"I get paid last Friday"`.
5. **Ritmo sin día.** `"me pagan cada dos semanas"`, `"cobro semanal"`, `"me pagan quincenal"`, `"cobro cada mes"`, `"me pagan mensual"`, `"I get paid biweekly"`, `"I get paid every two weeks"`, `"payday is weekly"`, `"I get paid monthly"`.
6. **Fin de mes.** `"me pagan a fin de mes"`, `"cobro a finales de mes"`, `"me pagan el último día del mes"`, `"payday is at the end of the month"`, `"I get paid on the last day of the month"`.
7. **Dos días / disputa.** `"me pagan el 15 y el 30"`, `"cobro el 1 y el 15"`, `"payday is the 1st and 15th"`, `"I get paid on the 15th and 30th"`, `"cobro lunes y viernes"`, `"I get paid on Mondays and Fridays"`, `"me pagan el viernes 15"`, `"I get paid on Friday the 15th"`.
8. **Monto en la misma frase.** `"me pagan 800 dólares el 15"`, `"cobro 500 euros los viernes"`, `"I get paid 800 dollars on the 15th"`, `"they pay me $1200 every Friday"`, `"me pagan 15"`.
9. **Día fuera de rango o inválido.** `"me pagan el 0"`, `"me pagan el 32"`, `"payday is the 35th"`, `"me pagan el 15.5"`, `"me pagan el 99"`, `"I get paid on the 15st"`.
10. **Cruce de lengua e idioma inválido.** `"payday is el 15"` con `'en'`; `"me pagan on Fridays"` con `'es'`; `"me pagan el 15"` con `'en'`; `"payday is on the 1st"` con `'es'`; idioma `'fr'`, `''` o `'ES'`.
11. **Vacío.** `""`, `"   "`.

## 6. Copias internas

Nada se importa de otras carpetas `grok/`. Cada ayudante vive en este directorio:

| Copia interna | Origen de la idea (no se importa) | Archivo local |
|---|---|---|
| Pliegue de dictado, bordes y recorte | disciplina de `grok/fechas/` y `grok/frecuencias/` | `normalizar.ts` |
| Día del mes en dígitos, ordinales y palabras `1..31` | tablas de día de `grok/frecuencias/` / `grok/fechas/`, recortadas a este contrato | `numeros.ts` |
| Días de semana, aquí con salida canónica española | tablas de `grok/frecuencias/`, reescritas | `dias.ts` |
| Marcas de pago ES/EN | propias de este lector | `marcadores.ts` |

## 7. Archivos

| Archivo | Qué hace |
|---|---|
| `grok/diapago/index.ts` | Reexporta `leerDiaPago` y los tipos públicos. |
| `grok/diapago/leerDiaPago.ts` | Boca del módulo: valida idioma, exige marca, aplica cercas y devuelve un solo día. |
| `grok/diapago/tipos.ts` | `Idioma`, `DiaDeSemana`, `LecturaDiaPago`. |
| `grok/diapago/normalizar.ts` | Pliegue de dictado, bordes y recorte. |
| `grok/diapago/numeros.ts` | Día del mes en dígitos y en palabras. |
| `grok/diapago/dias.ts` | Días de semana al enumerado canónico español. |
| `grok/diapago/marcadores.ts` | Marcas obligatorias de pago por idioma. |
| `grok/diapago/diapago.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/diapago/LEEME.md` | Este documento. |

`git diff --stat origin/main` muestra solo archivos dentro de `grok/diapago/`.

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/diapago/*.test.ts"
```

## 8. Salida completa de las pruebas

```
▶ día del mes · español
  ✔ dígitos, ordinales cortos y día 1 / 15 / 31 (6.272349ms)
  ✔ palabras cardinales y ordinales (0.686805ms)
✔ día del mes · español (7.775401ms)
▶ día del mes · inglés
  ✔ dígitos ordinales, on the 15 y día 1 / 15 / 31 (1.950374ms)
  ✔ palabras cardinales y ordinales (0.476003ms)
✔ día del mes · inglés (2.615497ms)
▶ día de semana · enumerado canónico español
  ✔ los siete días en español, con formas habituales (0.482852ms)
  ✔ los siete días en inglés mapean al enumerado español (0.431155ms)
✔ día de semana · enumerado canónico español (1.208055ms)
▶ cercas y juicios · null
  ✔ fecha desnuda sin marca de pago (1.326377ms)
  ✔ fecha de calendario con mes o año (0.237731ms)
  ✔ fechas relativas, incluido próximo / next / este / this (0.299686ms)
  ✔ ritmo sin día (0.407252ms)
  ✔ marca de pago sin día, y fin de mes (0.242371ms)
  ✔ disputa de dos días (0.270209ms)
  ✔ monto en la misma frase (0.180134ms)
  ✔ día fuera de rango o inválido (0.189383ms)
  ✔ separación estricta de idioma (0.083501ms)
✔ cercas y juicios · null (3.534831ms)
▶ dictado, bordes y día 31
  ✔ mayúsculas, tildes omitidas y puntuación de borde (0.286035ms)
  ✔ día 31 se devuelve tal cual; el mes corto es del consumidor (0.141979ms)
  ✔ vacío → null (0.071227ms)
✔ dictado, bordes y día 31 (0.637834ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, Date, Intl, Temporal ni escrituras (0.782607ms)
  ✔ la misma entrada produce la misma salida (0.287333ms)
✔ pureza y determinismo (1.14616ms)
ℹ tests 20
ℹ suites 6
ℹ pass 20
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 170.665283
```
