# Lector del programa recurrente dicho · `grok/programas`

Módulo autocontenido, puro y sin estado que lee **una frase entera** como **un** programa recurrente de pago o aporte: sujeto, cantidad, moneda nombrada, ritmo y, si aparece, un ancla de día o de fecha de inicio. Si la frase es un programa limpio, devuelve `ProgramaRecurrenteLeido`. Si hay residuo, un dato incompleto o **dos lecturas defendibles**, devuelve `null`. La confianza gana a la cobertura: nunca se adivina la moneda, nunca se extrae un programa de dentro de otra clase de frase y nunca se lee el reloj.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Cifras, monedas, fechas civiles y normalización viven enteras dentro de `grok/programas/`, declaradas abajo como copias internas.

## 1. Forma de salida

```ts
export type RitmoPrograma = {
  unidad: 'dia' | 'semana' | 'mes' | 'anio';
  cada: number;
};

export type DiaSemana =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export type AnclaPrograma =
  | { tipo: 'dia_mes'; dia: number }          // 1..31
  | { tipo: 'dia_semana'; dia: DiaSemana }
  | { tipo: 'fecha_inicio'; fecha: string };  // YYYY-MM-DD civil

export type ProgramaRecurrenteLeido = {
  sujeto: string;
  cantidad: number;
  moneda: Moneda;
  ritmo: RitmoPrograma;
  ancla: AnclaPrograma | null;
};

leerProgramaRecurrente(frase: string, idioma: 'es' | 'en', hoy?: string): ProgramaRecurrenteLeido | null
```

- La frase entera tiene que consumirse. Cualquier residuo produce `null`.
- Si `idioma` no es `'es'` ni `'en'`, devuelve `null`.
- `sujeto` es obligatorio: cuenta o persona del pago/aporte, ya normalizada.
- `cantidad` es finita y **estrictamente `> 0`**.
- `moneda` es un código ISO 4217 en mayúsculas y **es obligatoria**.
- `ritmo.cada` es un entero `>= 1`.
- `ancla` puede ser `null` cuando el compromiso (`sujeto`, `cantidad`, `moneda`, `ritmo`) está completo y la frase no nombra día ni fecha de inicio.
- No hay reloj (`Date`, `Intl`, `Temporal`, `performance`), no hay estado mutable y no hay escrituras.

## 2. Verbos, ritmo y anclas por idioma

El verbo declarativo en **presente** es obligatorio. `yo` / `I` es opcional. El pasado, el infinitivo de meta y los verbos de otro frente salen `null`.

### Español (`es`)

| Pieza | Formas declaradas |
|---|---|
| Verbos | `pago`, `pongo`, `abono`, `transfiero`, `paso`, `deposito`, `envío`/`envio`, `mando`, `ahorro` (solo sin marca de meta) |
| Diario | `todos los días`, `cada día`, `diario`, `diariamente` → `{ unidad: 'dia', cada: 1 }` |
| Cada N días | `cada N días` → `{ unidad: 'dia', cada: N }` |
| Semanal | `cada semana`, `todas las semanas`, `semanal`, `semanalmente`, `cada <día>`, `todos los <días>` → `{ unidad: 'semana', cada: 1 }` |
| Cada dos semanas | `cada dos semanas`, `cada 2 semanas` → `{ unidad: 'semana', cada: 2 }` |
| Quincenal | `cada quince días`, `cada 15 días`, `quincenal`, `quincenalmente` → `{ unidad: 'dia', cada: 15 }` |
| Mensual | `cada mes`, `todos los meses`, `al mes`, `mensual`, `mensualmente`, `el <N> de cada mes` → `{ unidad: 'mes', cada: 1 }` |
| Cada N meses | `cada N meses`, `bimestral` (2), `trimestral` (3), `semestral` (6) |
| Anual | `cada año`, `todos los años`, `anual`, `anualmente` → `{ unidad: 'anio', cada: 1 }` |

### Inglés (`en`)

| Pieza | Formas declaradas |
|---|---|
| Verbos | `pay`, `put`, `transfer`, `move`, `deposit`, `send`, `save` (solo sin marca de meta) |
| Diario | `every day`, `daily` → `{ unidad: 'dia', cada: 1 }` |
| Cada N días | `every N days` → `{ unidad: 'dia', cada: N }` |
| Semanal | `every week`, `weekly`, `every <weekday>` → `{ unidad: 'semana', cada: 1 }` |
| Cada dos semanas | `every two weeks`, `every 2 weeks`, `biweekly` → `{ unidad: 'semana', cada: 2 }` |
| Quince días | `every 15 days`, `every fifteen days` → `{ unidad: 'dia', cada: 15 }` |
| Mensual | `every month`, `monthly`, `per month`, `a month`, `on the <N>th of every month` → `{ unidad: 'mes', cada: 1 }` |
| Cada N meses | `every N months`, `quarterly` (3) |
| Anual | `every year`, `yearly`, `annually` → `{ unidad: 'anio', cada: 1 }` |

### Anclas

| Clase | Ejemplos | Resultado |
|---|---|---|
| Día del mes | `el 15 de cada mes`, `los días 15 de cada mes`, `on the 15th of every month` | `{ tipo: 'dia_mes', dia: 15 }` si `N` está en `1..31` |
| Día de semana | `cada viernes`, `todos los lunes`, `every Friday`, `cada dos viernes`, `every two Fridays` | `{ tipo: 'dia_semana', dia: 'viernes' }` |
| Inicio completo | `desde el 2027-01-15`, `desde el 15 de enero de 2027`, `a partir del 15 de enero de 2027`, `starting January 15, 2027`, `starting 2027-01-15` | `{ tipo: 'fecha_inicio', fecha: '2027-01-15' }` |
| Inicio relativo o parcial | `desde hoy`, `desde mañana`, `a partir de la próxima semana`, `desde el próximo lunes`, `desde el 15 de marzo`, `starting today`, `starting tomorrow`, `starting next Monday`, `starting March 15` | se resuelve contra `hoy`; sin `hoy` válido → `null` |

Formas naturales de la nota de la casa, todas leídas:

- `pago la Visa el 15 de cada mes, 200 dólares`
- `cada viernes pongo 50 dólares en Banpro`
- `cada mes pago 200 dólares a la Visa`
- `pago 150 dólares a Carlos cada quince días`
- `I pay Visa 200 USD on the 15th of every month`
- `every Friday I put 50 dollars into Banpro`
- `I pay Visa 200 USD every month`

## 3. Monedas aceptadas y rechazadas

Misma disciplina de códigos ISO que los otros lectores `grok/`.

| Formas aceptadas | Código |
|---|---|
| `dólar(es)`, `dollar(s)`, `USD`, `US$`, `dólares estadounidenses`, `US dollars` | `USD` |
| `euro(s)`, `EUR`, `€` | `EUR` |
| `libra(s)`, `pound(s)`, `GBP`, `£` | `GBP` |
| `córdoba(s)`, `NIO`, `C$` | `NIO` |
| `pesos mexicanos` / `Mexican pesos`, `MXN` | `MXN` |
| `pesos colombianos` / `Colombian pesos`, `COP` | `COP` |
| `pesos argentinos` / `Argentine pesos`, `ARS` | `ARS` |
| `pesos chilenos` / `Chilean pesos`, `CLP` | `CLP` |
| `sol(es)`, `PEN` | `PEN` |
| `colón` / `colones`, `CRC` | `CRC` |
| `quetzal(es)`, `GTQ` | `GTQ` |
| `lempira(s)`, `HNL` | `HNL` |
| `pesos dominicanos` / `Dominican pesos`, `DOP` | `DOP` |
| `pesos uruguayos` / `Uruguayan pesos`, `UYU` | `UYU` |
| `dólares canadienses` / `Canadian dollars`, `CAD` | `CAD` |
| `real(es)` / `reais`, `BRL` | `BRL` |
| `yen` / `yenes`, `JPY` | `JPY` |
| `francos suizos` / `Swiss francs`, `CHF` | `CHF` |

Rechazos declarados:

- **`$` desnudo** → `null`.
- **`pesos` / `peso` sin país** → `null`.
- **Cifra sin moneda** → `null`.
- `dólares` solo entra con `idioma: 'es'`; `dollars` solo con `idioma: 'en'`.

Separadores: en `es`, miles con `.` y decimal con `,` (`1.200`, `36,5`). En `en`, miles con `,` y decimal con `.` (`1,200`, `36.5`). El separador del otro idioma sale `null`.

## 4. Normalización de `sujeto`

Sobre el sujeto, después de plegar la frase:

1. Recorte y colapso de espacios, incluidos tabs, saltos y NBSP.
2. Minúsculas y plegado NFD (`á` → `a`, `ñ` → `n`, `ü` → `u`).
3. Retiro de artículos y posesivos de borde ES/EN: `el`, `la`, `los`, `las`, `un`, `una`, `mi`, `mis`, `the`, `a`, `an`, `my`, `our`, y el resto de la tabla de borde.

El prefijo genérico **se conserva** cuando acompaña un nombre propio:

| Dictado | `sujeto` |
|---|---|
| `la Visa` | `visa` |
| `la tarjeta Visa` | `tarjeta visa` |
| `la cuenta Chase` | `cuenta chase` |
| `the Visa card` | `visa card` |
| `the Chase account` | `chase account` |
| `Banpro` | `banpro` |
| `Carlos` | `carlos` |

Vacío o genérico estructural suelto (`cuenta`, `tarjeta`, `banco`, `mi cuenta`, `account`, `card`, `bank`, y los compuestos `cuenta de ahorros`, `savings account`) → la lectura entera es `null`, porque `sujeto` es obligatorio.

Este lector no casa el nombre con las cuentas del libro.

## 5. Juicios declarados

### Ancla `null` en mensual (u otro ritmo) sin día

`cada mes pago 200 dólares a la Visa` e `I pay Visa 200 USD every month` devuelven la lectura con **`ancla: null`**, no la lectura entera en `null`. El compromiso (`sujeto`, `cantidad`, `moneda`, `ritmo`) está completo y sin ambigüedad; `ancla: null` deja que el asiento pida solo el día si lo necesita.

### Fecha de inicio completa sin `hoy`

Una fecha civil completa con año (`desde el 15 de enero de 2027`, `starting January 15, 2027`, `2027-01-15`) **no necesita `hoy`**: es determinista y autónoma. Si la fecha civil es inválida (`30 de febrero de 2027`, `February 30, 2027`) → `null`.

### Fecha relativa o parcial

`desde hoy`, `desde mañana`, `a partir de la próxima semana`, `desde el próximo lunes`, `desde el 15 de marzo` y sus equivalentes ingleses se resuelven contra `hoy` (`YYYY-MM-DD`, validado civilmente sin reloj). **Si `hoy` falta o es inválido, `null` sin consultar reloj.**

Juicios de resolución, con `hoy = 2026-12-19` (sábado):

- `desde hoy` / `starting today` → `2026-12-19`
- `desde mañana` / `starting tomorrow` → `2026-12-20`
- `desde el próximo lunes` / `starting next Monday` → el lunes **estrictamente posterior** (`2026-12-21`)
- `a partir de la próxima semana` → lunes de la semana lunes–domingo siguiente (`2026-12-21`)
- `desde el 15 de marzo` / `starting March 15` → si ese día en el año de `hoy` es `>= hoy`, ese año; si ya pasó, `hoy.y + 1` (`2027-03-15`)

### Quincenal frente a cada dos semanas

`quincenal` / `cada quince días` / `every 15 days` → `{ unidad: 'dia', cada: 15 }`.
`cada dos semanas` / `biweekly` → `{ unidad: 'semana', cada: 2 }`.
No se unifican: el contrato las distingue.

### Día del mes `1..31`

A diferencia del lector de frecuencias (que se detiene en 28), este contrato admite `1..31`. `el 32` y `el 0` salen `null`. El módulo no recorta al último día del mes.

### Dos anclas

Una frase solo puede devolver **un** `ancla`. Día de mes o de semana **junto con** fecha de inicio, o dos días en conflicto (`el 15 y el 30 de cada mes`, `cada lunes y viernes`) → `null`.

### Idioma estricto

No se mezclan verbos ni marcas entre `es` y `en`. Frase inglesa con `idioma: 'es'`, `dollars` con `es` y `dólares` con `en` salen `null`.

### Copias internas declaradas

Este módulo **no importa** `grok/cifras/`, `grok/fechas/` ni ningún otro lector. Trae su propia copia:

- `normalizar.ts` — colapso de espacios/NBSP, pliegue NFD, tokens.
- `decimal.ts` y `numeros.ts` — dígitos, separadores por idioma y números hablados.
- `monedas.ts` — tabla ISO, símbolos inequívocos y rechazo de `$` / `pesos` a secas.
- `calendario.ts` — aritmética civil entera (bisiestos, suma de días, día de semana).
- `sujetos.ts` — normalización de cuenta o persona, con prefijo genérico conservado.

La copia es interna y no crea dependencias nuevas.

## 6. Censo de casos cercados

Cada clase, con ejemplos. Todas devuelven `null`.

1. **Programa de una sola vez (sin marca de ritmo), frontera contra programa simple.** `pago la Visa el viernes, 200 dólares`, `pago la Visa el 15, 200 dólares`, `I pay Visa 200 USD on Friday`.
2. **Ancla dependiente de `hoy` sin `hoy`.** `cada mes pago 200 dólares a la Visa desde mañana`, `cada semana pongo 50 dólares en Banpro desde el próximo lunes`, `cada mes pago 200 dólares a la Visa desde el 15 de marzo`, `I pay Visa 200 USD every month starting tomorrow`.
3. **Movimiento ya hecho en pasado.** `pagué la Visa el 15, 200 dólares`, `pagué la Visa cada mes, 200 dólares`, `puse 50 dólares en Banpro el viernes`, `I paid Visa 200 USD on the 15th`, `I paid Visa 200 USD every month`.
4. **Meta con ritmo, frontera contra `grok/metas/`.** `quiero ahorrar 500 dólares al mes`, `mi meta es ahorrar 500 dólares cada mes`, `quiero poner 200 dólares al mes en Banpro`, `I want to save 500 USD a month`, `my goal is to save 500 USD every month`.
5. **Sin cantidad, sin sujeto o sin ritmo.** `pago la Visa cada mes`, `cada viernes pongo 50 dólares`, `pago la Visa 200 dólares`.
6. **Sujeto genérico suelto.** `cada mes pago 200 dólares a la cuenta`, `… a la tarjeta`, `… al banco`, `… a mi cuenta`, `I pay 200 USD every month to the account`.
7. **Moneda ausente o ambigua.** `$` desnudo, `pesos` sin país, cifra sin moneda.
8. **Dos cantidades, dos monedas, aproximaciones, rangos, cero o negativo.** `cada mes pago 200 dólares y 50 dólares a la Visa`, `cada mes pago como 200 dólares a la Visa`, `cada mes pago 0 dólares a la Visa`, `cada mes pago -200 dólares a la Visa`.
9. **Fechas civiles inválidas y día del mes fuera de `1..31`.** `desde el 30 de febrero de 2027`, `starting February 30, 2027`, `el 32 de cada mes`, `el 0 de cada mes`.
10. **Múltiples anclas o ritmos en conflicto.** `el 15 y el 30 de cada mes`, `cada lunes y viernes`, `every Monday and Friday`.
11. **Frontera contra saldos, deudas y transferencias.** `la Visa tiene 200 dólares cada mes`, `debo 200 dólares a Carlos cada mes`, `pasé 200 dólares de Chase a Banpro cada mes`, `Chase has 200 USD every month`, `I owe Carlos 200 USD every month`, `I moved 200 USD from Chase to Banpro every month`.
12. **Idioma cruzado, vacío, idioma inválido o separador cruzado.** Frase inglesa con `es`, `1,200` con `es`, `1.200` con `en`, `""`.

## 7. Archivos

- `grok/programas/index.ts` — boca pública
- `grok/programas/leerProgramaRecurrente.ts` — lector y reexportación de tipos
- `grok/programas/tipos.ts` — forma de salida
- `grok/programas/normalizar.ts` — copia interna de pliegue y tokens
- `grok/programas/numeros.ts` — copia interna de dígitos y palabras
- `grok/programas/decimal.ts` — decimal exacto no negativo
- `grok/programas/monedas.ts` — copia interna de monedas
- `grok/programas/sujetos.ts` — normalización de sujeto
- `grok/programas/calendario.ts` — copia interna de aritmética civil
- `grok/programas/ritmos.ts` — marcas de ritmo y anclas de día
- `grok/programas/inicios.ts` — fechas de inicio completas, relativas y parciales
- `grok/programas/programas.test.ts` — batería `node:test`
- `grok/programas/LEEME.md` — este documento

## 8. Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/programas/*.test.ts"
```

```
▶ mensual con día
  ✔ español e inglés (5.430024ms)
✔ mensual con día (6.128962ms)
▶ semanal con día de semana
  ✔ español e inglés (2.000375ms)
✔ semanal con día de semana (2.114284ms)
▶ quincenal y cada dos semanas
  ✔ cada quince días, quincenal, cada dos semanas, biweekly (1.555438ms)
✔ quincenal y cada dos semanas (1.698329ms)
▶ mensual sin día · juicio ancla null
  ✔ el compromiso queda completo con ancla null (0.341889ms)
✔ mensual sin día · juicio ancla null (0.429922ms)
▶ ritmos declarados restantes
  ✔ diario, semanal, N meses, anual y verbos (1.328502ms)
✔ ritmos declarados restantes (1.550147ms)
▶ sujeto · prefijo genérico y bordes
  ✔ conserva cuenta/tarjeta y recorta artículos (0.412448ms)
✔ sujeto · prefijo genérico y bordes (0.531792ms)
▶ fecha de inicio completa sin hoy
  ✔ ISO y fecha nombrada con año se resuelven solas (1.16304ms)
✔ fecha de inicio completa sin hoy (1.234999ms)
▶ fecha de inicio relativa o parcial
  ✔ con hoy se resuelve; sin hoy sale null (1.501621ms)
✔ fecha de inicio relativa o parcial (1.574591ms)
▶ cercas · programa de una sola vez
  ✔ sin marca de ritmo → null (0.27045ms)
✔ cercas · programa de una sola vez (0.40803ms)
▶ cercas · pasado
  ✔ hecho ya ocurrido → null (0.259108ms)
✔ cercas · pasado (0.328821ms)
▶ cercas · meta con ritmo
  ✔ frontera contra grok/metas/ → null (0.134744ms)
✔ cercas · meta con ritmo (0.181324ms)
▶ cercas · moneda ambigua o ausente
  ✔ $ desnudo, pesos sin país y cifra sin moneda → null (0.217643ms)
✔ cercas · moneda ambigua o ausente (0.260792ms)
▶ cercas · sujeto, cantidad, fechas y anclas
  ✔ sin sujeto, genérico, sin cantidad, dos cantidades, aproximaciones, fechas inválidas, doble ancla (0.676695ms)
✔ cercas · sujeto, cantidad, fechas y anclas (0.731195ms)
▶ cercas · fronteras de otros lectores
  ✔ saldos, deudas y transferencias en pasado → null (0.127056ms)
✔ cercas · fronteras de otros lectores (0.179101ms)
▶ idioma estricto, vacío y bordes
  ✔ no mezcla verbos ni marcas; vacío e idioma inválido → null (0.202583ms)
✔ idioma estricto, vacío y bordes (0.246895ms)
▶ pureza y determinismo
  ✔ el módulo no usa Date, Intl, Temporal, performance, Math.random ni escrituras (1.259183ms)
  ✔ la misma entrada produce la misma salida (0.255789ms)
✔ pureza y determinismo (1.599162ms)
ℹ tests 17
ℹ suites 16
ℹ pass 17
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 157.483068
```
