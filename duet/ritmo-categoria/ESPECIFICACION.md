# Especificación: el ritmo de gasto por categoría · duet/ritmo-categoria

Esta pieza construye entera la segunda pieza que el mapa del universo restante de consejos dejó esperando entrada: el ritmo de gasto de una categoría contra su presupuesto, al ritmo recto que la casa ya usa para las metas. Su entrada es la firma de Oscar de la ley de umbral, que ninguna silla puede producir. Por eso la pieza se construye hasta la firma: el umbral es una variable declarada de su entrada y viaja en el texto del consejo, de modo que la firma la cierra sin construcción nueva: el día que el umbral quede firmado, quien corre la pieza le da ese número y todo lo demás ya está medido.

## Entrada

```
evaluarRitmoCategoria(entrada)
```

- `hoy`: el día de la pregunta. La pieza no lee el reloj.
- `periodoInicio` y `periodoFin`: el periodo del presupuesto, las mismas fechas contra las que la salida del presupuesto se corrió.
- `umbral`: el margen declarado, como fracción del tope (0,1 es el diez por ciento del tope). **Es entrada obligatoria y no trae valor por defecto**: esta pieza no inventa el número que la firma tiene que dar.
- `categorias`: la salida `porCategoria` del presupuesto, en la proyección del parque: `{ categoria, tope, gastado, porcentaje, estado }`.

## El consejo y su cerca

**Categoría sobre su ritmo** (`categoria_sobre_ritmo`). Para cada categoría juzgable (tope finito y positivo, gastado finito) que no esté en estado `pasado`:

- El ritmo recto pide a hoy: `esperado = tope × días transcurridos / días del periodo`, con los días contados como en el banco de los consejos (del inicio a hoy, y del inicio al fin).
- El margen declarado es `umbral × tope`.
- Dispara cuando el gasto pasa al ritmo por más que el margen: `gastado − esperado > umbral × tope`. Pasar justo al margen no dispara: el margen es lo permitido, no lo prohibido.

La categoría en estado `pasado` no es este consejo: es la categoría disparada de los cinco, y repetirla con otra frase sería ruido. El consejo trae: categoría, tope, gastado, el esperado del ritmo, el exceso sobre el ritmo y **el umbral aplicado, tal como se dio**, para que la frase lo declare y la medida lo audite.

## Faltas y silencios declarados

- `umbral`: la entrada no trae un umbral válido (no es un número finito mayor o igual que cero). La pieza no dispara nada y lo nombra: es la firma que falta, dicha en la salida en vez de callada.
- `periodo`: el periodo no es válido (sus fechas no son reales o el fin no es posterior al inicio). La pieza no dispara nada y lo nombra.
- Hoy antes del inicio o después del fin no dispara y no es falta: el periodo no empezó o ya cerró, y el ritmo no juzga fuera de su periodo.

## Cercas generales

- Al centavo y al día, sin proyectar: cada cifra sale redondeada a dos decimales; el umbral sale como se dio.
- La pieza no muta sus entradas y la misma entrada da la misma salida. Los consejos salen ordenados por categoría.
- La voz va con la pieza: el consejo trae su frase en `voz.ts`, en español e inglés y bajo las mismas leyes que las voces del parque, y la frase declara el umbral aplicado con su número.

## El banco

9 casos en `banco.ts`, cada uno con su salida esperada escrita a mano contra esta especificación: el disparo, el gasto dentro del margen, el gasto bajo el ritmo, la pasada que calla, el borde exacto del margen, el umbral en cero, la falta del umbral ausente, la falta del periodo inválido y hoy fuera del periodo. El banco fija el umbral en 0,1 como valor de banco: es el número con el que la pieza se mide, no la ley de la casa; la ley es el número que Oscar firme, y la pieza lo recibe igual. `casos-voz.ts` fija la frase de cada consejo distinto que el banco produce, en los dos idiomas.
