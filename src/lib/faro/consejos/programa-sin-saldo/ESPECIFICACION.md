# Especificación: el programa que viene sin saldo · duet/programa-sin-saldo

Esta pieza construye el último consejo del mapa sellado del universo restante: el programa que viene sin saldo que lo cubra, «un compromiso futuro mayor que el libre de hoy». Su hueco era que es una proyección y esa capa no proyecta; el cálculo que faltaba ya existe y certificó en la silla del Corredor, y su forma está declarada por el Constructor en su documento (FORMA-CALCULO-PROGRAMA-SIN-SALDO, 2026-12-21). Esta pieza no calcula nada: consume la vista que ese cálculo entrega, en la forma que esta especificación declara desde la suya, y sostiene sus abstenciones.

## Entrada

```
evaluarProgramasSinSaldo(vista)
```

La vista, declarada desde la forma del cálculo:

- `libre`: el libre de hoy con su moneda, `{ monto, moneda }`, o nulo cuando el cálculo no lo compuso. Cuando es nulo, la lista de faltas de la vista trae su falta `libre`.
- `programas`: por cada programa del mes de proyección: su nombre tal como el libro lo nombra, su clase, su monto, su fecha y su veredicto (`sin_saldo` o `cubierto`). Los montos viajan en la moneda del libre: el cálculo convierte el programa en otra moneda con la tasa que el libro declara, y cuando no la hay, ese programa no trae veredicto y viaja su falta. Esta pieza lee los montos contra esa moneda y la nombra al lado de cada cifra.
- `faltas`: la falta `libre` cuando el libre no se compuso, y por cada programa sin veredicto su falta `tasa` con su nombre.

La vista puede no venir: sin vista no hay consejo ni falta.

## El consejo y su cerca

**Programa sin saldo** (`programa_sin_saldo`). Dispara por cada programa de la vista con veredicto `sin_saldo`, cuando el libre viene compuesto. El veredicto es del cálculo: esta pieza no lo remide, no suma programas contra el libre, no neta entre compromisos y no proyecta entradas, que es la frontera de la forma. El consejo trae: el nombre del programa, su clase, su monto, la moneda del libre, su fecha y el libre contra el que se midió, porque el veredicto viaja con el libre que lo sostiene.

Los consejos salen ordenados por fecha y, a igual fecha, por nombre.

## Las abstenciones, sostenidas en esta orilla

- **Sin libre no hay consejo.** Si el libre no viene compuesto, la pieza no sirve ningún consejo, aunque la vista trajera veredictos contra su forma, y nombra la falta `libre`. Sin veredictos no hay consejo inventado: la falta se nombra.
- **El programa sin veredicto por su tasa no recibe consejo.** Su falta `tasa` sale por su falta en esta pieza, con su nombre; si contra la forma trajera veredicto y falta a la vez, la falta manda y el consejo no se sirve.
- **El mes no declarado se lee como ausencia.** Una lista vacía sin faltas no produce consejo ni falta ni frase alguna sobre programas: la ausencia no se dice como «no hay programas», porque eso afirmaría lo que el libro no declaró.

## Cercas generales

- Las cifras salen como viajaron, con su moneda al lado: esta pieza no convierte, no redondea y no cambia signos. El libre negativo se dice tal cual, y con él todo programa declarado viene sin saldo, como la regla de cobertura manda.
- La pieza no lee el reloj, no muta su entrada y la misma entrada da la misma salida.
- La voz va con la pieza: el consejo trae su frase en `voz.ts`, en español e inglés, con cada cifra y su moneda nombrada, porque la vista las trae. La clase viaja en la frase tal como el libro la nombra: es un nombre del libro, no una palabra de la voz, y en inglés viaja igual, como viajan los nombres.

## El banco

8 casos en `banco.ts`, cada uno con su salida esperada escrita a mano contra esta especificación y contra la forma del cálculo: el disparo, el cubierto que no dispara, el libre negativo que deja todo programa sin saldo, la falta del libre con su guarda, la falta de tasa, el mes no declarado leído como ausencia, el combinado en su orden por fecha y la vista ausente. `casos-voz.ts` fija la frase de cada consejo distinto que el banco produce, en los dos idiomas.
