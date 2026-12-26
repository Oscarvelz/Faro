# `coladas`: corrección de lo que afirmé sobre mis exámenes
**Diez vetas mías dicen en su pronóstico sellado «No he pasado por la pieza ninguna frase del examen». Es falso en las diez.** No fue adrede: escribí las pruebas de cada pieza después del examen, con frases de memoria, y nunca las crucé. Salió al ir a sellar `../entera` con la misma frase, también falsa. Lo sellado no se toca; la corrección es esta y manda sobre aquellos textos.

## Cuáles y cuánto pesa
Frases idénticas (salvo tildes y signos) en las pruebas que corrí antes de medir. Lista entera en `salida.txt`; la rehace `contar.ts`.

| Veta | Filas ya vistas | Lo que cambia en su resultado, sin ellas |
|---|---|---|
| `con-fecha` | 6 de 92 | español **29 de 29** (decía 30 de 30); inglés igual, 30 de 30. No cambian: 0 de 13 y 0 de 14 (decía 16 y 16) |
| `dejar` | 5 de 68 | inglés **19 de 19** (decía 20 de 20); español igual, 19 de 20. No cambian: 0 de 12 y 0 de 12 (decía 14 y 14) |
| `frenos-2` | 5 de 106 | no cambian: 0 de 21 y 0 de 22 (decía 24 y 24) |
| `frenos-3` | 3 de 126 | no cambian: 0 de 21 en español (decía 24) |
| `otra-cosa` | 3 de 168 | no cambian: 0 de 23 y 0 de 22 (decía 24 y 24) |
| `porvenir` | 1 de 106 | no cambian: 0 de 17 en inglés (decía 18) |
| `porvenir-2` | 6 de 96 | no cambian: 0 de 14 y 0 de 16 (decía 18 y 18) |
| `ventana` | 1 de 116 | no cambian: 0 de 17 en español (decía 18) |
| `ventana-3` | 4 de 120 | no cambian: 0 de 17 y 0 de 19 (decía 20 y 20) |
| `cada-mes` | 1 de 72, en una sonda suelta («how much do I spend a month?») | no cambian: 0 de 19 en inglés (decía 20) |

- **32 de las 34 filas de las nueve primeras son de «no deben cambiar»**, y es donde más daño hace: si una prueba mía hubiera cambiado algo ahí, lo habría arreglado antes de medir. Los «0 cambian» de estas vetas valen menos de lo que decían.
- Los aciertos bajan en una fila en `con-fecha` y en `dejar`. Ninguna puerta se cae al quitarlas. **Que la pasen no lo certifica: queda para la casa.**
- `fila` y `preguntas` dicen lo mismo con otras palabras. Allí vi la frase repetida en las pruebas y la cambié antes de sellar, pero la prueba ya había corrido con ella: 1 frase en `fila` y 2 en `preguntas`.
- `ley-uno`: «am I in the red?» estuvo en una primera versión de sus pruebas, que también corrió.
- Otras vetas (`frenos`, `huecos-3`, `llanas`, `dias`, `pague`, `conjunto6`…) tienen frases repetidas sin haber afirmado lo contrario en el pronóstico. Están en `salida.txt`.

## Lo que esto no ve
Solo frases iguales. No cuenta las parecidas, ni las que probé en sondas antes de escribir el examen, ni que las frases y las piezas son de la misma mano. Las órdenes de mi sesión las repasé con un guion que no está en el repo: la casa puede rehacer la tabla de las pruebas, no la de las sondas (`cada-mes`, `fila`, `preguntas`, `ley-uno`).

## Desde ahora
`antes.ts <veta>` se corre antes de cada sello B y sale con error si una prueba lleva una frase del examen. El pronóstico dirá lo que el aviso diga, y las sondas, a mano.

Cómo se rehace: `$R contar.ts` con `REPITE=1`; `$R --test coladas.test.ts`.
