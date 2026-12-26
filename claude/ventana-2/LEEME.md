# `ventana-2`: la misma pieza de `../ventana/` con frases más sueltas

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa, por una pregunta en cada idioma.** A «¿cuál es el pago más grande que **tengo** del 18 al 28 de febrero?», siendo 17 de febrero de 2027, la pieza se va a febrero de **2026** y dice que no hay gastos. Pregunta por lo que viene y contesta lo pasado. Mi regla pedía 0 cambios a peor.

**Mientras se arregla, lo propuesto junto vuelve a ser `../tramos-3/junto.ts`** (`junto16`, `Charla16`). El arreglo, en `../ventana-3/`.

| De 40 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo, y todo lo mío junto | 4 | 29 | 3 | 17 |
| **Con `ventana`** | **15** | 20 | **9** | 13 |

- El 39 y 37 de 40 de `../ventana` no valía como medida: con frases más sueltas entiende un tercio.
- Donde habla: 14 de 14 en español y 8 de 9 en inglés. El que falta no es un fallo: a «how many times did I buy clothes in the second half of January?» contesta que no hay ninguno, y es verdad (0). Mi juez solo aceptaba el número escrito.
- Remesas recibidas: calla en las cuatro, como debe.

## Lo que no entiende
- Lo más grande: «lo más caro que pagué», «el golpe más grande al bolsillo», «el pago que más me dolió», «the priciest thing I paid for».
- En qué: «¿en qué se me está yendo la plata?», «¿qué se llevó más?», «mi gasto principal», «what's eating my money», «the bulk of my money».
- Por día o por mes: «¿a cuánto me sale el día?», «se me va diario», «what am I averaging a day?», «what does a month run me?».
- Lo que sobró: «¿salí ganando o perdiendo?», «lo que gané menos lo que gasté», «did I come out ahead?», «how much did I clear?».
- Otras: «pásame todo lo que pagué», «what went out on January 8?», «le giré», «le metí a transporte», «mi peor día de gasto», «my spendiest day».

## Pronóstico contra resultado
Dije 15 y 14 con la pieza; salió 15 y 9. Dije 1 falso por idioma en lo que toca; salió 0 y 1 (de mi juez). Dije 0 cambios; salió 1 por idioma.

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts
```
