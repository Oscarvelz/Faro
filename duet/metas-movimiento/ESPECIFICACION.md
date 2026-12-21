# Especificación: la meta sin movimiento · duet/metas-movimiento

Esta pieza construye el consejo que el mapa del universo restante de consejos dejó mapeado con su hueco nombrado: la meta sin movimiento. Su entrada nombrada es la fecha del último apartado en la salida del lector de metas, y esa fecha se produce en casa, en la línea de metas de este círculo: la extensión del lector la trae en su salida, y esta pieza la consume en la forma que esta especificación declara. Si la extensión la nombra distinto, la adaptación es del asiento que las junta; el consejo y su cerca no cambian.

## Entrada

```
evaluarMetasSinMovimiento(metas, opciones)
```

- `metas`: la salida del lector de metas extendida, por meta: `{ nombre, objetivo, ahorrado, fechaInicio, fechaLimite, ultimoApartado }`, donde `ultimoApartado` es la fecha del último apartado aplicado a esa meta, o nulo si la meta no tiene ninguno.
- `opciones.hoy`: el día de la pregunta. La pieza no lee el reloj.
- `opciones.diasTramo`: el tramo sin movimiento que dispara, en días. Es una variable declarada de esta pieza: su valor lo fija quien la corre, y el banco lo fija en 30. No es una ley de la casa hasta que la casa la firme; la pieza no esconde el número en su código.

## El consejo y su cerca

**Meta sin movimiento** (`meta_sin_movimiento`). Dispara por cada meta que cumple todo esto:

1. Es juzgable: objetivo finito y positivo y ahorrado finito. La injuzgable no es de esta pieza: su falta es del parque de los cinco, y aquí calla.
2. No está cumplida: ahorrado menor que el objetivo. La cumplida es el consejo del universo.
3. No está vencida: su fecha límite es de hoy en adelante. La vencida sin cumplir es la meta atrasada de los cinco, y este consejo no la repite.
4. Su último movimiento queda a `diasTramo` días o más de hoy. El último movimiento es el último apartado si lo hay, y si no lo hay, el inicio de la meta: una meta que nunca recibió un apartado se mide desde que empezó.

El consejo trae: nombre, objetivo, ahorrado, el último apartado (o nulo), la fecha desde la que se mide (`desde`: el último apartado o el inicio) y los días sin movimiento, contados de la fecha medida a hoy.

## Faltas

- `ultimo_apartado`: la fecha del último apartado viene en una forma que no es fecha real del calendario (con forma y no real, o sin forma). La meta no se juzga por esta pieza y la falta la nombra con su índice dentro de la lista de metas. Una fecha de último apartado posterior a hoy tampoco se juzga: sale por la misma falta, porque un movimiento futuro no mide un tramo pasado.

## Cercas generales

- Al centavo y al día: cada cifra sale redondeada a dos decimales; los días se cuentan por diferencia de fechas del calendario.
- La pieza no muta sus entradas y la misma entrada da la misma salida. Los consejos salen ordenados por nombre de meta.
- La voz va con la pieza: el consejo trae su frase en `voz.ts`, en español e inglés y bajo las mismas leyes que las voces del parque, y cita su fuente exacta: el último apartado con su fecha, o el inicio cuando no hay ninguno.

## El banco

8 casos en `banco.ts`, cada uno con su salida esperada escrita a mano contra esta especificación: el disparo con apartado viejo, el no disparo con apartado reciente, la meta que nunca recibió un apartado medida desde su inicio en sus dos lados del tramo, la cumplida y la vencida que callan, el tramo como variable a otra medida, y la falta del último apartado imposible. `casos-voz.ts` fija la frase de cada consejo distinto que el banco produce, en los dos idiomas.
