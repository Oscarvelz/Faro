# `tramos-3`: los tramos de días, segunda versión

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto16`, `Charla16`).

| De 33 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 3 | 26 | 4 | 19 |
| Todo lo mío junto (`../tramos/junto.ts`) | 13 | 17 | 9 | 17 |
| **Con la segunda versión** | **32** | 0 | **32** | 0 |

- Donde habla: 30 de 30 y 31 de 31. **Un pleno es sospechoso.** Las palabras y las formas se sellaron antes que las frases, y no pasé ninguna por la pieza; pero la mano es la misma. En `../tramos` hubo otro pleno y con frases más sueltas entendió un tercio. Cuenten con menos.
- De las 16 que no deben cambiar, 0 cambios por idioma.
- La verdad sale de las líneas del libro: en los dos exámenes anteriores mi clave tenía un error cada uno.

## Qué añade
| Pregunta | El motor | Ahora |
|---|---|---|
| «¿cuánto gasté de noviembre a enero?» | solo noviembre | los tres meses, con sus fechas |
| «how much did I spend in November and December combined?» | solo noviembre | los dos |
| «la semana del 3 de agosto, ¿cuánto se me fue?» | otra cosa | «Del 3 de agosto de 2026 al 9 de agosto de 2026 gastaste $137, en 3 gastos» |
| «¿cuánto llevo en agua desde el 1 de septiembre?» | otra cosa | «…gastaste $84 en «Agua», en 6 gastos» |
| «last 50 days: income» | calla | «In the last 50 days, from December 30, 2026 to February 17, 2027, today, C$62,528 came in…» |

## Lo guardado
De 14,104 filas cambian 0. De 6,224 turnos, 96: miré los distintos por frase antes de sellar y son sumas de varios meses donde el motor daba solo el primero.

## Lo que salió mal
- La primera versión perdía «my spending on beer over the last 15 days»; se arregló antes de sellar.
- En `../tramos-2/LEEME.md` digo que el motor contesta «con una cifra falsa en 48 de 66». Son 48 falsos, pero unos pocos no dan cifra: niegan que exista el gasto. El dato de falsos es bueno; la frase, no.
- El pronóstico daba 27 y 26; salió 32 y 32.

## Lo que no entiende o no se probó
- «Sácame la cuenta de…», «work out what I spent…» (callan los dos).
- «El último trimestre» sin año: no sé si es el que acaba de cerrar o los últimos tres meses. **Pregunta aparcada: ¿cuál de los dos?** Mientras, calla.
- «A principios de», «a finales de», «a mediados de»; un tramo por categoría o por persona; dos conceptos juntos.

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
