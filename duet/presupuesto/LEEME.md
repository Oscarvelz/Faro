# Módulo de presupuesto por categoría · duet/presupuesto

**Qué hace.** `presupuestoPorCategoria(libro, presupuestos, opciones)`: dado el libro de movimientos, los topes por categoría de un periodo y una moneda de reporte, dice por categoría cuánto se gastó, cuánto queda y en qué estado está el tope, y nombra todo lo que no se pudo contar. Es la pieza con la que el Asesor responde cómo va cada presupuesto y cuál está cerca del tope.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola nueva declarada por el comandante el 2026-12-20 por orden expresa de Oscar. Cumple la especificación del banco `duet/presupuesto-banco` cerrado en su v1.1 (ramas `duet/presupuesto-banco-v1` y `duet/presupuesto-banco-v1.1`, verificadas por el Juez · Círculo ❄️ y cerradas por el comandante). Su destino es el Asesor, por el asiento de integración del Constructor cuando su turno llegue.

## Entrada y salida

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `nota`) y dos añadidos declarados: `categoria` y `tasas` (las tasas que el libro guarda en el movimiento, pares directos).
- `presupuestos`: los topes del periodo, `{ categoria, tope, moneda }`.
- `opciones`: `{ moneda, desde, hasta }`, la moneda de reporte y el periodo con los dos extremos dentro.
- Salida: `porCategoria` (tope, gastado, restante, porcentaje y estado por categoría vigente, en el orden en que llegaron), `sinPresupuesto` (el gasto en categorías sin tope, siempre aparte), `totales`, `faltas` (cada dato que faltó, nombrado con su texto) y `conteos`. Las formas exactas viven en `tipos.ts`.

## Las reglas, tal como quedaron firmadas al cerrar el banco

- Cuentan como gasto `gasto` y `compra_credito`; el abono no cuenta y **el ingreso no resta gasto en esta versión** (decisión firmada; la resta de devoluciones es una cerca futura declarada).
- Los estados se leen del porcentaje ya redondeado: `pasado` si el gastado supera el tope, `en_el_tope` en 100, **`cerca_del_tope` desde 80** (umbral firmado), `en_rango` en lo demás. Con tope cero el porcentaje es `null`.
- Un gasto en otra moneda entra solo con la tasa propia que el movimiento guarda; sin ella sale por su falta `tasa`, por movimiento. Nunca se invierte ni se encadena una tasa.
- Presupuesto duplicado: vale el primero y el segundo se nombra. Tope inválido y presupuesto en otra moneda: no entran y se nombran.
- La fecha imposible no entra (cerca 11 del banco v1.1): una fecha con la forma ISO que no es una fecha real del calendario sale por su falta `fecha` con su índice; la fecha que ni la forma tiene queda fuera en silencio, clase del auditor.
- El gasto sin presupuesto se reporta aparte y nunca se mezcla con los totales contra tope; las líneas sin categoría van a `(sin categoría)`.

## Contenido

- `presupuesto.ts`: el módulo.
- `tipos.ts`: las formas de la entrada y la salida.
- `casos-banco.ts`: la batería del banco cerrado, los 15 casos copiados palabra por palabra de `duet/presupuesto-banco` v1.1, con sus salidas fijadas a mano.
- `presupuesto.test.ts`: la suite: la batería entera exacta (cifras, conteos y faltas por dato y línea; los textos de las faltas son del módulo y la suite exige que ninguno salga vacío), la pureza y los invariantes de estado.
- `index.ts`: la entrada pública.

## Pruebas

`presupuesto.test.ts`, 5 de 5 al momento de entregar con `node --test`, con los 15 casos del banco exactos dentro. Tipos en estricto sin errores.

## Huecos declarados

- El módulo no fija cómo llega el campo `categoria` al libro real (la atadura de los sobres a categoría o a mano, ya viva en la app): eso es el asiento de integración del Constructor, no de este módulo.
- La resta de devoluciones queda fuera por decisión firmada al cerrar el banco; si la casa la quiere, es una versión nueva de la especificación, del banco y de este módulo.
- Presupuestos que cambian a mitad de periodo no están especificados por el banco y este módulo no los inventa: una corrida es un periodo y una lista de topes.
