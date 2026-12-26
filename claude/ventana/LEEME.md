# `ventana`: diez preguntas más sobre un tramo de días

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto17`, `Charla17`).

| De 40 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 3 | 34 | 2 | 27 |
| Todo lo mío junto (`../tramos-3/junto.ts`) | 4 | 33 | 3 | 27 |
| **Con `ventana`** | **39** | 1 | **37** | 3 |

- Donde habla, 72 de 72. **Un pleno es sospechoso.** Palabras selladas antes que las frases y ninguna frase pasada por la pieza, pero la mano es la misma: en `../tramos-2` un pleno así se quedó en un tercio con frases más sueltas. Lo mido en `../ventana-2`.
- De las 18 que no deben cambiar, 0 cambios por idioma. Los falsos que quedan no son de esta pieza.

## Qué contesta
| Pregunta | El motor | Ahora |
|---|---|---|
| «¿cuál fue mi compra más grande de los últimos 25 días?» | el **último** gasto | «…el gasto más grande fue «Envío»: $143, el 7 de febrero de 2027» |
| «¿en qué se me fue más del 2 al 28 de noviembre?» | otra cosa | «…en lo que más gastaste fue Casa: $306 de $853. Después, Gastos hormiga: $198» |
| «¿cuánto gasté por día del 2 al 28 de noviembre?» | otra cosa | «…$31.59 al día en promedio: $853 entre 27 días…» |
| «how much did I have left over in the last 25 days?» | otra cosa | «…C$27,552 came in and you spent C$3,698: the difference is C$23,854 in your favor» |
| «¿qué compré el 20 de enero?» | el recuento de todo enero | «El 20 de enero de 2027 anotaste 1 gasto, $32: «Internet» $32» |

Los ejemplos son de los libros de prueba, no del examen.

## Lo guardado
De 14,104 filas cambian 17, ninguna a peor. De 6,224 turnos, 0.

## Lo que salió mal, y es serio
**La primera versión tomaba remesas recibidas por enviadas** en cuatro filas viejas: «how much have I made from remittances…» contestaba lo mandado. Es la ley 23. Lo vi antes de sellar; ahora calla si la frase habla de cobrar, llegar, entrar o ganar, y hay una prueba. **Pido a la casa que mire esta parte con más cuidado que el resto.**

## Lo que no entiende o no se probó
- «El gasto más fuerte»; «difference between what came in…» en la forma del examen; «which was the most expensive day».
- «Show me the expenses from January 4 to 13» contesta el total y no la lista: habla `../tramos-3`.
- Los más grandes en plural, dos categorías a la vez, «en qué gasté menos», el promedio sin decir de qué.
- Una categoría con el mismo nombre en fijos y variables se suma y se dice (ley 16). Sin probar en el examen.

## Pronóstico contra resultado
Dije 31 y 30 con la pieza; salió 39 y 37. Dije 4 y 3 el motor; salió 3 y 2.

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
