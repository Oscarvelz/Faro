# Consistencia del libro · `grok/consistencia`

Módulo autocontenido, puro y sin estado que **audita** un libro de líneas y devuelve hallazgos. No corrige, no borra, no inserta y no consulta el reloj: la fecha de corte llega en `opciones.hoy`.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni otros directorios `grok/`.

## Qué se construyó

Boca pública, exportada desde `index.ts` y desde `auditarLibro.ts`:

```ts
auditarLibro(
  lineas: readonly LineaLibro[],
  opciones: OpcionesAuditoria,
): Hallazgo[]
```

- Libro vacío o limpio → `[]`.
- Cada `Hallazgo.lineas` usa índices **0-based** sobre el arreglo recibido, ordenados de menor a mayor.
- La salida se ordena por clase en el orden canónico 1..8 de abajo y, dentro de cada clase, por `lineas[0]` ascendente (desempate lexicográfico sobre el resto de `lineas`).
- Cada `detalle` nombra solo lo observado y dónde. No acusa a quien anotó ni afirma una causa.

## Convención de índices

Los índices son **0-based**: la primera línea del arreglo es `0`. El auditor no reenumera ni reordena el libro de entrada.

## Parámetro `hoy` inválido

Si `opciones?.hoy` no es una fecha civil ISO real `YYYY-MM-DD` (`2025-02-29`, `2026-13-01`, `""`, `"hoy"`, un valor ausente, etc.), el auditor **se detiene** y devuelve un único hallazgo:

```ts
[{
  clase: 'fecha_invalida',
  severidad: 'hecho',
  lineas: [],
  detalle: 'El parámetro «hoy» no es una fecha ISO válida (YYYY-MM-DD). Valor observado: «…».',
}]
```

**Rationale.** Sin una fecha de corte válida no se puede decidir `fecha_futura`. Seguir el resto de reglas mezclaría hallazgos del libro con un parámetro roto. `lineas: []` marca que el problema no está en una fila del libro. El valor observado se incluye en forma neutra para que el hallazgo sea verificable.

La validación de fechas no usa `Date`: comprueba `YYYY-MM-DD`, mes 1–12 y día real, incluidos bisiestos (`2024-02-29` válida, `2025-02-29` inválida).

## Tipos de movimiento

`fecha_futura` solo aplica si el `tipo`, ya normalizado (recorte, minúsculas, sin acentos, `_` como espacio), está en esta lista:

- `ingreso`
- `gasto`
- `venta`
- `prestamo` (`préstamo`)
- `deuda`
- `abono`
- `ahorro`
- `remesa enviada` (`remesa_enviada`)
- `remesa recibida` (`remesa_recibida`)
- `mover`

`programa` **no** es un tipo de movimiento y no emite `fecha_futura`. Una fecha inválida emite `fecha_invalida`, no `fecha_futura`. La comparación es estricta: `fecha > hoy`.

## Las 8 clases

### 1. `duplicada_exacta` · severidad `hecho`

Dos o más líneas con la misma `fecha`, `tipo`, `monto` (igualdad de número finito), `moneda`, `cuenta` (`undefined`/ausente = `""`) y `nota` (igualdad cruda: mayúsculas, acentos, espacios y puntuación cuentan). Un hallazgo por grupo, con todos los índices.

**Rationale.** Copias literales son un hecho observable. Un monto no finito no entra en estos grupos.

### 2. `duplicada_cercana` · severidad `sospecha`

Dos o más líneas con la misma `fecha`, `tipo`, `monto` finito, `moneda` y `cuenta`, cuyas notas coinciden al ignorar mayúsculas, acentos, espacios (recorte y colapso interno) y puntuación, **y** hay al menos dos notas crudas distintas en el grupo.

Un par con la misma nota cruda emite **solo** `duplicada_exacta`, nunca `duplicada_cercana`.

**Rationale.** La coincidencia aproximada es una sospecha, no un hecho. Si el grupo mezcla copias exactas y una variante cercana, el hallazgo lista todos los índices del grupo normalizado.

### 3. `fecha_invalida` · severidad `hecho`

`fecha` de la línea no es una fecha civil ISO real. Un hallazgo por línea (`lineas: [i]`).

**Rationale.** Una fecha imposible o no ISO no se puede ordenar ni comparar con `hoy`.

### 4. `fecha_futura` · severidad `hecho`

Fecha ISO válida estrictamente posterior a `hoy` y tipo de movimiento de la lista anterior. Un hallazgo por línea.

**Rationale.** Un movimiento asentado después del corte es un hecho respecto de `hoy`. Un `programa` futuro puede ser una meta, no un asiento ya ocurrido.

### 5. `monto_roto` · severidad `hecho`

`monto` no es un número finito (`NaN`, `Infinity`, `-Infinity`, no-número en tiempo de ejecución) o es `<= 0`. Un hallazgo por línea.

**Rationale.** El libro declara montos positivos finitos. Cero y negativos quedan fuera de ese contrato.

### 6. `remesa_sin_direccion` · severidad `hecho`

Tipo normalizado igual a `remesa`, sin `enviada` ni `recibida`. Un hallazgo por línea.

**Rationale.** Sin dirección no se sabe si el dinero entra o sale. `remesa enviada` y `remesa recibida` no disparan esta clase.

### 7. `cuenta_en_dos_monedas` · severidad `sospecha`

La misma `cuenta` no vacía (recortada) aparece con dos o más monedas no vacías distintas. Las monedas se comparan recortadas y en mayúsculas (`usd` y `USD` no disparan). Un hallazgo por cuenta; `lineas` lista las filas de esa cuenta con moneda no vacía; `detalle` nombra la cuenta y las monedas en orden alfabético.

**Rationale.** Una cuenta en dos monedas puede ser real o un desliz de código de moneda. Por eso es sospecha.

### 8. `prestamo_sin_nombre` · severidad `hecho`

Tipo normalizado `prestamo` o `deuda`, y `cuenta` (recortada) y `nota` (recortada) ambas vacías o ausentes. Un hallazgo por línea. Basta con cuenta **o** nota para no disparar.

**Rationale.** Un préstamo o una deuda sin contraparte nombrada no identifica el vínculo.

## Archivos

- `grok/consistencia/index.ts` — reexporta la boca pública
- `grok/consistencia/auditarLibro.ts` — orquesta, valida `hoy` y ordena
- `grok/consistencia/tipos.ts` — tipos, orden canónico y lista de movimientos
- `grok/consistencia/fecha.ts` — fecha ISO civil sin `Date`
- `grok/consistencia/normalizar.ts` — tipo, nota, cuenta, moneda y texto observado
- `grok/consistencia/reglas.ts` — las 8 clases
- `grok/consistencia/consistencia.test.ts` — suite `node:test`
- `grok/consistencia/LEEME.md` — este archivo

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/consistencia/*.test.ts"
```

```
▶ libro vacío y libro limpio
  ✔ libro vacío → [] (1.306712ms)
  ✔ libro limpio → [] (1.204456ms)
✔ libro vacío y libro limpio (3.216448ms)
▶ parámetro hoy inválido
  ✔ hoy="2025-02-29" → un solo fecha_invalida y se detiene (0.471872ms)
  ✔ hoy="2026-13-01" → un solo fecha_invalida y se detiene (0.167767ms)
  ✔ hoy="" → un solo fecha_invalida y se detiene (0.081164ms)
  ✔ hoy="hoy" → un solo fecha_invalida y se detiene (0.066408ms)
  ✔ hoy="2026-02-30" → un solo fecha_invalida y se detiene (0.154966ms)
  ✔ hoy="05/12/2026" → un solo fecha_invalida y se detiene (0.205042ms)
  ✔ hoy ausente en tiempo de ejecución también se detiene (0.252311ms)
✔ parámetro hoy inválido (1.822392ms)
▶ libro semilla con las 8 clases
  ✔ un hallazgo de cada clase, severidades, índices y orden (0.963212ms)
  ✔ el orden de clases no depende de dónde estén los hallazgos en el libro (0.354486ms)
✔ libro semilla con las 8 clases (1.417238ms)
▶ 1 · duplicada_exacta
  ✔ dos líneas idénticas, incluida cuenta ausente como vacía (0.216095ms)
  ✔ tres copias forman un solo grupo (0.132891ms)
  ✔ la nota cruda distingue mayúsculas: no es exacta (0.097944ms)
  ✔ dos grupos exactos se ordenan por el primer índice (0.147306ms)
✔ 1 · duplicada_exacta (0.689156ms)
▶ 2 · duplicada_cercana
  ✔ notas que solo cambian caso, acento, espacio o puntuación (0.17074ms)
  ✔ un par con la misma nota cruda emite solo duplicada_exacta (0.094203ms)
  ✔ notas distintas de verdad no son cercanas (0.076111ms)
  ✔ grupo mixto: exactas más una cercana listan todos los índices (0.201107ms)
✔ 2 · duplicada_cercana (0.687416ms)
▶ 3 · fecha_invalida
  ✔ imposibles, no-ISO y vacío; 2024-02-29 es válida y 2025-02-29 no (0.22731ms)
  ✔ fecha inválida no emite fecha_futura aunque el texto parezca posterior (0.098988ms)
✔ 3 · fecha_invalida (0.390028ms)
▶ 4 · fecha_futura
  ✔ movimiento con fecha estrictamente posterior a hoy (0.118517ms)
  ✔ hoy mismo no es futuro; programa futuro no dispara (0.083099ms)
  ✔ tipos de movimiento normalizados, incluidos remesa_enviada y préstamo (0.24803ms)
✔ 4 · fecha_futura (0.519538ms)
▶ 5 · monto_roto
  ✔ NaN, Infinity, 0, -10 y no-número en tiempo de ejecución (1.222494ms)
✔ 5 · monto_roto (1.291558ms)
▶ 6 · remesa_sin_direccion
  ✔ remesa desnuda sí; enviada/recibida no (0.211396ms)
✔ 6 · remesa_sin_direccion (0.267497ms)
▶ 7 · cuenta_en_dos_monedas
  ✔ usd y USD no disparan; CRC y USD sí, con monedas ordenadas (0.19909ms)
  ✔ cuenta vacía no agrupa (0.084984ms)
✔ 7 · cuenta_en_dos_monedas (0.355311ms)
▶ 8 · prestamo_sin_nombre
  ✔ préstamo/deuda sin cuenta ni nota fallan; con cuenta o nota quedan limpios (0.182798ms)
✔ 8 · prestamo_sin_nombre (0.225268ms)
▶ pureza, inmutabilidad y redacción
  ✔ no muta las líneas de entrada (0.280318ms)
  ✔ la misma entrada produce la misma salida (0.219909ms)
  ✔ los fuentes no usan Date, Math.random ni escrituras (0.391058ms)
  ✔ detalle de cada clase nombra lo observado, sin acusar (0.287029ms)
✔ pureza, inmutabilidad y redacción (1.277419ms)
ℹ tests 33
ℹ suites 12
ℹ pass 33
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 166.400404
```
