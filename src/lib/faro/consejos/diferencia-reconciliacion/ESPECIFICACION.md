# Especificación: la diferencia sin explicar de la reconciliación · duet/diferencia-reconciliacion

Esta pieza construye el consejo que el mapa sellado del universo restante dejó nombrado: «una posición cuyo efecto cambiario sale distinto de cero». Su hueco era la proyección del parque desde la salida de la reconciliación, y esa forma ya está declarada por el asiento del parque en su documento (FORMA-PROYECCION-RECONCILIACION, asentada en el Libro de Integración el 2026-12-21). Esta pieza se construye contra esa forma, palabra por palabra: la vista `ReconciliacionVista`, sus dos faltas y su ley del filtro son la entrada; el consejo, su cerca fina y su voz son de esta mano.

## Entrada

```
evaluarDiferencia(reconciliacion)
```

La vista tal como la forma la declara: `{ moneda, desde, hasta, posiciones, faltas }`, donde cada posición trae `{ cuenta, moneda, efecto, saldoFinal, tasaApertura, tasaCierre, completa, movimientos }` y cada falta `{ cuenta, moneda, dato }` con dato `tasa_cierre` o `tasa_apertura`. La vista puede no venir (el campo de la entrada del parque es opcional): sin vista no hay consejo ni falta, como la forma manda leer la ausencia. La vista vacía se lee igual.

## El consejo y su cerca

**Diferencia sin explicar** (`diferencia_sin_explicar`). Dispara por cada posición de la vista cuyo efecto es finito y distinto de cero. La ley del filtro de la forma ya dejó fuera las de efecto nulo y las de la moneda de reporte; esta cerca guarda lo mismo en esta orilla, para que una posición que llegara con efecto cero o no finito no dispare aunque la vista la trajera.

- El consejo trae: la cuenta, la moneda de la posición, el efecto en la moneda de reporte de la vista, el saldo final en la moneda nativa, la bandera `completa`, los movimientos y el periodo de la vista (`desde` y `hasta`).
- **La posición incompleta dispara, marcada.** La forma deja esta ley al consejo, y esta pieza la escribe así: una posición parcial trae un efecto medido sobre lo que entró, y callarlo escondería una diferencia que existe; dispararla sin marca la presentaría como entera. El consejo la trae con su bandera y su voz lo declara.
- Las cifras salen como viajaron: la proyección no convirtió ni redondeó, y esta pieza tampoco convierte, no redondea y no cambia signos. El signo del efecto es el de la identidad del módulo: positivo, la posición ganó valor por el movimiento cambiario; negativo, lo perdió.
- Sin neteo: cada posición es su consejo, como el texto del mapa dice. El total de la salida no entra en esta pieza.

## Faltas

Cada falta de la vista sale por su falta en esta pieza, con su dato (`tasa_cierre` o `tasa_apertura`), su cuenta (o nulo) y su moneda: es el dato que falta para medir el efecto de esa posición, nombrado en vez de inventado. La posición de esa falta no produce consejo, porque su efecto no existe en la vista.

## Cercas generales

- La pieza no lee el reloj, no muta su entrada y la misma entrada da la misma salida. Los consejos salen ordenados por cuenta y, dentro de la cuenta, por moneda de la posición.
- La voz va con la pieza: el consejo trae su frase en `voz.ts`, en español e inglés. En esta capa la voz **sí nombra las monedas**, porque la vista las trae al lado de cada cifra y la ley de la cita exacta de la forma lo manda: el efecto con la moneda de reporte, el saldo con la nativa. Es la diferencia declarada con las capas anteriores, cuyas salidas no traían moneda y cuyas voces por eso no la nombraban.

## El banco

9 casos en `banco.ts`, cada uno con su salida esperada escrita a mano contra esta especificación y contra la forma declarada: el disparo positivo, el negativo, la posición incompleta disparada y marcada, el efecto cero que la guarda detiene, las dos faltas de tasa, la vista vacía, la vista ausente y el combinado en su orden. `casos-voz.ts` fija la frase de cada consejo distinto que el banco produce, en los dos idiomas.
