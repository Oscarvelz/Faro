# `rojo-2`: «¿me deja en rojo?», cuando se habla de una compra

Motor **1.3.1085**, libros sintéticos, sobre `../a-ese-dia`. «Una chaqueta de 900, ¿me deja en rojo?»: el motor oye «rojo» y dice cómo cierra el mes **sin la chaqueta.** La pieza lee qué se compra y por cuánto, y se lo pregunta a lo que ya sabe contarlo.

## Veredicto
**Pasa.** Es PROPUESTA; la casa reproduce y decide.

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 40 compras | 28 | 0 (37 falsos) | 10 (27) | **34 (5)** |
| Inglés, 40 compras | 28 | 0 (31 falsos) | 3 (28) | **29 (9)** |
| Falsos donde habla la pieza | 0 | | | **0 y 0** |
| De fuera que cambian, de 50 | 1 | | | **0 y 1** |
| Filas guardadas, de 14,104 | 0 a peor | | | 9 cambian, ninguna a peor |
| Turnos guardados, de 6,224 | 0 a peor | | | **0** |

**Quedan 14 falsos, todos donde la pieza calla** y contesta lo de antes. La puerta los permite, pero quien pregunta los recibe igual: 5 de 40 en español y 9 de 40 en inglés.

| Se pregunta | Contesta |
|---|---|
| ando con ganas de una guitarra de 870, ¿quedaría en rojo? | Llegarías a fin de mes con $54. Tu queda de hoy es $1,268; lo programado del mes te deja en $924… |
| 1600 por un colchón, ¿me hunde en rojo? | Llegarías a fin de mes debiendo $2,121… |

## Los 14 falsos
- **11 contestan sin contar la compra,** casi todos en inglés: «I'm in the mood for a 8900 guitar», «they're offering me a table at 45», «if I drop 8900 on some glasses», «for 45 I take home a tv», «si le meto 870 a unos lentes». La cosa está en la lista; lo que falta es la manera de decir que se compra. Uno de ellos, «¿un abrigo de 16500 sería mucho?», recibe cuánto pesa en mi mes, sin el cierre.
- **3 llevan la cuenta bien y empiezan al revés:** a «¿me deja en números rojos?» se contesta «No, con lo anotado no puedes con ese gasto». Ese «No» quiere decir que sí. Son de piezas y curas de antes; el juez los da por falsos, y es justo.

## Lo de fuera que cambia
«If I **had bought** the 1600 table, would I be in the red?»: habla de lo que no pasó, y contesta como si fuera a comprarla. En español calla.

## Lo que salió mal
- **De las 499 preguntas viejas con «rojo», 161 seguían mal con todo lo propuesto puesto,** y yo contaba cada examen por separado: no se veía.
- Después del sello E añadí palabras sacadas, una a una, de las frases gastadas de `../huecos` … `../huecos-7`. **No sirvieron de nada:** quitándolas, ninguna de las 50 que la pieza acierta se pierde (`sin-anadidas.ts`).
- El primer examen daba un solo precio a cada libro; lo vi y lo rehíce antes de sellarlo.

## Lo que hay que saber
- **El cruce no juzga esta pieza.** Arregla allí 211 (161 falsos y 50 mudas) y no estropea ninguna, pero las frases son las mismas de las que salen sus palabras.
- El examen es mío: frases de otra mano traerán más maneras de decir que se compra.
- El juicio exige la cifra del cierre con la compra; con la palabra justa y sin cifra es falso.

## Sigue
Las maneras de comprar que faltan, y que «¿me deja en rojo?» empiece por «Sí» cuando es que sí.


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
