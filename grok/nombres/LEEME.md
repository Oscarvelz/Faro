# Resolvedor de nombres · `grok/nombres`

Módulo autocontenido, puro y sin estado que casa un texto dictado contra una lista de candidatos y devuelve **la forma original exacta** del candidato que casa, o `null`. Si no hay ninguno, o si hay dos o más, la boca simple calla. La boca detallada dice cuál de esos dos silencios ocurrió.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. No hay dependencias nuevas, no hay reloj (`Date`, `Intl`, `Temporal`, `performance`), no hay estado mutable y no hay efectos secundarios.

Nunca se usan distancias de edición, similitud difusa ni coincidencias por subcadena libre. `Chas`, `Chaze` y `Chase` contra `Chase Sapphire` no casan.

## 1. Forma de salida

```ts
resolverNombre(texto: string, candidatos: readonly string[]): string | null

resolverNombreDetallado(
  texto: string,
  candidatos: readonly string[],
): ResultadoNombre

type ResultadoNombre =
  | { estado: 'resuelto'; valor: string; indice: number }
  | { estado: 'ausente'; valor: null }
  | { estado: 'ambiguo'; valor: null; coincidencias: readonly string[] }
```

- `resolverNombre` delega en `resolverNombreDetallado` y devuelve `resultado.valor`.
- Si casa, `valor` es el candidato **tal como aparece** en `candidatos`, con sus mayúsculas, acentos y espacios originales. `indice` es su posición en esa lista.
- Si no casa, `resolverNombre` devuelve `null`. `resolverNombreDetallado` distingue `{ estado: 'ausente' }` de `{ estado: 'ambiguo', coincidencias }`.
- `coincidencias` conserva las formas originales, en el orden de `candidatos`.

## 2. Normalización, paso a paso

La misma tubería se aplica al texto y a cada candidato. El valor devuelto nunca es la forma plegada: siempre es el candidato original.

1. **Recorte y colapso de espacios.** Espacio, tab, salto de línea, retorno, form feed, tab vertical y NBSP (`U+00A0`) se reducen a un solo espacio ASCII. Se recortan los bordes.
2. **Minúsculas y plegado de acentos.** `normalize('NFD')` y eliminación de marcas diacríticas: `á` → `a`, `é` → `e`, `ñ` → `n`, `ü` → `u`, y el resto de diacríticos combinables.
3. **Artículos y posesivos de borde al inicio**, de forma repetida. Lista cerrada completa:

   `el`, `la`, `los`, `las`, `un`, `una`, `unos`, `unas`, `mi`, `mis`, `tu`, `tus`, `su`, `sus`, `nuestro`, `nuestra`, `nuestros`, `nuestras`, `the`, `a`, `an`, `my`, `your`, `our`.

4. **Cerca de vacío y de genérico puro.** Si tras el paso 3 no queda nada, o si lo que queda es exactamente un genérico estructural declarado (suelto o compuesto), el texto **no identifica** a nadie: `ausente`.
5. **Nivel 1.** Igualdad de esa forma normalizada, **con los genéricos intactos**.
6. **Nivel 2**, solo si el nivel 1 halló cero candidatos. Se quitan genéricos estructurales **solo en los bordes**, y solo si queda un núcleo propio no vacío y no genérico. Tras cada recorte se vuelven a quitar artículos de inicio, por si el envoltorio los tapaba (`cuenta de la Chase` → `chase`).

### Genéricos estructurales sueltos (lista cerrada)

`cuenta`, `cuentas`, `tarjeta`, `tarjetas`, `banco`, `bancos`, `billetera`, `billeteras`, `cartera`, `carteras`, `chequera`, `chequeras`, `account`, `accounts`, `card`, `cards`, `bank`, `banks`, `wallet`, `wallets`.

`efectivo` y `cash` **no** están en esta lista. Un libro con cuenta `Efectivo` o `Cash` casa por igualdad normalizada, como cualquier nombre concreto.

### Frases genéricas compuestas (lista cerrada)

`cuenta de`, `cuentas de`, `tarjeta de`, `tarjetas de`, `cuenta bancaria`, `cuenta corriente`, `cuenta de ahorros`, `cuenta de ahorro`, `tarjeta de credito`, `tarjeta de debito`, `bank account`, `bank accounts`, `credit card`, `credit cards`, `debit card`, `debit cards`, `savings account`, `savings accounts`, `checking account`, `checking accounts`.

Tras el plegado, `crédito` y `débito` entran como `credito` y `debito`.

Cualquier palabra fuera de estas listas es núcleo propio: no se recorta. `Sapphire`, `Gold`, `Perez` y `1234` no son genéricos.

## 3. Casamiento en dos niveles cercados

**Nivel 1.** Tras normalizar y comprobar que el texto no quedó vacío ni en genérico puro:

- 1 coincidencia → `resuelto` (candidato original).
- 2 o más → `ambiguo` (`null` en la boca simple). Ejemplo: `Banco Azul` contra `['Banco Azul', 'banco azul']`.

**Nivel 2**, solo si el nivel 1 dio 0 coincidencias. Prefijos como `cuenta Chase`, `tarjeta Visa`, `banco Azul`, o sufijos como `Chase Bank`, `Visa Card`, `Chase Account`, se reducen al núcleo propio.

- Exactamente 1 candidato con el mismo núcleo → `resuelto`. `Chase` contra `['Chase Bank']` → `Chase Bank`. `Chase` contra `['cuenta Chase']` → `cuenta Chase`.
- 2 o más → `ambiguo`. `Chase` contra `['cuenta Chase', 'tarjeta Chase']`, o contra `['Chase Bank', 'Chase Card']`.
- Si la palabra extra del candidato no está en la lista cerrada, no se recorta. `Chase` contra `['Chase Sapphire']` → `ausente`. `Carlos` contra `['Carlos Perez']` → `ausente`.

El nivel 1 gana al nivel 2. `cuenta Chase` contra `['cuenta Chase', 'tarjeta Chase']` casa con `cuenta Chase`: no hay falsa ambigüedad, porque la igualdad con genéricos intactos ya eligió uno solo.

## 4. Juicio: distinguir los dos `null`

`resolverNombre` devuelve `null` tanto si no hay candidato como si hay dos. Esos silencios no se preguntan igual.

- **`ausente`**: no hay a quién señalar. Quien llama puede pedir el nombre otra vez, ofrecer alta o decir que no está en el libro.
- **`ambiguo`**: hay dos o más lecturas defendibles. Quien llama debe desambiguar (`¿cuenta Chase o tarjeta Chase?`), no tratarlo como «no existe».

Por eso la casa expone `resolverNombreDetallado`. La boca simple se queda corta a propósito, para el llamador que solo necesita el nombre o nada.

## 5. Juicio: forma corta cercada, genéricos sueltos y duplicados

**Forma corta cercada.** En el habla, `Chase` nombra a `Chase Bank` o a `cuenta Chase` cuando el único extra es un envoltorio estructural. Esa holgura se permite solo con la lista cerrada y solo en los bordes. En cuanto aparece una palabra propia extra (`Sapphire`, `Gold`, `Perez`) o un sufijo distintivo (`1234`), la forma corta deja de ser segura: `Visa` no elige entre, ni apunta a, `Visa 1234`. `Visa 1234` y `Visa 5678` son candidatos distintos.

**Genéricos sueltos.** `cuenta`, `banco`, `account` o `tarjeta`, solos o precedidos de artículo (`mi cuenta`, `la tarjeta`, `my account`), no identifican una cuenta o persona concreta. No casan contra nombres propios ni contra un candidato que sea el mismo genérico suelto (`Cuenta`, `Banco`). Un sustantivo de tipo, sin núcleo propio, no basta.

**Duplicados exactos.** `['Chase', 'Chase']` es `ambiguo`. Dos entradas en la lista pueden ser dos cuentas o personas homónimas. El resolvedor no adivina si se trata de la misma entidad o de dos distintas.

## 6. Censo de casos cercados y ambiguos

Cada clase, con ejemplos y resultado.

### Ausente (`null` / `estado: 'ausente'`)

1. **Texto vacío o solo espacios.** `""`, `"   "`, tabs, saltos, NBSP.
2. **Solo artículos o posesivos.** `la`, `mi`, `the`, `el`, `my`, `your`.
3. **Artículo + genérico suelto.** `mi cuenta`, `la tarjeta`, `my account`.
4. **Genérico suelto o compuesto puro.** `cuenta`, `banco`, `account`, `tarjeta`, `cuenta de ahorros`, `credit card`. Tampoco casan contra `['Cuenta']` o `['Banco']`.
5. **Lista de candidatos vacía.** `Chase` contra `[]`.
6. **Ningún candidato comparte forma ni núcleo.** `Chase` contra `['Visa']`.
7. **Palabra extra no genérica.** `Chase` contra `['Chase Sapphire']`; `Visa` contra `['Visa Gold']`; `Carlos` contra `['Carlos Perez']`.
8. **Sufijo distintivo numérico.** `Visa` contra `['Visa 1234']`; `Visa` contra `['Visa 1234', 'Visa 5678']`.
9. **Sin distancia de edición ni subcadena.** `Chas` o `Chaze` contra `['Chase']`; `Chase` contra `['Chase Sapphire']`.

### Ambiguo (`null` / `estado: 'ambiguo'`)

10. **Colapso por mayúsculas o acentos.** `Banco Azul` contra `['Banco Azul', 'banco azul']`; `Sofía` contra `['Sofía', 'Sofia']`.
11. **Mismo núcleo, distinto genérico.** `Chase` contra `['cuenta Chase', 'tarjeta Chase']`; `Chase` contra `['Chase Bank', 'Chase Card']`.
12. **Duplicados exactos.** `Chase` contra `['Chase', 'Chase']`.

### Resuelto que no debe confundirse con ambigüedad

13. **Nivel 1 con genérico intacto.** `cuenta Chase` contra `['cuenta Chase', 'tarjeta Chase']` → `cuenta Chase`.
14. **Forma corta con un solo núcleo.** `Chase` contra `['Chase Bank']` → `Chase Bank`; `Chase` contra `['cuenta Chase']` → `cuenta Chase`.
15. **Nombre concreto de caja.** `Efectivo` → `Efectivo`; `Cash` → `Cash`.
16. **Sufijos distintivos entre sí.** `Visa 1234` contra `['Visa 1234', 'Visa 5678']` → `Visa 1234`.

## 7. Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/nombres/index.ts` | Reexporta la boca pública, el tipo y las listas cerradas. |
| `grok/nombres/resolverNombre.ts` | `resolverNombre` y `resolverNombreDetallado`; niveles 1 y 2. |
| `grok/nombres/normalizar.ts` | Espacios, pliegue, artículos, genérico puro y núcleo de borde. |
| `grok/nombres/listas.ts` | Listas cerradas de artículos, posesivos y genéricos. |
| `grok/nombres/tipos.ts` | Unión discriminada `ResultadoNombre`. |
| `grok/nombres/nombres.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/nombres/LEEME.md` | Este documento. |

## 8. Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/nombres/*.test.ts"
```

## 9. Salida completa de las pruebas

```
▶ casamiento exacto y plegado
  ✔ igualdad exacta devuelve la forma original del candidato (1.882903ms)
  ✔ mayúsculas, acentos, eñe y diéresis (0.636429ms)
  ✔ espacios múltiples, tabs, saltos y NBSP (0.238836ms)
  ✔ artículos y posesivos de borde en español e inglés (1.64911ms)
  ✔ resolverNombre delega y devuelve resultado.valor (0.424233ms)
✔ casamiento exacto y plegado (5.685203ms)
▶ ausente
  ✔ ningún candidato casa → null y estado ausente (0.218642ms)
  ✔ lista de candidatos vacía (0.134635ms)
✔ ausente (0.645301ms)
▶ ambiguo
  ✔ dos candidatos que colapsan por mayúsculas o acentos (0.270841ms)
  ✔ dos candidatos que difieren solo en el genérico, texto Chase (0.287093ms)
  ✔ duplicados exactos son ambiguos: no se adivina si son la misma entidad (0.246633ms)
✔ ambiguo (0.993187ms)
▶ nivel 1 no inventa ambigüedad
  ✔ cuenta Chase contra cuenta Chase y tarjeta Chase sí casa con cuenta Chase (0.121879ms)
✔ nivel 1 no inventa ambigüedad (0.17184ms)
▶ forma corta cercada
  ✔ Chase contra Chase Bank y contra cuenta Chase (0.423959ms)
  ✔ palabra extra que no es genérico no se recorta (0.196345ms)
  ✔ números y sufijos distintivos no se confunden (0.166424ms)
  ✔ sin distancia de edición ni subcadena libre (0.267951ms)
✔ forma corta cercada (1.178324ms)
▶ cerca de vacío, artículos y genéricos sueltos
  ✔ texto vacío, solo espacios y solo artículos o posesivos (1.030024ms)
  ✔ artículo más genérico suelto (0.107883ms)
  ✔ genérico suelto nunca casa, ni contra nombres propios ni contra el mismo genérico (0.124162ms)
  ✔ Efectivo y Cash sí casan: no son genéricos estructurales (0.119623ms)
✔ cerca de vacío, artículos y genéricos sueltos (1.483908ms)
▶ listas cerradas declaradas
  ✔ artículos, posesivos y genéricos coinciden con el contrato (0.149805ms)
✔ listas cerradas declaradas (0.191617ms)
▶ pureza y determinismo
  ✔ el módulo no usa reloj, estado mutable de proceso ni escrituras (0.594717ms)
  ✔ la misma entrada produce la misma salida y no muta candidatos (0.159151ms)
✔ pureza y determinismo (0.818472ms)
ℹ tests 22
ℹ suites 8
ℹ pass 22
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 184.532093
```
