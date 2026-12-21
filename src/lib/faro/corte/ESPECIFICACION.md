# Especificación: el lector del día de corte y de deudas de tarjeta · duet/corte

Esta es la especificación de la segunda fuente que el banco de consejos (`duet/consejos-banco`, cerrado) declaró que falta: el consejo de la tarjeta cerca del corte necesita dos cosas que ninguna pieza cerrada lee, el día de corte guardado de cada tarjeta y el saldo de su deuda. La liquidez comprometida no las da, por su ley firmada: la deuda y la compra a crédito no entran en su saldo. Este lector las lee del libro. Este documento manda sobre la pieza; el banco de esta carpeta (`banco.ts`) fija el comportamiento al centavo, y el módulo de esta misma carpeta (`corte.ts`) lo cumple.

## Entrada

```
leerCorte(libro, { hoy })
```

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `hacia`, `nota`, `tasas`), con un añadido declarado: `corte`, el día de corte del mes, solo en la línea que declara la tarjeta.
- `hoy`: el día de la pregunta. El saldo se lee a hoy; la pieza no lee el reloj.

## Qué es una tarjeta en el libro

- **La declaración.** Una línea de tipo `tarjeta` declara una tarjeta: su `cuenta` trae el nombre, su campo `corte` trae el día de corte guardado (un entero de 1 a 31) y su `moneda` es la moneda de la tarjeta. El monto de la declaración no significa nada y no se lee.
- **La deuda.** Suman al saldo las líneas de `compra_credito` (y su escritura `compra_a_credito`) y restan los `abono`, nombrando la tarjeta en su `cuenta`. Una línea de `deuda` suma solo si nombra una tarjeta declarada: la deuda suelta que nombra una cuenta no es deuda de tarjeta hasta que la tarjeta está declarada.
- **El orden del libro no manda.** La declaración vale para todo el libro: las declaraciones se leen primero y los movimientos después.

## Salida

- `tarjetas`: las tarjetas declaradas con su corte válido, en el orden de su declaración, cada una con `nombre` (el de su declaración, recortado), `saldo` (lo que se debe a hoy, en su moneda; puede salir negativo si se abonó de más, y sale tal cual), `corte` y `moneda`. Es la forma que el banco de consejos espera.
- `faltas`: cada dato que faltó, nombrado con su dato y su línea, o con su dato y su cuenta cuando la falta es de una tarjeta entera (ver cercas). El banco fija el `dato`, la línea y la cuenta; el texto lo pone el módulo.
- `conteos`: líneas del libro, tarjetas que entraron y líneas que entraron en el saldo de una tarjeta de la salida.

## Cercas

1. **Sin corte guardado no hay tarjeta.** Una declaración sin nombre sale por su falta `cuenta`. Con un corte que no es un entero de 1 a 31 (o sin el campo), la tarjeta no entra y sale por su falta `corte`, con su línea. Una tarjeta con compras o abonos y sin ninguna declaración no entra y sale por su falta `corte`, una sola vez, con su cuenta: sin el corte guardado, el consejo no puede medir su cercanía, y la deuda no se pierde en silencio.
2. **La misma tarjeta, una sola vez.** Dos declaraciones con la misma identidad (cerca 5) son la misma tarjeta: vale la primera y la segunda sale por su falta `tarjeta_duplicada`. Una declaración inválida marca la identidad: los movimientos de esa tarjeta no producen una segunda falta.
3. **La deuda se lee a hoy, con su fecha entera.** Un movimiento con una fecha que tiene la forma y no es real no entra y sale por su falta `fecha`. Con fecha después de hoy, todavía no se debe: no entra y no es falta. Con una fecha que ni la forma tiene, no entra en silencio: es clase del auditor.
4. **El monto no finito no entra y se nombra.** Un movimiento cuyo monto no es un número finito sale por su falta `monto`, con su línea, y no suma ni resta nada: sin esta cerca, un monto así volvía el saldo no finito en silencio, el mismo envenenamiento que los bancos v1.2 cerraron.
5. **La identidad es la forma normalizada de la casa.** La identidad de una tarjeta es el nombre de su cuenta recortado, con los espacios internos corridos colapsados a uno solo, sin acentos y en minúsculas: la forma exacta de la cerca 13 de los bancos v1.2. El nombre que se muestra es el de la declaración.
6. **La conversión es con la tasa propia.** Un movimiento en la moneda de la tarjeta entra por su monto. En otra moneda, entra convertido con la tasa que el propio movimiento guarda en su campo `tasas` (par directo a la moneda de la tarjeta). Sin esa tasa, no entra y sale por su falta `tasa`. Nunca se invierte una tasa, nunca se encadena, nunca se toma la de otra línea. La moneda de una tarjeta sin declaración es la de su primer movimiento, y solo sirve para medir antes de nombrar su falta.
7. **Pureza.** La pieza no lee el reloj, no muta sus entradas y la misma entrada da la misma salida. No juzga si el corte está cerca: eso es del consejo, que recibe estas tarjetas y las mide contra su día; este lector solo las lee.

## Frontera

- **Con el banco de consejos:** el consejo de la tarjeta cerca del corte consume esta salida tal como sale, incluido su ajuste del día de corte al mes corto, que es cuenta del consejo y no de este lector: aquí el corte sale como se guardó, de 1 a 31.
- **Con la liquidez comprometida:** la deuda de tarjeta queda fuera del saldo de la liquidez por su ley firmada, y este lector no la devuelve a ninguna cuenta: lee la deuda como deuda de la tarjeta, que es otra pregunta sobre las mismas líneas.
- **Con el lector de metas:** ninguna. Cada lector lee su declaración y no se corrigen entre sí.

## Lo que el banco fija

14 casos en `banco.ts`, cada uno con su salida esperada escrita a mano: la tarjeta con su saldo, la deuda sin declaración nombrada por su cuenta, el corte inválido y el ausente, la declaración duplicada (que llegó con la v1.1, con la dirección del Juez · Círculo ❄️ al verificar la v1: la cerca 2 fijada y no solo declarada), el abono mayor que la compra con su saldo negativo, la deuda declarada que suma, la deuda suelta que no es de tarjeta, la identidad con la escritura sucia, el monto no finito, la compra futura, la fecha imposible, la compra en otra moneda con su tasa y sin ella, y las dos tarjetas que no se mezclan. `verificar.ts` recomputa cada caso desde esta especificación sin leer el esperado; si una cifra fijada a mano no es la que la especificación manda, la suite del banco cae y el banco no se entrega.
