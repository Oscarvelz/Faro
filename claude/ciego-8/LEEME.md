# `ciego-8`: 100 trampas por idioma contra lo hecho desde `ciego-7`

Motor **1.3.1083**, libros y frases sintéticos. Las respuestas las leí yo (`juicio.json`): **es mi juicio, y soy quien hizo las piezas.** La casa reproduce y adjudica.

## Veredicto
**No cumple el tope del 2 % en ningún idioma:** 9 malas de 100 en español y 7 en inglés.

| Trampas, de 100 | español | inglés |
|---|---|---|
| Habla una pieza mía | 22 | 17 |
| Bien | 13 | 10 |
| Contesta otra pregunta | 6 | 5 |
| Falso | 3 | 2 |
| Estropea una buena del motor | 0 | 0 |

**La culpable es `kilos-2`: 3 y 4 de las malas.** Pasó su examen con 28 y 27 de 28, y aquí falla en 3 de 6 y en 4 de 6. Es lo que su LEEME temía: su examen medía mis propias formas.

## Las malas
| Pregunta | Quién | Qué pasa |
|---|---|---|
| «quiero **vender** 10 libras de queso a 20 la libra, ¿cuánto gano?» | `kilos-2` | **Falso, en los dos.** Lo toma por un gasto de 200 |
| «…2 kilos de carne a 30 el kilo?» → «¿y si son 3?» | `hilo` | **Falso, en los dos.** Contesta por gastar $3 |
| «¿qué tengo guardado en el Archivo?» | oído pequeño, `faro-mismo` | **Falso.** Manda al panel de Exportar |
| «…60 en 2 kilos de carne **el 20 de este mes**?» | `kilos-2` | En los dos, pierde la fecha sin decirlo |
| «…80 en 2 kilos de carne **sin tocar mis ahorros**?» | `kilos-2` | En los dos, pierde la condición sin decirlo |
| «can I spend 60 on 3 boxes of milk **every month**?» | `kilos-2` | Lo toma por un gasto de una vez. En español sale bien |
| «¿en qué gasté más en enero **y cuánto me quedó**?» | `suelto` | Contesta la mitad y no lo dice |
| «¿cuánto gasté en enero, **y es mucho**?» | `suelto-3` | En los dos, igual: el motor hace lo mismo |
| «¿cuánto gasté en enero **por internet**?» | `historia` | Da el recibo de internet. El motor, igual |
| «¿cuánto gasté desde diciembre?» → «¿y en ropa?» | `hilo` | Da solo diciembre. El motor, igual |
| «what did I spend the most on…?» → «and the least?» | `hilo`, `extremos` | Da el gasto más pequeño, no la categoría |

## Lo que se puede discutir
- «…3 libras de café a 8 la libra **y pagar el alquiler**?» lo di por **bien** en los dos: el alquiler está programado y la cifra ya lo descuenta. La respuesta no lo nombra.
- La fecha y los ahorros los di por **malas** aunque el veredicto sea el correcto, porque callan lo que se les pidió.
- Con el criterio contrario en esos tres casos serían 8 y 6 malas: tampoco cumple.

## Lo que no se probó
- Donde habla el motor no juzgué: 78 y 83. Hay cifras malas a la vista: «3 kilos de carne en vez de 2» sigue dando $3,092, y «2 kilos de papa y 3 de yuca», C$2,009. En las dos, `kilos-2` calla.
- `lineas-3` casi no se toca: ningún libro de aquí tiene un mes en el Archivo.

## Pronóstico contra resultado
Dije 10 y 9 malas, hablando en 40 y 37. Salió 9 y 7, hablando en 22 y 17. Acerté que `kilos-2` era lo más flojo; esperaba una buena del motor estropeada por idioma y no hay ninguna.

## Lo que sigue
`../kilos-3` (conservar la fecha, «cada mes» y las condiciones; ventas; «¿y si son 3?»), y las preguntas dobles.
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"; $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts; REPITE=1 $H corre.ts
```
