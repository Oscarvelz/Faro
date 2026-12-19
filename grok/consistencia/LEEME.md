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
- La salida se ordena por clase en el orden canónico 1..12 de abajo y, dentro de cada clase, por `lineas[0]` ascendente (desempate lexicográfico sobre el resto de `lineas`).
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

## Las 12 clases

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

### 9. `mover_sin_pareja` · severidad `hecho`

Una línea `mover` emparejable que no encuentra pierna en otra cuenta. Un hallazgo por línea (`lineas: [i]`). `detalle` nombra la fecha, la cuenta (o su ausencia), el monto y la moneda observados.

Entra al emparejamiento solo un `mover` con fecha ISO válida y monto finito `> 0`. Una fecha inválida o un monto roto **no** entra: esas filas las cubren las clases 3 y 5, sin ruido de pares.

**Juicio sobre `mover` sin cuenta.** Cada `mover` identifica su propia cuenta con `cuenta` recortada. Si `cuenta` queda vacía o ausente, la línea no puede formar un par de dos cuentas y emite `mover_sin_pareja` con `lineas: [i]`.

**Rationale.** Un traslado declara dos piernas. Una sola pierna observable, o una pierna sin cuenta, es un hecho: falta la contraparte en el libro.

### 10. `piernas_con_monto_distinto` · severidad `sospecha`

Dos piernas `mover` emparejadas en la misma fecha y la misma moneda normalizada, en cuentas distintas, cuyos montos no coinciden. Un hallazgo por par (`lineas: [i, j]`). `detalle` declara **ambos** montos y **ambas** cuentas.

**Rationale.** Las dos filas se leen como el mismo traslado, pero las cifras no cierran. Puede ser un desliz de monto o dos movimientos distintos mal alineados; por eso es sospecha, no hecho.

### 11. `abono_que_pasa` · severidad `hecho`

Por entidad (tarjeta o persona) y por moneda normalizada, la suma de `abono` supera la deuda registrada (`deuda`, más `compra a credito` / `compra_credito` / `compra credito`). Un hallazgo por cubo que excede, con todos los índices de deuda y abono de ese cubo. `detalle` declara **lo abonado**, **lo registrado**, la entidad y la moneda.

Pago exacto o abono menor: sin hallazgo. `100.1 + 100.2` frente a `200.3`, y `20.3` frente a `10.1 + 10.2`, cuentan como iguales: la comparación usa holgura IEEE-754 (`1e-9` relativo a la escala), no un `>` crudo.

**Rationale.** Abonar más de lo registrado es un hecho aritmético sobre las cifras del libro. No se mezclan tarjetas, personas ni monedas.

### 12. `programa_vencido_sin_hecho` · severidad `sospecha`

Un `programa` con fecha ISO válida estrictamente anterior a `hoy` (`fecha < hoy`) y monto finito `> 0`, para el que no hay un hecho de movimiento que lo cumpla. Un hallazgo por programa (`lineas: [i]`). `detalle` declara la fecha, el monto, la moneda y la `cuenta` o la `nota` observadas.

Programas con fecha inválida o monto roto **no** entran: esas filas las cubren las clases 3 y 5. Un programa con `fecha === hoy` o `fecha > hoy` no emite esta clase: todavía puede cumplirse.

**Rationale.** Un programa vencido sin un movimiento que lo respalde es una sospecha, no un hecho: el libro no dice por qué falta el asiento. La clase no acusa ni afirma una causa.

## Conciliación de pares `mover`

Identificación de las dos cuentas:

- La cuenta propia es `cuenta` recortada y no vacía.
- La contraparte, si aparece, se lee en `nota` tras una frase direccional: `a`, `hacia`, `para`, `->`, `de`, `desde`, `to`, `from`.
- Para decidir si dos cuentas son distintas, y si una nota nombra la cuenta de la otra pierna, se ignoran mayúsculas, acentos y espacios internos. Así `Caja` y `caja` son la misma cuenta y no forman par.

Emparejamiento 1 a 1, determinista, solo dentro de la misma `fecha` ISO y la misma moneda normalizada, y solo entre cuentas distintas:

1. **Pasada 1 (montos iguales, sin hallazgo).** Primero se cierran pares cuya `nota` nombra la cuenta de la otra pierna; después, el resto de pares compatibles en orden ascendente de índices. Un par cerrado no emite hallazgo. No dispara `duplicada_exacta` porque las cuentas difieren.
2. **Pasada 2 (`piernas_con_monto_distinto`).** Entre piernas aún libres, se emparejan las que se nombran en `nota`. Si no hay nombre conflictivo y quedan exactamente dos `mover` libres en esa fecha y moneda, con cuentas distintas y montos distintos, también se emparejan.
3. **Pasada 3 (`mover_sin_pareja`).** Toda pierna `mover` emparejable que sigue sin pareja, y todo `mover` emparejable sin cuenta, emite el hecho.

Tres o más `mover` sueltos el mismo día y moneda, sin notas que los aten, no se fuerzan a un par: cada uno queda `mover_sin_pareja`.

## Agrupación de `abono_que_pasa`

Clave de entidad:

- `cuenta` recortada, normalizada sin mayúsculas ni acentos, si `cuenta` no está vacía;
- si no, `nota` recortada y normalizada igual, cuando `nota` no está vacía.

**Juicio.** Una línea sin `cuenta` ni `nota` **no** entra a un cubo anónimo compartido. Solo suman montos finitos `> 0`. `prestamo` no cuenta como deuda registrada de esta clase.

Si hay abonos y no hay deuda registrada en ese cubo, lo registrado es `0` y el exceso se informa.

## Hecho que cumple un `programa`

Candidatos: tipo normalizado `programa`, fecha ISO válida, `fecha < hoy`, monto finito `> 0`.

Un hecho (`hecho`) es una línea cuyo tipo normalizado está en la lista de movimientos de la tajada 1 (`ingreso`, `gasto`, `venta`, `prestamo`, `deuda`, `abono`, `ahorro`, `remesa enviada`, `remesa recibida`, `mover`), con fecha ISO válida dentro de la ventana cerrada **`[programa.fecha, programa.fecha + 10 días]`**, la misma moneda normalizada (recorte y mayúsculas) y el mismo monto finito positivo. La igualdad de montos usa la holgura IEEE-754 de v2 (`1e-9` relativo a la escala). Un movimiento estrictamente anterior a `programa.fecha` no cumple. Un movimiento 11 o más días después tampoco.

La ventana se calcula con `sumarDiasIso`: aritmética entera de calendario civil, sin `Date`.

Identidad:

- Si el `programa` tiene `cuenta` normalizada no vacía, el hecho debe tener la misma `cuenta` normalizada (recorte, minúsculas, sin acentos, espacios colapsados).
- Si el `programa` no tiene `cuenta` y sí tiene `nota` normalizada no vacía, la `nota` normalizada del hecho debe **contener** la del programa (`hechoNotaNorm.includes(programaNotaNorm)`).
- Si el `programa` no tiene `cuenta` ni `nota`, no puede emparejarse y emite `programa_vencido_sin_hecho`.

Consumo 1 a 1: cada movimiento cumple **como máximo un** programa vencido. El emparejamiento es voraz y determinista: los programas candidatos se ordenan por `(fecha ASC, índice ASC)` y cada uno toma el primer movimiento libre elegible, ordenados por `(fecha ASC, índice ASC)`. Si un mismo movimiento calza con dos programas vencidos, cumple solo el más temprano; el segundo emite `programa_vencido_sin_hecho`.

## Interacción entre clases (v1 y v2)

- Un par `mover` completo, misma fecha, mismo monto y dos cuentas, no emite hallazgo y no es `duplicada_exacta`.
- Dos `mover` idénticos en la **misma** cuenta sí pueden ser `duplicada_exacta`; además cada uno puede ser `mover_sin_pareja`, porque no hay segunda cuenta.
- `fecha_invalida` / `monto_roto` siguen emitiéndose en `mover`, `abono` y `deuda`. El emparejamiento omite esas filas `mover`.
- `fecha_futura` sigue aplicando a un `mover` o un `abono` con fecha válida posterior a `hoy`, con independencia del par o del cubo.
- `cuenta_en_dos_monedas` sigue agrupando por `cuenta` recortada en cualquier tipo, incluidos `mover` y `abono`.
- `prestamo_sin_nombre` sigue mirando `prestamo` y `deuda` sin nombre; no sustituye a `abono_que_pasa`.
- Las clases 9, 10 y 11 se añaden al final del orden canónico. El libro semilla de v1 no contiene `mover` ni `abono`, así que sigue produciendo exactamente las 8 clases de v1.
- Un `programa` y su movimiento cumplidor pueden compartir fecha, monto, moneda, cuenta o nota. Tienen `tipo` distinto, así que no disparan `duplicada_exacta` ni `duplicada_cercana`.
- La clase 12 se añade al final del orden canónico, después de la 11.

## Compatibilidad con las pruebas v1 y v2

`consistencia.test.ts` y `consistencia.v2.test.ts` no se editaron.

La inspección pedida al inicio encontró dos choques con fixtures congelados:

- El libro limpio de v1 incluye `programa` del `2024-02-29` por `1` `CRC` en la cuenta `meta`, sin movimiento cumplidor. Con `hoy = 2026-12-19` esa fila es un programa vencido sin hecho. La prueba `libro limpio → []` afirma `[]`, así que ahora observa la clase 12.
- Las dos pruebas de orden de v2 comparan la salida de un libro de 11 hallazgos con `[...ORDEN_CLASES]`. Al pasar el orden canónico a 1..12, esa igualdad deja de sostenerse aunque el libro v2 no emita la clase 12.

Esas tres aserciones no se pueden satisfacer a la vez que la regla exacta de la clase 12 y el orden 1..12, sin editar los archivos congelados. El resto de las 49 pruebas v1 y v2 sigue verde. Las pruebas nuevas viven en `consistencia.v3.test.ts`.

## Archivos

- `grok/consistencia/index.ts` — reexporta la boca pública
- `grok/consistencia/auditarLibro.ts` — orquesta, valida `hoy` y ordena
- `grok/consistencia/tipos.ts` — tipos, orden canónico 1..12 y lista de movimientos
- `grok/consistencia/fecha.ts` — fecha ISO civil sin `Date`, más `sumarDiasIso`
- `grok/consistencia/normalizar.ts` — tipo, nota, cuenta, moneda, texto observado y holgura numérica
- `grok/consistencia/reglas.ts` — las 8 clases de v1
- `grok/consistencia/pares.ts` — clases 9, 10 y 11 (pares `mover` y `abono_que_pasa`)
- `grok/consistencia/programas.ts` — clase 12 (`programa_vencido_sin_hecho`)
- `grok/consistencia/consistencia.test.ts` — suite v1 `node:test` (intacta)
- `grok/consistencia/consistencia.v2.test.ts` — suite v2 `node:test` (intacta)
- `grok/consistencia/consistencia.v3.test.ts` — suite v3 `node:test`
- `grok/consistencia/LEEME.md` — este archivo

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/consistencia/*.test.ts"
```

```
▶ libro vacío y libro limpio
  ✔ libro vacío → [] (1.838615ms)
  ✖ libro limpio → [] (2.902297ms)
✖ libro vacío y libro limpio (5.515788ms)
▶ parámetro hoy inválido
  ✔ hoy="2025-02-29" → un solo fecha_invalida y se detiene (0.463769ms)
  ✔ hoy="2026-13-01" → un solo fecha_invalida y se detiene (0.151054ms)
  ✔ hoy="" → un solo fecha_invalida y se detiene (0.078615ms)
  ✔ hoy="hoy" → un solo fecha_invalida y se detiene (0.07062ms)
  ✔ hoy="2026-02-30" → un solo fecha_invalida y se detiene (0.135454ms)
  ✔ hoy="05/12/2026" → un solo fecha_invalida y se detiene (0.20088ms)
  ✔ hoy ausente en tiempo de ejecución también se detiene (0.242815ms)
✔ parámetro hoy inválido (1.814067ms)
▶ libro semilla con las 8 clases
  ✔ un hallazgo de cada clase, severidades, índices y orden (1.219439ms)
  ✔ el orden de clases no depende de dónde estén los hallazgos en el libro (0.356108ms)
✔ libro semilla con las 8 clases (1.694287ms)
▶ 1 · duplicada_exacta
  ✔ dos líneas idénticas, incluida cuenta ausente como vacía (0.343802ms)
  ✔ tres copias forman un solo grupo (0.144781ms)
  ✔ la nota cruda distingue mayúsculas: no es exacta (0.185416ms)
  ✔ dos grupos exactos se ordenan por el primer índice (0.198017ms)
✔ 1 · duplicada_exacta (0.982503ms)
▶ 2 · duplicada_cercana
  ✔ notas que solo cambian caso, acento, espacio o puntuación (0.316709ms)
  ✔ un par con la misma nota cruda emite solo duplicada_exacta (1.319721ms)
  ✔ notas distintas de verdad no son cercanas (0.181337ms)
  ✔ grupo mixto: exactas más una cercana listan todos los índices (0.284629ms)
✔ 2 · duplicada_cercana (2.250759ms)
▶ 3 · fecha_invalida
  ✔ imposibles, no-ISO y vacío; 2024-02-29 es válida y 2025-02-29 no (0.274084ms)
  ✔ fecha inválida no emite fecha_futura aunque el texto parezca posterior (0.09359ms)
✔ 3 · fecha_invalida (0.454774ms)
▶ 4 · fecha_futura
  ✔ movimiento con fecha estrictamente posterior a hoy (0.131633ms)
  ✔ hoy mismo no es futuro; programa futuro no dispara (0.15762ms)
  ✔ tipos de movimiento normalizados, incluidos remesa_enviada y préstamo (0.495515ms)
✔ 4 · fecha_futura (0.870628ms)
▶ 5 · monto_roto
  ✔ NaN, Infinity, 0, -10 y no-número en tiempo de ejecución (0.237932ms)
✔ 5 · monto_roto (0.295365ms)
▶ 6 · remesa_sin_direccion
  ✔ remesa desnuda sí; enviada/recibida no (0.173505ms)
✔ 6 · remesa_sin_direccion (0.220009ms)
▶ 7 · cuenta_en_dos_monedas
  ✔ usd y USD no disparan; CRC y USD sí, con monedas ordenadas (0.22708ms)
  ✔ cuenta vacía no agrupa (0.100785ms)
✔ 7 · cuenta_en_dos_monedas (0.40825ms)
▶ 8 · prestamo_sin_nombre
  ✔ préstamo/deuda sin cuenta ni nota fallan; con cuenta o nota quedan limpios (0.229844ms)
✔ 8 · prestamo_sin_nombre (0.271075ms)
▶ pureza, inmutabilidad y redacción
  ✔ no muta las líneas de entrada (0.338261ms)
  ✔ la misma entrada produce la misma salida (0.333958ms)
  ✔ los fuentes no usan Date, Math.random ni escrituras (0.5056ms)
  ✔ detalle de cada clase nombra lo observado, sin acusar (0.328385ms)
✔ pureza, inmutabilidad y redacción (1.612992ms)
▶ v2 · libro limpio con pares y abonos exactos
  ✔ par mover completo y abono igual a la deuda → [] (3.340732ms)
✔ v2 · libro limpio con pares y abonos exactos (4.259927ms)
▶ 9 · mover_sin_pareja
  ✔ par completo misma fecha, mismo monto y dos cuentas no emite hallazgo ni duplicada_exacta (0.601151ms)
  ✔ mover sin pierna pareja emite hecho con fecha, cuenta, monto y moneda (0.706925ms)
  ✔ mover sin cuenta no puede formar par de dos cuentas (0.521732ms)
  ✔ fecha inválida o monto roto no entran al emparejamiento (0.554045ms)
  ✔ la nota prioriza la pareja nombrada frente al orden de índices (0.462755ms)
✔ 9 · mover_sin_pareja (3.103952ms)
▶ 10 · piernas_con_monto_distinto
  ✔ par con montos distintos declara ambos montos y ambas cuentas (0.560624ms)
  ✔ exactamente dos movers restantes sin nota conflictiva también se emparejan (0.341576ms)
  ✔ tres movers sueltos el mismo día no se fuerzan a un par (0.310023ms)
✔ 10 · piernas_con_monto_distinto (1.57419ms)
▶ 11 · abono_que_pasa
  ✔ abono mayor que la deuda declara ambas cifras, entidad y moneda (0.352617ms)
  ✔ no mezcla tarjetas ni monedas distintas (0.25169ms)
  ✔ abono exacto, incluido 100.1 + 100.2 frente a 200.3, no emite hallazgo (0.268958ms)
  ✔ agrupa por nota si no hay cuenta; compra a credito cuenta como deuda (0.182798ms)
  ✔ líneas sin cuenta ni nota no forman un cubo anónimo (0.138033ms)
✔ 11 · abono_que_pasa (1.321004ms)
▶ v2 · orden de las 11 clases y redacción
  ✖ un hallazgo de cada clase 1..11 en orden canónico (2.096947ms)
  ✖ el orden no depende de invertir el libro (0.86855ms)
✖ v2 · orden de las 11 clases y redacción (3.148119ms)
▶ v3 · calendario civil de la ventana
  ✔ sumarDiasIso cruza mes, año y bisiesto sin Date (0.839036ms)
✔ v3 · calendario civil de la ventana (1.574965ms)
▶ 12 · programa_vencido_sin_hecho
  ✔ programa cumplido en su fecha exacta no emite hallazgo ni duplicada_exacta (2.636438ms)
  ✔ cumplido el día +10, incluido cruce de mes y de año; el día +11 sí emite (1.205697ms)
  ✔ programa vencido sin hecho por cuenta declara fecha, monto, moneda y cuenta (0.531972ms)
  ✔ programa vencido sin cuenta se cumple si la nota del hecho contiene la nota del programa (2.752095ms)
  ✔ programa en hoy y programa futuro no emiten hallazgo (0.50993ms)
  ✔ un movimiento estrictamente anterior a la fecha del programa no lo cumple (0.504997ms)
  ✔ un solo movimiento que calza con dos programas vencidos cumple solo el más temprano (0.481179ms)
  ✔ fecha inválida o monto roto no entran a la clase 12 (0.35478ms)
  ✔ programa sin cuenta ni nota no puede emparejarse y emite la sospecha (0.361058ms)
✔ 12 · programa_vencido_sin_hecho (9.868228ms)
▶ v3 · orden de las 12 clases y redacción
  ✔ un hallazgo de cada clase 1..12 en orden canónico (1.567564ms)
  ✔ el orden no depende de invertir el libro (0.695718ms)
✔ v3 · orden de las 12 clases y redacción (2.36915ms)
ℹ tests 61
ℹ suites 20
ℹ pass 58
ℹ fail 3
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 231.630834

✖ failing tests:

test at grok/consistencia/consistencia.test.ts:104:3
✖ libro limpio → [] (2.902297ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  
  + [
  +   {
  +     clase: 'programa_vencido_sin_hecho',
  +     detalle: 'La línea 4 es un programa del «2024-02-29» por 1 «CRC» en la cuenta «meta», sin hecho de movimiento observado en la ventana de 10 días.',
  +     lineas: [
  +       4
  +     ],
  +     severidad: 'sospecha'
  +   }
  + ]
  - []
  
      at TestContext.<anonymous> (/agent/repos/Faro/grok/consistencia/consistencia.test.ts:112:12)
      at Test.runInAsyncScope (node:async_hooks:214:14)
      at Test.run (node:internal/test_runner/test:1047:25)
      at Suite.processPendingSubtests (node:internal/test_runner/test:744:18)
      at Test.postRun (node:internal/test_runner/test:1173:19)
      at Test.run (node:internal/test_runner/test:1101:12)
      at async Promise.all (index 0)
      at async Suite.run (node:internal/test_runner/test:1442:7)
      at async startSubtestAfterBootstrap (node:internal/test_runner/harness:296:3) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ { clase: 'programa_vencido_sin_hecho', severidad: 'sospecha', lineas: [Array], detalle: 'La línea 4 es un programa del «2024-02-29» por 1 «CRC» en la cuenta «meta», sin hecho de movimiento observado en la ventana de 10 días.' } ],
    expected: [],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }

test at grok/consistencia/consistencia.v2.test.ts:288:3
✖ un hallazgo de cada clase 1..11 en orden canónico (2.096947ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  ... Skipped lines
  
    [
      'duplicada_exacta',
      'duplicada_cercana',
      'fecha_invalida',
      'fecha_futura',
  ...
      'abono_que_pasa',
  -   'programa_vencido_sin_hecho'
    ]
  
      at TestContext.<anonymous> (/agent/repos/Faro/grok/consistencia/consistencia.v2.test.ts:291:12)
      at Test.runInAsyncScope (node:async_hooks:214:14)
      at Test.run (node:internal/test_runner/test:1047:25)
      at Test.start (node:internal/test_runner/test:944:17)
      at node:internal/test_runner/test:1440:71
      at node:internal/per_context/primordials:466:82
      at new Promise (<anonymous>)
      at new SafePromise (node:internal/per_context/primordials:435:3)
      at node:internal/per_context/primordials:466:9
      at Array.map (<anonymous>) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ 'duplicada_exacta', 'duplicada_cercana', 'fecha_invalida', 'fecha_futura', 'monto_roto', 'remesa_sin_direccion', 'cuenta_en_dos_monedas', 'prestamo_sin_nombre', 'mover_sin_pareja', 'piernas_con_monto_distinto', 'abono_que_pasa' ],
    expected: [ 'duplicada_exacta', 'duplicada_cercana', 'fecha_invalida', 'fecha_futura', 'monto_roto', 'remesa_sin_direccion', 'cuenta_en_dos_monedas', 'prestamo_sin_nombre', 'mover_sin_pareja', 'piernas_con_monto_distinto', 'abono_que_pasa', 'programa_vencido_sin_hecho' ],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }

test at grok/consistencia/consistencia.v2.test.ts:315:3
✖ el orden no depende de invertir el libro (0.86855ms)
  AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:
  + actual - expected
  ... Skipped lines
  
    [
      'duplicada_exacta',
      'duplicada_cercana',
      'fecha_invalida',
      'fecha_futura',
  ...
      'abono_que_pasa',
  -   'programa_vencido_sin_hecho'
    ]
  
      at TestContext.<anonymous> (/agent/repos/Faro/grok/consistencia/consistencia.v2.test.ts:319:12)
      at Test.runInAsyncScope (node:async_hooks:214:14)
      at Test.run (node:internal/test_runner/test:1047:25)
      at Suite.processPendingSubtests (node:internal/test_runner/test:744:18)
      at Test.postRun (node:internal/test_runner/test:1173:19)
      at Test.run (node:internal/test_runner/test:1101:12)
      at async Promise.all (index 0)
      at async Suite.run (node:internal/test_runner/test:1442:7)
      at async Test.processPendingSubtests (node:internal/test_runner/test:744:7) {
    generatedMessage: true,
    code: 'ERR_ASSERTION',
    actual: [ 'duplicada_exacta', 'duplicada_cercana', 'fecha_invalida', 'fecha_futura', 'monto_roto', 'remesa_sin_direccion', 'cuenta_en_dos_monedas', 'prestamo_sin_nombre', 'mover_sin_pareja', 'piernas_con_monto_distinto', 'abono_que_pasa' ],
    expected: [ 'duplicada_exacta', 'duplicada_cercana', 'fecha_invalida', 'fecha_futura', 'monto_roto', 'remesa_sin_direccion', 'cuenta_en_dos_monedas', 'prestamo_sin_nombre', 'mover_sin_pareja', 'piernas_con_monto_distinto', 'abono_que_pasa', 'programa_vencido_sin_hecho' ],
    operator: 'deepStrictEqual',
    diff: 'simple'
  }
```
