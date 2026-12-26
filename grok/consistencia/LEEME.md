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
- La salida se ordena por clase en el orden canónico 1..16 de abajo y, dentro de cada clase, por `lineas` (desempate lexicográfico). Si dos hallazgos de la misma clase tienen el mismo `lineas` (p. ej. ambos `[]`), el desempate es el orden de emisión: para las clases 13 y 14, el orden de `dichos`; para la clase 15, el orden de `programasRecurrentes` y, dentro de cada programa, el orden cronológico de fechas debidas; para la clase 16, el orden de entidades según su primera aparición y, dentro de cada entidad, las monedas `B` y `A` en orden alfabético.
- Cada `detalle` nombra solo lo observado y dónde. No acusa a quien anotó ni afirma una causa.
- Sin `dichos`, o con `dichos` `undefined` o `[]`, la salida es exactamente la de la tajada 3.
- Sin `programasRecurrentes`, o con `programasRecurrentes` `undefined` o `[]`, la salida es exactamente la de la tajada 4.

## Entrada opcional `dichos` (tajada 4)

El auditor recibe lecturas ya parseadas. Nunca recibe frases crudas.

```ts
export type DireccionDeudaDicha = 'debo' | 'me_deben';

export type DichoSaldo = {
  clase: 'saldo';
  nombre: string;
  cantidad: number;
  moneda: string;
  fecha: string | null;
};

export type DichoDeuda = {
  clase: 'deuda';
  direccion: DireccionDeudaDicha;
  nombre: string;
  cantidad: number;
  moneda: string;
  fecha: string | null;
};

export type Dicho = DichoSaldo | DichoDeuda;

export type OpcionesAuditoria = {
  hoy: string;
  dichos?: readonly Dicho[];
  programasRecurrentes?: readonly ProgramaRecurrenteEntrada[];
};
```

- `fecha: null` usa `opciones.hoy` como corte.
- Si `hoy` es inválido, se conserva el corte de v1–v3: un único `fecha_invalida` con `lineas: []`. Los `dichos` no se miran.
- El auditor no muta `lineas` ni `dichos`.

## Entrada opcional `programasRecurrentes` (tajada 5)

El auditor recibe lecturas ya hechas por el lector de programas. No vuelve a parsear frases.

```ts
export type RitmoProgramaRecurrente = {
  unidad: 'dia' | 'semana' | 'mes' | 'anio';
  cada: number;
};

export type DiaSemanaPrograma =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export type AnclaProgramaRecurrente =
  | { tipo: 'dia_mes'; dia: number }
  | { tipo: 'dia_semana'; dia: DiaSemanaPrograma }
  | { tipo: 'fecha_inicio'; fecha: string };

export type ProgramaRecurrenteEntrada = {
  sujeto: string;
  cantidad: number;
  moneda: string;
  ritmo: RitmoProgramaRecurrente;
  ancla: AnclaProgramaRecurrente | null;
  /** Fecha civil YYYY-MM-DD desde la que corre el programa cuando el ancla no la trae. */
  desde?: string;
};
```

- `desde` es la fecha civil desde la que corre el programa cuando el ancla no trae una fecha de inicio.
- El auditor no muta `programasRecurrentes`.
- Si `hoy` es inválido, se conserva el único `fecha_invalida`. La clase 15 no se mira.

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

## Las 16 clases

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

Por entidad (tarjeta o persona) y por moneda normalizada, la suma de `abono` supera lo registrado (`deuda`, más `compra a credito` / `compra_credito` / `compra credito`, más `prestamo`). Un hallazgo por cubo que excede, con todos los índices de lo registrado y de los abonos de ese cubo. `detalle` declara **lo abonado**, **lo registrado**, la entidad y la moneda.

Pago exacto o abono menor: sin hallazgo. `100.1 + 100.2` frente a `200.3`, y `20.3` frente a `10.1 + 10.2`, cuentan como iguales: la comparación usa holgura IEEE-754 (`1e-9` relativo a la escala), no un `>` crudo.

**Rationale.** Abonar más de lo registrado es un hecho aritmético sobre las cifras del libro. No se mezclan tarjetas, personas ni monedas.

### 12. `programa_vencido_sin_hecho` · severidad `sospecha`

Un `programa` con fecha ISO válida estrictamente anterior a `hoy` (`fecha < hoy`) y monto finito `> 0`, para el que no hay un hecho de movimiento que lo cumpla. Un hallazgo por programa (`lineas: [i]`). `detalle` declara la fecha, el monto, la moneda y la `cuenta` o la `nota` observadas.

Programas con fecha inválida o monto roto **no** entran: esas filas las cubren las clases 3 y 5. Un programa con `fecha === hoy` o `fecha > hoy` no emite esta clase: todavía puede cumplirse.

**Rationale.** Un programa vencido sin un movimiento que lo respalde es una sospecha, no un hecho: el libro no dice por qué falta el asiento. La clase no acusa ni afirma una causa.

### 13. `saldo_dicho_contra_libro` · severidad `sospecha`

Concilia un `DichoSaldo` contra el saldo computado de esa cuenta al corte `fechaCorte = dicho.fecha ?? opciones.hoy`. `detalle` declara la cuenta, el corte, la cifra dicha con su moneda y la cifra computada con su moneda. No dice cuál de las dos es la correcta.

Entran al cómputo las líneas con fecha ISO válida `<= fechaCorte`, monto finito `> 0` y `cuenta` normalizada igual a `dicho.nombre` (`claveNormalizada`: recorte, minúsculas, sin acentos, espacios colapsados). `programa` no entra: es una promesa, no un movimiento realizado. Fechas inválidas y montos rotos tampoco entran.

`lineas` lista los índices de las líneas de esa cuenta y de la misma moneda normalizada que contribuyen al corte, o `[]` si la cuenta es desconocida.

**Rationale.** Un saldo dicho que no cierra con el libro es una sospecha. Puede faltar un asiento, sobrar otro, o el corte puede no ser el mismo. La clase nombra las dos cifras.

### 14. `deuda_dicha_contra_libro` · severidad `sospecha`

Concilia un `DichoDeuda` contra la deuda computada de ese sujeto, en esa dirección y en esa moneda, al mismo corte. `detalle` declara la dirección (`debo` / `me deben`), el sujeto, el corte y ambas cifras con moneda. No dice cuál de las dos es la correcta.

**Rationale.** Una deuda dicha que no cierra con el libro es una sospecha. Un `prestamo` no reconcilia un `debo`, y una `deuda` no reconcilia un `me_deben`: son vínculos distintos.

### 15. `programa_recurrente_sin_hecho` · severidad `sospecha`

Cobra un programa recurrente contra los hechos del libro. Un hallazgo por cada período vencido sin hecho, en orden cronológico, con `lineas: []` porque el programa no es una fila del libro. `detalle` declara el `sujeto`, la `fechaDebida` (`YYYY-MM-DD`) y el monto esperado con su moneda. Ejemplo: `Programa recurrente «visa»: período con fecha debida 2026-11-15 sin línea registrada por 200 USD (gracia de 10 días vencida).` Nunca dice que la persona dejó de pagar ni atribuye una causa.

Requiere `opciones.hoy` válido. Si `hoy` falta o es inválido, la clase 15 no emite: el auditor se detiene en el único `fecha_invalida`, igual que ocurre con la clase 12.

**Rationale.** Un período vencido de un programa recurrente, sin un movimiento que lo respalde, es una sospecha. El libro no dice por qué falta el asiento.

### 16. `abono_en_otra_moneda_sin_cambio` · severidad `sospecha`

Para una misma entidad `E`, si hay al menos un `abono` en una moneda `B` para la cual `E` **no** tiene líneas de deuda o préstamo en esa misma moneda `B`, y `E` **sí** tiene líneas de deuda o préstamo en una moneda distinta `A` (`A !== B`), y el libro **no** trae ninguna línea de cambio que cubra el par `{A, B}` para `E`, se emite `abono_en_otra_moneda_sin_cambio`. Un hallazgo por terna `(E, A, B)`. `lineas` lista, ordenados de menor a mayor, los índices de las líneas de deuda o préstamo en `A` y de los abonos en `B` de esa entidad. `detalle` nombra la entidad en su forma observada, las dos monedas y los montos totales por moneda por separado. Nunca convierte ni sugiere una tasa. Ejemplo: `Entidad «Carlos»: deuda o préstamo registrado por 3600 NIO y abono por 100 USD sin línea de cambio que cubra el par NIO/USD.`

Si la entidad tiene deuda en `A` y también deuda en `B`, un abono en `B` sí tiene deuda registrada en su propia moneda `B` y no dispara por cruce con `A`.

**Rationale.** Un abono en otra moneda, sin una línea de cambio que cubra el par, deja la aritmética de la deuda sin suelo en la moneda del abono. Es una sospecha: el libro no dice si el cruce fue un desliz de moneda o un pago real en otra divisa.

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

**Juicio.** Una línea sin `cuenta` ni `nota` **no** entra a un cubo anónimo compartido. Solo suman montos finitos `> 0`.

Si hay abonos y no hay nada registrado en ese cubo, lo registrado es `0` y el exceso se informa.

### Toque a la clase 11 tras aprobar la tajada 4

La casa aprobó las clases 13 y 14 tal como quedaron en `grok/consistencia-v4`, y pidió este toque quirúrgico sobre la clase 11.

- **Base anterior.** Lo registrado sumaba solo `deuda` y `compra a credito` / `compra_credito` / `compra credito`. `prestamo` no entraba.
- **Libro que la dejaba corta.** Una devolución de préstamo entre personas: `prestamo` de `300` a Carlos y `abono` de `100` de Carlos. La clase disparaba «lo abonado es 100 y lo registrado es 0», porque el préstamo no formaba parte de la base.
- **Base actual.** Lo registrado suma `deuda` + `compra_credito` + `prestamo` por entidad y por moneda, igual que antes en el agrupamiento. El `detalle` sigue declarando lo abonado y lo registrado, ahora con esa base completa. Las clases 13 y 14 no cambian.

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
- Las clases 13 y 14 se añaden al final, después de la 12. Sin `dichos`, un libro de v3 sigue produciendo exactamente las 12 clases de v3.
- La clase 15 se añade al final, después de la 14. Sin `programasRecurrentes`, un libro de v4 sigue produciendo exactamente las 14 clases de v4.
- La clase 16 se añade al final, después de la 15. Un libro de v5 sin abono cruzado de moneda sigue produciendo exactamente las 15 clases de v5. Un cruce de deuda o préstamo en `A` con abono en `B` puede emitir también `abono_que_pasa` en `B` (registrado 0) y, si la entidad vive en `cuenta`, `cuenta_en_dos_monedas`. Esas clases no se apagan.

## Tabla de signos para el saldo de una cuenta (clase 13)

El saldo computado suma `signo × monto` sobre las líneas de esa cuenta al corte, en la moneda del dicho. Cada `tipo` de `TIPOS_MOVIMIENTO` y `programa`:

| Tipo | Signo | Motivo |
|---|---|---|
| `ingreso` | `+` | entra al pote de la cuenta |
| `gasto` | `−` | sale del pote |
| `venta` | `+` | entra el producto de la venta |
| `prestamo` | `−` | prestar saca el monto del pote nombrado en `cuenta` |
| `deuda` | `+` | tomar deuda asienta el principal en esa `cuenta` |
| `abono` | `−` | abonar reduce lo asentado en esa `cuenta` |
| `ahorro` | `+` | el libro v1 asienta el ahorro en la cuenta de destino (`meta`) |
| `remesa enviada` | `−` | sale |
| `remesa recibida` | `+` | entra |
| `mover` | `−` / `+` / `0` | ver abajo |
| `programa` | excluido | promesa, no movimiento realizado |

Cualquier otro tipo (`remesa` sin dirección, `compra a credito`, etc.) no cambia el saldo (`0`), pero sí hace conocida la cuenta si su `cuenta` coincide.

**`mover`.** El monto de cada pierna es positivo, igual que en las clases 9 y 10. La dirección se lee en `nota` normalizada, con los mismos marcadores de `pares.ts`:

- salida (`−`): `a`, `hacia`, `para`, `to`, `->` seguidos de un nombre (`a banco`);
- entrada (`+`): `de`, `desde`, `from` seguidos de un nombre (`de caja`);
- sin marcador direccional: signo `0`. El auditor no inventa el sentido. La línea sigue listada si pertenece a la cuenta.

## Deuda computada por dirección (clase 14)

Sujeto de una línea: `cuenta` recortada si no está vacía; si no, `nota` recortada. Se compara con `dicho.nombre` mediante `claveNormalizada`, igual que la entidad de `abono_que_pasa`. El prefijo `c:` / `n:` de v2 no se usa aquí: el nombre dicho no dice si vino de `cuenta` o de `nota`.

- `'debo'`: principal = `deuda`, `compra a credito`, `compra credito` (los tipos de deuda de v2; la clase 14 sigue sin mezclar `prestamo` en `'debo'`).
- `'me_deben'`: principal = `prestamo`.
- Un `prestamo` no entra a `'debo'`. Una `deuda` no entra a `'me_deben'`.

Atribución de `abono` en la clase 14 (por dirección; la clase 11 ahora sí suma `prestamo` en su base registrada):

- Si el sujeto tiene principal `'debo'` al corte, los `abono` de ese sujeto y moneda reducen `'debo'`.
- Si el sujeto tiene principal `'me_deben'` y **no** tiene principal `'debo'`, los `abono` reducen `'me_deben'`.
- Si no hay principal de esa dirección, el `abono` no reduce esa dirección.

Cómputo **exacto**, sin piso en cero: `suma(principal) − suma(abono)`. Un sobrepago puede dejar un computado negativo; la clase 11 ya nombra el exceso, y esta clase compara la cifra dicha con esa resta.

Solo entran líneas con fecha ISO válida `<= fechaCorte` y monto finito `> 0`.

## Tolerancia de un centavo

`|dicho.cantidad − computado| <= 0.01` **no** dispara. `|diff| > 0.01` **sí** dispara.

La comparación usa holgura IEEE-754: `Math.abs(a - b) > 0.01 + 1e-9`.

- `100.00` frente a `100.01` y frente a `99.99`: sin hallazgo.
- `100.00` frente a `100.02`, `99.98`, `100.011` o `99.989`: hallazgo.

## Cuenta o sujeto desconocido, moneda distinta, fecha de dicho inválida

**Cuenta desconocida (clase 13).** Si ninguna línea válida de esa cuenta entra al corte, el computado es `0` y **siempre** se emite `saldo_dicho_contra_libro` con `lineas: []`, también si el saldo dicho es `0`. Un saldo dicho de una cuenta que el libro no conoce es exactamente el dato que esta tajada nombra. El `detalle` dice que el libro no tiene movimientos registrados para esa cuenta y computa `0`. Una cuenta que solo tiene `programa` cuenta como desconocida.

**Sujeto o dirección desconocidos (clase 14).** El computado es `0`. Si `dicho.cantidad > 0.01`, se emite `deuda_dicha_contra_libro` con `lineas: []`. Si `dicho.cantidad <= 0.01` y no hay nada registrado en esa dirección, no hay discrepancia.

**Moneda distinta.** Nunca se convierte. Si la cuenta (clase 13) o el sujeto+dirección (clase 14) tienen líneas al corte y **ninguna** está en `dicho.moneda` normalizada, se emite el hallazgo nombrando ambas monedas. `lineas` lista esas líneas. Si hay líneas en la moneda del dicho, el cómputo usa solo esas; las de otra moneda no se suman.

**`dicho.fecha` inválida.** Si `dicho.fecha` no es `null` y no es una fecha ISO real `YYYY-MM-DD`, ese dicho no se concilia. Se emite `fecha_invalida` (`severidad: 'hecho'`, `lineas: []`) nombrando el índice del dicho y la fecha observada. El resto del libro y los demás dichos siguen.

## Enmienda de 3 puntos a las pruebas v1 y v2

La tajada 3 trajo `programa_vencido_sin_hecho` al alcance del auditor. Eso dejó tres aserciones congeladas incompatibles con la clase 12 y con el orden canónico 1..12. La casa aprobó esta enmienda mínima. No cambia la implementación de la clase 12 ni las 12 pruebas v3, y no toca ninguna otra expectativa de v1 o v2.

1. **`consistencia.test.ts` · `libro limpio → []`.** El fixture conservaba un `programa` del `2024-02-29` por `1` `CRC` en la cuenta `meta`, sin hecho cumplidor. Se añadió un `ahorro` del mismo día, monto, moneda y cuenta, dentro de `[2024-02-29, 2024-03-10]`. Así el libro queda limpio para las 12 clases y se conserva la cobertura de la fecha bisiesta `2024-02-29`. Un comentario en ese punto declara que la tajada 3 lo enmendó porque la clase 12 (`programa_vencido_sin_hecho`) trajo al alcance los programas vencidos sin hecho.
2. **`consistencia.v2.test.ts` · `un hallazgo de cada clase 1..11 en orden canónico`.** La aserción comparaba las clases emitidas con `[...ORDEN_CLASES]`. Ahora compara con `[...ORDEN_CLASES.slice(0, 11)]`, las 11 clases que esa prueba ejercita. Un comentario en ese punto declara que la tajada 3 lo enmendó porque `ORDEN_CLASES` creció a 12 clases con la clase 12 (`programa_vencido_sin_hecho`).
3. **`consistencia.v2.test.ts` · `el orden no depende de invertir el libro`.** El mismo cambio: `[...ORDEN_CLASES]` pasa a `[...ORDEN_CLASES.slice(0, 11)]`, con el mismo comentario de la tajada 3.

**Rationale.** El brief de la tajada 3 incorporó `programa_vencido_sin_hecho`. El libro limpio de v1 y las dos igualdades de orden de v2 se escribieron cuando esa clase y el duodécimo puesto del orden canónico aún no existían.

## Enmienda de 3 puntos a las pruebas v3

La tajada 4 trajo las clases 13 y 14 y alargó `ORDEN_CLASES` a 14. Tres aserciones de v3 quedaron incompatibles. `consistencia.test.ts` y `consistencia.v2.test.ts` siguen byte a byte como en v3.

1. **`consistencia.v3.test.ts` · `un hallazgo de cada clase 1..12 en orden canónico`.** `[...ORDEN_CLASES]` pasa a `[...ORDEN_CLASES.slice(0, 12)]`, con comentario de la tajada 4.
2. **La misma prueba.** `ORDEN_CLASES.length === 12` pasa a `ORDEN_CLASES.slice(0, 12).length === 12`, con comentario de la tajada 4. `ORDEN_CLASES[11]` sigue siendo `programa_vencido_sin_hecho`.
3. **`consistencia.v3.test.ts` · `el orden no depende de invertir el libro`.** El mismo `slice(0, 12)` y el mismo comentario.

**Rationale.** Esas igualdades se escribieron cuando el orden canónico terminaba en la clase 12. El libro de v3 no trae `dichos`, así que sigue emitiendo 12 hallazgos.

## Cómputo de fechas debidas (clase 15)

Aritmética civil pura, sin reloj. `ritmo.cada` tiene que ser un entero `>= 1`. Si no lo es, no hay serie y el programa no se cobra.

- `ancla: { tipo: 'fecha_inicio', fecha }`: parte en `fecha` validada civilmente. Avanza según `ritmo`: `dia` suma `cada` días; `semana` suma `cada * 7` días; `mes` suma `cada` meses con la regla del mes corto `min(diaInicial, diasDelMes(y, m))`; `anio` suma `cada` años con la misma regla, también para el 29 de febrero. El `diaInicial` es el día de la fecha de inicio, no el día ya recortado del período anterior: `2026-01-31` mensual sigue en `2026-02-28` y vuelve a `2026-03-31`. Si además viene `desde` civil válido posterior a `fecha`, solo se cobran fechas debidas `>= desde`.
- `ancla: { tipo: 'dia_mes', dia }` (`1..31`, con `unidad: 'mes'` o `'anio'`): requiere `desde` civil válido. La primera fecha debida es la primera `>= desde` con día `min(dia, diasDelMes(y, m))`. Con `unidad: 'mes'` avanza de `cada` en `cada` meses. Con `unidad: 'anio'` el mes de la serie es el mes de `desde`, y avanza de `cada` en `cada` años. Día 31 en febrero cae en 28 o 29 según bisiesto; día 31 en abril cae en 30.
- `ancla: { tipo: 'dia_semana', dia }` (con `unidad: 'semana'`): requiere `desde` civil válido. La primera fecha debida es la primera `>= desde` que cae en ese día de la semana. Avanza de `cada * 7` en `cada * 7` días. El día de la semana se calcula con aritmética de Sakamoto, sin reloj.

## Gracia y ventana de cumplimiento (clase 15)

Gracia de **10 días** desde la fecha debida. Un período está vencido solo cuando `hoy > fechaDebida + 10 días`. Si la primera fecha debida aún no llegó, o si `hoy` está dentro de `[fechaDebida, fechaDebida + 10]`, no emite nada. El borde exacto del día +10 no emite; el día +11 sí.

La ventana de cumplimiento es `[fechaDebida, mínimo(fechaDebida + 10, siguienteDebida))`: cerrada en la fecha debida, abierta en la siguiente fecha debida de la serie, y nunca más allá de la gracia de 10 días. `siguienteDebida` es la fecha debida real del período `k + 1`, aunque esa fecha todavía no esté vencida respecto de `hoy`. Un hecho anterior a la fecha debida no cumple. Un hecho en `siguienteDebida` pertenece a su propio período. Si una serie tuviera fin explícito y no existiera fecha debida siguiente, se conservaría la ventana de gracia entera `[fechaDebida, fechaDebida + 10]`.

Asignación 1 a 1, voraz y determinista, **dentro de cada programa**: los períodos se recorren en orden cronológico y cada uno toma el primer hecho libre elegible, ordenados por `(fecha ASC, índice ASC)`. Un mismo hecho no cumple dos períodos del mismo programa. Cada programa consume hechos por su cuenta: dos programas distintos pueden casar con el mismo hecho si ambos lo eligen.

## Hecho que cumple un programa recurrente

Misma disciplina de movimiento real que la clase 12: tipo normalizado en la lista de movimientos de la tajada 1, nunca `programa`, fecha ISO válida y monto finito `> 0`. Además:

- misma moneda normalizada;
- mismo monto dentro de tolerancia `0.01` (`Math.abs(a - b) <= 0.01 + 1e-9`);
- `sujeto` normalizado (`claveNormalizada`) que casa contra la `cuenta` del movimiento **o** contra su `nota` (la nota normalizada contiene el sujeto). Un sujeto vacío no casa.

## Hallazgos por programa y tope

Un hallazgo por cada período vencido sin hecho, en orden cronológico. Tope: **24 hallazgos por programa**. Contra libros muy viejos se emiten los 24 períodos vencidos más tempranos; el resto de ese programa no se lista. El tope no cambia el casamiento 1 a 1 de los períodos que sí se recorren hasta completar esos 24.

`lineas` es `[]`. El desempate entre hallazgos de la clase 15 es el orden de emisión.

## Censo de casos que no se cobran

Estos casos no emiten `programa_recurrente_sin_hecho`. La razón es siempre que **no hay fecha debida que computar**, o que el período todavía no está vencido:

- `ancla: null`, en cualquier unidad, aunque venga `desde`. **Juicio declarado:** sin ancla computable no se cobra nunca. El de cada quince días usa `ancla: { tipo: 'fecha_inicio', fecha }`. `ancla: null` con `unidad: 'dia'` y `desde` válido tampoco se cobra.
- `dia_mes` o `dia_semana` sin `desde` civil válido.
- `dia_mes` con `unidad` distinta de `mes` o `anio`; `dia_semana` con `unidad` distinta de `semana`.
- `fecha_inicio` con fecha inválida; `desde` presente e inválido junto a `fecha_inicio`.
- `ritmo.cada` que no es un entero `>= 1`; `cantidad` rota (`montoEstaRoto`).
- primera fecha debida todavía futura respecto de `hoy`.
- período dentro de la gracia `[fechaDebida, fechaDebida + 10]`, incluido el día +10.
- `hoy` ausente o inválido: el auditor se detiene antes y la clase 15 no emite.

## Enmienda de 2 puntos a las pruebas v4

La tajada 5 trajo la clase 15 y alargó `ORDEN_CLASES` a 15. Dos aserciones de v4 quedaron incompatibles. `consistencia.test.ts`, `consistencia.v2.test.ts` y `consistencia.v3.test.ts` siguen byte a byte como en v4: ya usan `.slice(...)` o no afirman el largo de `ORDEN_CLASES`.

1. **`consistencia.v4.test.ts` · `un hallazgo de cada clase 1..14 en orden canónico`.** `ORDEN_CLASES.length === 14` pasa a `ORDEN_CLASES.slice(0, 14).length === 14`, con comentario inline de la tajada 5.
2. **La misma prueba.** `[...ORDEN_CLASES]` pasa a `[...ORDEN_CLASES.slice(0, 14)]`, con el mismo comentario. El libro de v4 no trae `programasRecurrentes`, así que sigue emitiendo 14 hallazgos. `ORDEN_CLASES[12]` y `ORDEN_CLASES[13]` no cambian.

**Rationale.** Esas igualdades se escribieron cuando el orden canónico terminaba en la clase 14.

## Toque a la ventana de cumplimiento de la clase 15

La casa aprobó la forma de la clase 15 y pidió este toque quirúrgico sobre la ventana de cumplimiento.

- **Ventana anterior.** Un hecho cumplía el período si su fecha caía en `[debida, debida + 10]`, sin mirar la siguiente fecha debida de la serie.
- **Libro que la dejaba ciega.** Programa semanal (período de 7 días) con gracia de 10 días: la ventana se traslapa con el viernes siguiente (`debida + 7`). Con asignación voraz, el depósito del viernes siguiente caía dentro de la ventana del viernes perdido y lo cumplía en cadena. Una semana suelta perdida quedaba invisible, y dos semanas perdidas seguidas con reanudación en la tercera disparaban solo una vez en lugar de dos.
- **Ventana actual.** `[debida, mínimo(debida + 10, siguienteDebida))`, exclusiva en `siguienteDebida`. Un depósito en la siguiente fecha debida pertenece a su propio período. En ritmos donde el período supera la gracia (mensual, anual, cada 15 días), `debida + 10 < siguienteDebida` siempre, así que su conducta no cambia. La condición de vencimiento (`hoy > debida + 10`) y el resto de las reglas tampoco cambian.

**Rationale.** La gracia de 10 días no puede comerse el período siguiente. Cada fecha debida cobra solo los hechos de su propio tramo.

Ninguna prueba previa de v5 codificaba un cumplimiento corrido que chocara con esta ventana. `consistencia.test.ts`, `consistencia.v2.test.ts`, `consistencia.v3.test.ts` y `consistencia.v4.test.ts` quedan intactos.

## Tajada 6 · abono en otra moneda sin cambio

La clase 16 mira el libro. No recibe entrada nueva.

### Entidad y líneas que entran

Misma convención que las clases 11 y 14: `cuenta` recortada si no está vacía; si no, `nota` recortada; normalizada con `claveNormalizada`. El agrupamiento interno usa el prefijo `c:` / `n:` de la clase 11, para no mezclar una cuenta con una nota homónima. Si la entidad queda vacía, la línea no entra.

Entran líneas con monto finito `> 0` y moneda no vacía normalizada (recorte y mayúsculas). Fecha inválida no saca a la línea de esta clase: las clases 3 y 5 siguen cubriendo esas filas por su cuenta.

**Deuda registrada (juicio declarado, alineado con la clase 11 tras su toque).** Suma `deuda`, `compra a credito`, `compra credito` y `prestamo`. El préstamo cuenta como deuda registrada en cualquiera de las dos direcciones, igual que en la base de la clase 11: da igual si el libro asienta un préstamo dado o uno recibido.

**Abono.** Líneas de tipo `abono`.

### Condición de disparo

Para una misma entidad `E`:

- existe al menos un `abono` en una moneda `B`;
- `E` no tiene líneas de deuda o préstamo en esa misma moneda `B`;
- `E` sí tiene líneas de deuda o préstamo en una moneda distinta `A` (`A !== B`);
- el libro no trae ninguna línea de cambio que cubra el par `{A, B}` para `E`.

Si la entidad tiene deuda en `A` y también deuda en `B`, un abono en `B` sí tiene deuda registrada en su propia moneda `B` y **no** dispara por cruce con `A`.

Si hay varias monedas `A` distintas de `B`, se emite un hallazgo por cada par `(A, B)` que no esté cubierto.

### Forma reconocida de la línea de cambio

Una línea válida del libro con `tipo` normalizado `cambio` y `monto` finito `> 0`. Si `fecha` viene (cadena no vacía), tiene que ser una fecha ISO válida; una fecha inválida no cubre el par. La línea cubre el par `{A, B}` de la entidad `E` solo si cumple las dos condiciones:

1. Corresponde a la entidad `E`: `claveNormalizada(cuenta) === E`, **o** `claveNormalizada(nota)` contiene la entidad `E` como secuencia de palabras completa (la puntuación cuenta como frontera de palabra).
2. Nombra ambas monedas `{A, B}` entre `moneda` y `nota`. En `moneda` se reconocen el código solo (`USD`) y los pares `USD/NIO`, `NIO/USD` y `USD->NIO`. En `nota` (y también en `moneda`) se reconocen códigos ISO de 3 letras como palabras completas — `USD`, `NIO`, `EUR`, `MXN`, `COP`, `CRC`, `GBP`, `CAD`, `ARS`, `CLP`, `PEN`, `GTQ`, `HNL`, `DOP`, `UYU`, `BRL`, `JPY`, `CHF` — y nombres inequívocos: `dolar` / `dolares` / `dollar` / `dollars` → `USD`; `cordoba` / `cordobas` → `NIO`; `euro` / `euros` → `EUR`; `colon` / `colones` → `CRC`; `libra` / `libras` / `pound` / `pounds` / `libra esterlina` → `GBP`; `dolar canadiense` / `canadian dollar` → `CAD`; `peso mexicano` → `MXN`; `peso colombiano` → `COP`; `peso argentino` → `ARS`; `peso chileno` → `CLP`; `sol` / `soles` → `PEN`; `quetzal` / `quetzales` → `GTQ`; `lempira` / `lempiras` → `HNL`; `peso dominicano` → `DOP`; `peso uruguayo` → `UYU`; `real` / `reales` → `BRL`; `yen` / `yenes` → `JPY`; `franco` / `francos` / `franco suizo` → `CHF`. El nombre suelto `peso` no se mapea: es ambiguo entre varias monedas.

Si existe al menos una línea de cambio así para `{A, B}` y la entidad `E`, no hay hallazgo. Un cambio de **otra entidad** o de **otro par de monedas** no apaga el hallazgo.

Ejemplos que cubren: `tipo: 'cambio'`, `moneda: 'USD'`, `nota: 'a 3600 NIO'`; y `moneda: 'USD/NIO'`.

### Índices y detalle

- `lineas`: índices 0-based ordenados de menor a mayor de las líneas de deuda o préstamo en `A` y de abono en `B` de esa entidad. La línea de cambio, si existiera, no entra: cuando hay hallazgo, esa línea no está.
- `detalle`: tono neutral. Declara la entidad en su forma observada, las dos monedas `A` y `B` y los montos totales por moneda por separado. Nunca convierte ni sugiere una tasa.

### Censo de casos que no disparan la clase 16

- Cuenta de dos monedas sin deuda ni abono: p. ej. `ingreso` en `USD` y `gasto` en `NIO`. No hay aritmética de deuda que se quede sin suelo. La clase 7 (`cuenta_en_dos_monedas`) puede seguir emitiendo; la clase 16 no.
- Deuda en `A` y también deuda en `B`, con abono en `B`: el abono tiene deuda registrada en su propia moneda.
- Abono en la misma moneda que la deuda o el préstamo.
- Cruce cubierto por una línea de cambio reconocida para esa entidad y ese par.
- Línea sin `cuenta` ni `nota`: no entra a una entidad anónima.
- Monto roto o moneda vacía: no entran.
- Abono en `B` sin ninguna deuda o préstamo de esa entidad en otra moneda: no hay `A` que cruzar. La clase 11 puede seguir nombrando el exceso contra registrado 0.

## Enmienda de 2 puntos a las pruebas v5

La tajada 6 trajo la clase 16 y alargó `ORDEN_CLASES` a 16. Dos aserciones de v5 quedaron incompatibles. `consistencia.test.ts`, `consistencia.v2.test.ts`, `consistencia.v3.test.ts` y `consistencia.v4.test.ts` siguen byte a byte como en v5: ya usan `.slice(...)` o no afirman el largo de `ORDEN_CLASES`.

1. **`consistencia.v5.test.ts` · `un hallazgo de cada clase 1..15 en orden canónico`.** `ORDEN_CLASES.length === 15` pasa a `ORDEN_CLASES.slice(0, 15).length === 15`, con comentario inline de la tajada 6.
2. **La misma prueba.** `[...ORDEN_CLASES]` pasa a `[...ORDEN_CLASES.slice(0, 15)]`, con el mismo comentario. El libro de v5 no trae un abono cruzado de moneda, así que sigue emitiendo 15 hallazgos. `ORDEN_CLASES[14]` sigue siendo `programa_recurrente_sin_hecho`.

**Rationale.** Esas igualdades se escribieron cuando el orden canónico terminaba en la clase 15.

## Archivos

- `grok/consistencia/index.ts` — reexporta la boca pública
- `grok/consistencia/auditarLibro.ts` — orquesta, valida `hoy` y ordena
- `grok/consistencia/tipos.ts` — tipos, `dichos`, `programasRecurrentes`, orden canónico 1..16 y lista de movimientos
- `grok/consistencia/fecha.ts` — fecha ISO civil sin reloj, más `sumarDiasIso`, mes corto y día de la semana
- `grok/consistencia/normalizar.ts` — tipo, nota, cuenta, moneda, texto observado y holgura numérica
- `grok/consistencia/reglas.ts` — las 8 clases de v1
- `grok/consistencia/pares.ts` — clases 9, 10 y 11 (pares `mover` y `abono_que_pasa`)
- `grok/consistencia/programas.ts` — clase 12 (`programa_vencido_sin_hecho`)
- `grok/consistencia/dichos.ts` — clases 13 y 14 (saldos y deudas dichos)
- `grok/consistencia/recurrentes.ts` — clase 15 (`programa_recurrente_sin_hecho`)
- `grok/consistencia/cruce.ts` — clase 16 (`abono_en_otra_moneda_sin_cambio`)
- `grok/consistencia/consistencia.test.ts` — suite v1 `node:test` (enmienda de 1 punto en el libro limpio; intacta en las tajadas 4, 5 y 6)
- `grok/consistencia/consistencia.v2.test.ts` — suite v2 `node:test` (enmienda de 2 puntos en el orden 1..11; intacta en las tajadas 4, 5 y 6)
- `grok/consistencia/consistencia.v3.test.ts` — suite v3 `node:test` (enmienda de 3 puntos en el orden 1..12; intacta en las tajadas 5 y 6)
- `grok/consistencia/consistencia.v4.test.ts` — suite v4 `node:test`, más el toque de la clase 11 (enmienda de 2 puntos en el orden 1..14; intacta en la tajada 6)
- `grok/consistencia/consistencia.v5.test.ts` — suite v5 `node:test` (enmienda de 2 puntos en el orden 1..15)
- `grok/consistencia/consistencia.v6.test.ts` — suite v6 `node:test`
- `grok/consistencia/LEEME.md` — este archivo

`git diff grok/consistencia-v5 --stat` toca solo archivos dentro de `grok/consistencia/`. El diff de tres puntos contra `main` (`git diff main...HEAD --stat`) también queda dentro de `grok/consistencia/`. El diff de dos puntos contra el `main` vigente puede listar dist ajeno porque `main` avanzó después de cortar las ramas de consistencia; esta tajada no edita esos archivos.

## Pruebas

```bash
npx tsx --test --test-reporter=spec "grok/consistencia/*.test.ts"
```

```
▶ libro vacío y libro limpio
  ✔ libro vacío → [] (2.035676ms)
  ✔ libro limpio → [] (1.761397ms)
✔ libro vacío y libro limpio (4.486682ms)
▶ parámetro hoy inválido
  ✔ hoy="2025-02-29" → un solo fecha_invalida y se detiene (0.41764ms)
  ✔ hoy="2026-13-01" → un solo fecha_invalida y se detiene (0.147875ms)
  ✔ hoy="" → un solo fecha_invalida y se detiene (0.128957ms)
  ✔ hoy="hoy" → un solo fecha_invalida y se detiene (0.069023ms)
  ✔ hoy="2026-02-30" → un solo fecha_invalida y se detiene (0.146922ms)
  ✔ hoy="05/12/2026" → un solo fecha_invalida y se detiene (0.266717ms)
  ✔ hoy ausente en tiempo de ejecución también se detiene (0.25436ms)
✔ parámetro hoy inválido (1.825042ms)
▶ libro semilla con las 8 clases
  ✔ un hallazgo de cada clase, severidades, índices y orden (3.027712ms)
  ✔ el orden de clases no depende de dónde estén los hallazgos en el libro (0.451212ms)
✔ libro semilla con las 8 clases (3.586158ms)
▶ 1 · duplicada_exacta
  ✔ dos líneas idénticas, incluida cuenta ausente como vacía (0.33034ms)
  ✔ tres copias forman un solo grupo (0.153401ms)
  ✔ la nota cruda distingue mayúsculas: no es exacta (0.116315ms)
  ✔ dos grupos exactos se ordenan por el primer índice (0.299992ms)
✔ 1 · duplicada_exacta (1.014379ms)
▶ 2 · duplicada_cercana
  ✔ notas que solo cambian caso, acento, espacio o puntuación (0.476014ms)
  ✔ un par con la misma nota cruda emite solo duplicada_exacta (0.17629ms)
  ✔ notas distintas de verdad no son cercanas (0.110879ms)
  ✔ grupo mixto: exactas más una cercana listan todos los índices (0.204118ms)
✔ 2 · duplicada_cercana (1.071412ms)
▶ 3 · fecha_invalida
  ✔ imposibles, no-ISO y vacío; 2024-02-29 es válida y 2025-02-29 no (0.253896ms)
  ✔ fecha inválida no emite fecha_futura aunque el texto parezca posterior (0.101608ms)
✔ 3 · fecha_invalida (0.421508ms)
▶ 4 · fecha_futura
  ✔ movimiento con fecha estrictamente posterior a hoy (0.12878ms)
  ✔ hoy mismo no es futuro; programa futuro no dispara (0.10891ms)
  ✔ tipos de movimiento normalizados, incluidos remesa_enviada y préstamo (0.459813ms)
✔ 4 · fecha_futura (0.7712ms)
▶ 5 · monto_roto
  ✔ NaN, Infinity, 0, -10 y no-número en tiempo de ejecución (0.253757ms)
✔ 5 · monto_roto (0.789279ms)
▶ 6 · remesa_sin_direccion
  ✔ remesa desnuda sí; enviada/recibida no (0.299978ms)
✔ 6 · remesa_sin_direccion (0.361075ms)
▶ 7 · cuenta_en_dos_monedas
  ✔ usd y USD no disparan; CRC y USD sí, con monedas ordenadas (0.257679ms)
  ✔ cuenta vacía no agrupa (0.10962ms)
✔ 7 · cuenta_en_dos_monedas (0.445326ms)
▶ 8 · prestamo_sin_nombre
  ✔ préstamo/deuda sin cuenta ni nota fallan; con cuenta o nota quedan limpios (0.256922ms)
✔ 8 · prestamo_sin_nombre (0.299348ms)
▶ pureza, inmutabilidad y redacción
  ✔ no muta las líneas de entrada (0.452603ms)
  ✔ la misma entrada produce la misma salida (0.373541ms)
  ✔ los fuentes no usan Date, Math.random ni escrituras (0.874653ms)
  ✔ detalle de cada clase nombra lo observado, sin acusar (0.390921ms)
✔ pureza, inmutabilidad y redacción (2.215324ms)
▶ v2 · libro limpio con pares y abonos exactos
  ✔ par mover completo y abono igual a la deuda → [] (3.552365ms)
✔ v2 · libro limpio con pares y abonos exactos (4.333308ms)
▶ 9 · mover_sin_pareja
  ✔ par completo misma fecha, mismo monto y dos cuentas no emite hallazgo ni duplicada_exacta (0.624741ms)
  ✔ mover sin pierna pareja emite hecho con fecha, cuenta, monto y moneda (0.804983ms)
  ✔ mover sin cuenta no puede formar par de dos cuentas (0.583419ms)
  ✔ fecha inválida o monto roto no entran al emparejamiento (0.688714ms)
  ✔ la nota prioriza la pareja nombrada frente al orden de índices (0.533972ms)
✔ 9 · mover_sin_pareja (3.508061ms)
▶ 10 · piernas_con_monto_distinto
  ✔ par con montos distintos declara ambos montos y ambas cuentas (0.538204ms)
  ✔ exactamente dos movers restantes sin nota conflictiva también se emparejan (0.433943ms)
  ✔ tres movers sueltos el mismo día no se fuerzan a un par (0.416384ms)
✔ 10 · piernas_con_monto_distinto (1.753138ms)
▶ 11 · abono_que_pasa
  ✔ abono mayor que la deuda declara ambas cifras, entidad y moneda (0.423536ms)
  ✔ no mezcla tarjetas ni monedas distintas (0.322762ms)
  ✔ abono exacto, incluido 100.1 + 100.2 frente a 200.3, no emite hallazgo (0.391145ms)
  ✔ agrupa por nota si no hay cuenta; compra a credito cuenta como deuda (0.214092ms)
  ✔ líneas sin cuenta ni nota no forman un cubo anónimo (4.559438ms)
✔ 11 · abono_que_pasa (6.073468ms)
▶ v2 · orden de las 11 clases y redacción
  ✔ un hallazgo de cada clase 1..11 en orden canónico (1.188923ms)
  ✔ el orden no depende de invertir el libro (0.558862ms)
✔ v2 · orden de las 11 clases y redacción (1.847175ms)
▶ v3 · calendario civil de la ventana
  ✔ sumarDiasIso cruza mes, año y bisiesto sin Date (0.907713ms)
✔ v3 · calendario civil de la ventana (1.852441ms)
▶ 12 · programa_vencido_sin_hecho
  ✔ programa cumplido en su fecha exacta no emite hallazgo ni duplicada_exacta (2.972523ms)
  ✔ cumplido el día +10, incluido cruce de mes y de año; el día +11 sí emite (1.30754ms)
  ✔ programa vencido sin hecho por cuenta declara fecha, monto, moneda y cuenta (0.554428ms)
  ✔ programa vencido sin cuenta se cumple si la nota del hecho contiene la nota del programa (0.439699ms)
  ✔ programa en hoy y programa futuro no emiten hallazgo (0.233601ms)
  ✔ un movimiento estrictamente anterior a la fecha del programa no lo cumple (0.467136ms)
  ✔ un solo movimiento que calza con dos programas vencidos cumple solo el más temprano (0.424805ms)
  ✔ fecha inválida o monto roto no entran a la clase 12 (0.318807ms)
  ✔ programa sin cuenta ni nota no puede emparejarse y emite la sospecha (0.335099ms)
✔ 12 · programa_vencido_sin_hecho (7.497781ms)
▶ v3 · orden de las 12 clases y redacción
  ✔ un hallazgo de cada clase 1..12 en orden canónico (1.619957ms)
  ✔ el orden no depende de invertir el libro (0.74789ms)
✔ v3 · orden de las 12 clases y redacción (2.477809ms)
▶ v4 · compatibilidad con la tajada 3
  ✔ sin dichos, con dichos undefined y con dichos [] la salida es idéntica (11.171349ms)
  ✔ hoy inválido se detiene igual aunque vengan dichos (0.779724ms)
✔ v4 · compatibilidad con la tajada 3 (12.694576ms)
▶ 13 · saldo_dicho_contra_libro
  ✔ saldo dicho igual al computado, con signos, sin programa y sin líneas posteriores (5.834304ms)
  ✔ prestamo, deuda y abono entran al saldo con signo −, + y − (0.561922ms)
  ✔ saldo dicho distinto emite sospecha neutra con cuenta, fecha y ambas cifras (0.771944ms)
  ✔ fecha null usa opciones.hoy como corte (6.153154ms)
  ✔ cuenta desconocida emite hallazgo aunque el saldo dicho sea 0 (0.56244ms)
  ✔ solo un programa en esa cuenta cuenta como cuenta desconocida (0.331965ms)
  ✔ desajuste de moneda nombra ambas monedas y no convierte (0.370339ms)
  ✔ tolerancia de un centavo: ±0.01 no dispara; ±0.02 y ±0.011 sí (0.588894ms)
  ✔ fecha de dicho inválida emite fecha_invalida y no concilia ese dicho (0.407768ms)
✔ 13 · saldo_dicho_contra_libro (16.191772ms)
▶ 14 · deuda_dicha_contra_libro
  ✔ debo igual a deuda menos abono no emite; distinto sí, con dirección (0.972042ms)
  ✔ me_deben igual a prestamo menos abono no emite; distinto sí (0.764201ms)
  ✔ un prestamo no satisface un debo, y una deuda no satisface un me_deben (0.420253ms)
  ✔ sujeto desconocido con cantidad > 0.01 emite computado 0; <= 0.01 no emite (0.211001ms)
  ✔ desajuste de moneda nombra ambas monedas y no convierte (0.263461ms)
  ✔ tolerancia de un centavo en ambos sentidos (0.388707ms)
  ✔ compra a credito cuenta como debo; el sujeto puede vivir en la nota (1.246623ms)
  ✔ fecha null usa hoy; línea posterior al corte no entra (0.220254ms)
✔ 14 · deuda_dicha_contra_libro (4.778683ms)
▶ v4 · toque a la clase 11 · abono_que_pasa con prestamo
  ✔ devolución parcial de un préstamo no dispara abono_que_pasa (0.249004ms)
  ✔ devolución que iguala el préstamo no dispara abono_que_pasa (0.164994ms)
  ✔ abono que supera deuda más prestamo dispara con la base combinada (0.298083ms)
✔ v4 · toque a la clase 11 · abono_que_pasa con prestamo (0.815993ms)
▶ v4 · orden de las 14 clases, inmutabilidad y pureza
  ✔ un hallazgo de cada clase 1..14 en orden canónico (1.348981ms)
  ✔ dos hallazgos con lineas [] se desempatan por el orden de dichos (0.225534ms)
  ✔ no muta lineas ni dichos; la misma entrada produce la misma salida (0.917884ms)
  ✔ los fuentes no usan Date, Intl, Temporal, performance, Math.random ni escrituras (1.13942ms)
✔ v4 · orden de las 14 clases, inmutabilidad y pureza (3.788786ms)
▶ v5 · compatibilidad con la tajada 4
  ✔ sin programasRecurrentes, undefined y [] la salida es idéntica a v4 (10.339037ms)
  ✔ sin hoy válido la clase 15 no emite (0.196046ms)
✔ v5 · compatibilidad con la tajada 4 (11.364247ms)
▶ 15 · programa_recurrente_sin_hecho
  ✔ mensual cumplido no emite; mensual vencido declara sujeto, fecha debida y monto (1.520426ms)
  ✔ regla de mes corto: día 31 cae en 28/29 de febrero y en 30 de abril (0.67669ms)
  ✔ semanal cumplido por día de semana no emite; semanal vencido sí (0.578747ms)
  ✔ quincenal desde fecha de inicio: cumplido sin hallazgo y vencido con hallazgo (0.400119ms)
  ✔ gracia de 10 días: el día +10 no emite; el día +11 sí (0.292725ms)
  ✔ primera fecha debida aún no llegada no emite hallazgo (0.302653ms)
  ✔ programa sin ancla va al censo y no emite hallazgo (0.230053ms)
  ✔ el hecho cumple por la nota aunque la cuenta no case (0.367102ms)
  ✔ viernes suelto perdido dispara aunque los viernes siguientes sí depositen (0.239921ms)
  ✔ depósito 5 días tarde dentro de su propio período semanal cumple sin hallazgo (0.146109ms)
  ✔ dos viernes perdidos seguidos disparan dos hallazgos aunque el tercero reanude (0.146408ms)
  ✔ dos períodos vencidos sin hecho emiten dos hallazgos; un hecho no cumple dos períodos (0.464279ms)
✔ 15 · programa_recurrente_sin_hecho (8.900821ms)
▶ v5 · orden de las 15 clases, tono y pureza
  ✔ un hallazgo de cada clase 1..15 en orden canónico (0.959448ms)
  ✔ no muta lineas ni programasRecurrentes; la misma entrada produce la misma salida (0.385022ms)
  ✔ los fuentes no usan Date, Intl, Temporal, performance, Math.random ni escrituras (1.310106ms)
✔ v5 · orden de las 15 clases, tono y pureza (2.802636ms)
▶ v6 · compatibilidad con la tajada 5
  ✔ el libro de v5 sin cruce de monedas no emite la clase 16 (5.942072ms)
✔ v6 · compatibilidad con la tajada 5 (6.746937ms)
▶ 16 · abono_en_otra_moneda_sin_cambio
  ✔ deuda en NIO abonada en USD sin cambio dispara y nombra entidad, monedas y montos (1.401914ms)
  ✔ línea de cambio de esa entidad y ese par apaga el hallazgo (1.130802ms)
  ✔ cambio de otra entidad o de otro par no apaga el hallazgo (0.645311ms)
  ✔ cuenta de dos monedas sin deuda ni abono no dispara la clase 16 (0.323846ms)
  ✔ préstamo en NIO con abono en USD dispara; con cambio no dispara (0.638723ms)
  ✔ deuda en NIO y deuda en USD con abono en USD no dispara (0.397074ms)
  ✔ nombres de moneda en la nota del cambio también cubren el par (0.454766ms)
✔ 16 · abono_en_otra_moneda_sin_cambio (5.538484ms)
▶ v6 · orden de las 16 clases, tono y pureza
  ✔ las 16 clases salen en orden canónico y la 16 va al final (2.118428ms)
  ✔ no muta lineas; la misma entrada produce la misma salida (1.505753ms)
  ✔ los fuentes no usan Date, Intl, Temporal, performance, Math.random ni escrituras (1.02844ms)
✔ v6 · orden de las 16 clases, tono y pureza (4.895752ms)
ℹ tests 115
ℹ suites 31
ℹ pass 115
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 491.534349
```
