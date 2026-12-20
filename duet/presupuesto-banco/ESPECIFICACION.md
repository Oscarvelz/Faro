# Especificación: presupuesto por categoría · duet/presupuesto-banco

Esta es la especificación de una pieza futura de Faro: dado el libro de movimientos, los topes por categoría de un periodo y una moneda de reporte, decir por categoría cuánto se gastó, cuánto queda y en qué estado está el tope, y nombrar todo lo que no se pudo contar. Este documento manda sobre la pieza cuando se construya; el banco de esta carpeta (`banco.ts`) fija el comportamiento al centavo, y cualquier construcción que no dé los números del banco no cumple la especificación.

## Entrada

```
presupuestoPorCategoria(libro, presupuestos, opciones)
```

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `nota`), con dos añadidos declarados: `categoria` (la categoría de gasto de la línea) y `tasas` (las tasas que el libro guarda en ese movimiento, pares directos, como en la reconciliación).
- `presupuestos`: la lista de topes del periodo: `{ categoria, tope, moneda }`.
- `opciones`: `{ moneda, desde, hasta }`: la moneda de reporte y el periodo, los dos extremos dentro.

## Salida

- `porCategoria`, en el orden en que llegaron los presupuestos vigentes: por cada categoría, `tope`, `gastado`, `restante` (tope menos gastado, negativo si se pasó), `porcentaje` (gastado entre tope por cien, a dos decimales; `null` si el tope es cero) y `estado`.
- `sinPresupuesto`: el gasto del periodo en categorías sin presupuesto vigente, por categoría, ordenado por nombre; las líneas sin categoría anotada se agrupan bajo `(sin categoría)`.
- `totales`: `tope` y `gastado` solo sobre las categorías con presupuesto vigente, su `restante`, y `gastadoSinPresupuesto` aparte. El gasto sin tope nunca se mezcla con el gasto contra tope.
- `faltas`: cada dato que faltó, nombrado (ver cercas 3, 7, 8, 9, 11 y 12). El banco fija el `dato` y, cuando es por línea, su índice; el texto de la explicación lo pone el módulo.
- `conteos`: líneas con fecha dentro del periodo, cuántas entraron como gasto (`aplicadas`) y cuántas no aplican (`noAplican`).

## Cercas

1. **Qué cuenta como gasto.** Solo dos tipos: `gasto` y el código de crédito, que la tabla trae en sus dos escrituras, `compra_credito` y `compra_a_credito` (cerca 14). El abono paga una deuda y no es gasto de categoría; el ingreso no resta gasto en esta versión (una devolución anotada como ingreso no baja el gastado: esa resta es una cerca futura y queda declarada fuera). Todo lo demás no aplica y se cuenta en `noAplican`.
2. **El periodo manda.** Solo entran líneas con fecha ISO dentro de `desde` y `hasta`, extremos dentro. Las de fuera no se cuentan en nada, ni como falta.
3. **La moneda se convierte solo con la tasa propia.** Un gasto en la moneda de reporte entra por su monto. En otra moneda, entra convertido con la tasa que el propio movimiento guarda en su campo `tasas` (par directo a la moneda de reporte). Sin esa tasa, el gasto no entra y sale por su falta `tasa`, nombrada por movimiento con su índice y su par. Nunca se invierte una tasa, nunca se encadena, nunca se toma la de otra línea ni la de hoy.
4. **El monto se lee en valor absoluto.** El sentido lo da el tipo, como en los módulos hermanos.
5. **Al centavo.** Cada cifra sale redondeada a dos decimales; el redondeo se aplica a la salida, no entre líneas.
6. **Los estados.** Con el porcentaje ya redondeado: `pasado` si el gastado es mayor que el tope; `en_el_tope` si el porcentaje es 100 y no se pasó; `cerca_del_tope` si el porcentaje es 80 o más sin llegar a 100; `en_rango` en lo demás. Con tope cero el porcentaje es `null`: con gasto, `pasado`; sin gasto, `en_rango`. El umbral de 80 es una decisión de esta especificación, declarada aquí para que la casa la firme o la cambie en un solo lugar. Que el estado se lea del porcentaje redondeado también es decisión declarada: 159,99 de 200 da 79,995, que redondea a 80,00, y su estado es `cerca_del_tope` (caso `cerca-y-redondeo` del banco).
7. **Presupuesto duplicado.** Dos topes para la misma categoría (comparada sin acentos ni mayúsculas) en la moneda de reporte: vale el primero; el segundo no entra y sale por su falta `presupuesto_duplicado`.
8. **Tope inválido.** Un tope que no es un número finito o es negativo no entra, y sale por su falta `tope_invalido`. El tope cero es válido (cerca 6). La categoría de un tope inválido queda sin presupuesto: su gasto va a `sinPresupuesto`.
9. **Presupuesto en otra moneda.** Un tope cuya moneda no es la de reporte no entra, y sale por su falta `moneda_presupuesto`. No se convierte: un tope no es un movimiento y no trae tasa propia.
10. **Pureza.** La pieza no lee el reloj, no muta sus entradas y la misma entrada da la misma salida.
11. **La fecha imposible no entra** (v1.1; la v1 no lo decidía y el Juez · Círculo ❄️ lo señaló). Una línea cuya fecha tiene la forma ISO pero no es una fecha real del calendario (el 32 de diciembre, el 30 de febrero, el 29 de febrero de un año no bisiesto) no entra en nada: no es del periodo, no es gasto, no cuenta en `noAplican`, y sale por su falta `fecha`, nombrada con su índice, sea del tipo que sea la línea. El rango de texto no la salva: `2026-12-32` es menor que `2027-01-31` como texto y aun así no es un día. Una fecha que ni la forma tiene queda fuera en silencio, como en la v1: esa invalidez es clase del auditor de consistencia, no de esta pieza.
12. **El monto no finito no entra** (v1.2; fallo del banco adverso, sellado por el Juez · Círculo ❄️ y firmado por el comandante). Una línea del periodo cuyo monto no es un número finito (no es un número, o es infinito) no entra: no es gasto, no cuenta en `aplicadas` ni en `noAplican`, y sale por su falta `monto`, nombrada con su índice, sea del tipo que sea la línea. Sin esta cerca, un monto así pasaba a las sumas y las volvía no finitas en silencio. La línea sí cuenta en `enPeriodo`: es del periodo, y lo que está roto es su monto.
13. **La identidad de la cuenta es una sola para la casa** (v1.2; el mismo fallo firmado). La identidad de una cuenta es su nombre escrito en su forma normalizada exacta: recortado al principio y al final, con los espacios internos corridos colapsados a uno solo, sin acentos y en minúsculas. Dos escrituras con la misma identidad son la misma cuenta, y el nombre que se muestra es el de la primera escritura que se ve, recortado. Esta pieza no agrupa por cuenta, y la cerca manda igual: ninguna escritura de una cuenta parte su gasto en dos (caso `cuenta-escritura-no-parte`), y la misma forma rige en la liquidez comprometida.
14. **La tabla del tipo es la de la casa, alineada** (v1.2; el mismo fallo firmado). El código de crédito vale en sus dos escrituras, `compra_credito` y `compra_a_credito`, porque la tabla de esta pieza es la misma que la de la liquidez comprometida, donde las dos escrituras ya vivían: lo que en una pieza es gasto de categoría, en la otra queda fuera del saldo, y ninguna escritura del mismo código da un resultado en una pieza y otro en la otra.
15. **La fecha de referencia se ajusta al mes corto** (v1.3). Las fechas del periodo, `desde` y `hasta`, son referencias que la persona escribe pensando en el mes entero: si una nombra un día que su mes no tiene (el 31 de noviembre, el 29 de febrero en un año no bisiesto), se desplaza al último día de ese mes, y el periodo se lee con la fecha desplazada. El ajuste es solo de las referencias: las fechas de las líneas no se ajustan, y la suya imposible sigue saliendo por la cerca 11. Un día fuera de 1 a 31 o un mes fuera de 1 a 12 no se ajusta: la referencia queda como está escrita y la comparación manda. El ajuste no es una falta y no se nombra en la salida: es cómo se lee la referencia, y es la misma forma que el consejo de la tarjeta cerca del corte aplica a su día guardado.

## Frontera

- **Con derivadas:** las derivadas calculan cifras del libro (saldos, ritmos, sumas con signo). Esta pieza no calcula saldos ni ritmos: mide gasto contra topes que la persona fijó. Si una derivada y esta pieza dan cifras distintas sobre la misma línea, cada una responde de su pregunta; no se corrigen entre sí.
- **Con horizonte:** horizonte proyecta cuándo se acaba el dinero de una cuenta a su ritmo. Esta pieza no proyecta nada: mide un periodo, pasado o en curso, contra sus topes. Que una categoría esté `pasado` no dice cuándo se acaba ninguna cuenta, y esta pieza no lo intenta.
- **Con la reconciliación:** la reconciliación separa el neto real del efecto cambiario en un periodo pasado. Esta pieza no valora saldos ni mide efecto cambiario: convierte gastos sueltos a su tasa propia solo para sumarlos contra un tope.
- **Con los sobres de la app:** los sobres ya viven en Faro con su atadura a categoría o a mano. Esta especificación no los redefine: cuando la pieza se construya, su integración con los sobres es trabajo de la casa, no de este banco.

## Lo que el banco fija

19 casos en `banco.ts`, cada uno con su salida esperada escrita a mano: el caso base, el pasado, el umbral de cerca con su redondeo, el gasto sin presupuesto y sin categoría, la conversión con tasa propia y la falta sin ella, el crédito que cuenta y el abono que no, el duplicado, el tope cero, el tope inválido, el periodo con sus extremos, el libro vacío, el ingreso que no resta, el presupuesto en otra moneda y la fecha imposible. La v1.2 añadió tres: el monto no finito que no entra y se nombra, la cuenta escrita de dos maneras cuyo gasto cuenta junto, y el código de crédito escrito como frase, que cuenta como gasto. La v1.3 añadió uno: la fecha de referencia ajustada al mes corto, con el gasto del último día del mes dentro solo por el ajuste. Los 18 anteriores quedaron intactos. `verificar.ts` recomputa cada caso desde esta especificación sin leer el esperado; si una cifra fijada a mano no es la que la especificación manda, la suite del banco cae y el banco no se entrega.
