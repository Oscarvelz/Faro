# `pague-2`: ¿lo pagué ese mes?, dicho de otra manera

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa en los dos idiomas: 46 de 48. La propongo, delante de las demás salvo la cuenta (`../monto-4`) y el veto de los dictados.**

> «I paid the rent in December, right?», con la renta de diciembre pagada.
> **Motor solo:** «Not yet: "Rent" is still to pay — C$4,600, due February 24, 2027.» **Con la pieza:** «Yes: in December 2026 you paid C$4,600 for Rent, on December 24.»

| De 48 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 14 | 14 | 11 | 11 |
| Todo lo mío junto | 14 | 18 | 15 | 10 |
| Con `../pague` | 16 | 18 | 15 | 10 |
| **Con `pague-2`** | **46** | 1 | **46** | 0 |

- En lo que toca, 89 de 89 bien. De fuera, 0 cambios en 96, y eran cercanas: dictados, con tarjeta, tarde, quién, qué día, este mes.
- El examen de `../pague`, igual: 56 y 56 de 56.
- En las 14,104 filas viejas no habla.

**`../pague` era lo que parecía:** su pleno de 56 se quedó en 16 y 15 de 48 al cambiar las frases. Casi todo lo que acertó aquí ya lo acertaba el resto.

## Cómo lee
No lleva frases. Quita de la pregunta el nombre del gasto, el mes y las palabras de pagar o saltarse. **Si queda una palabra que no conoce, calla.** «¿Pagué el agua **con tarjeta** en enero?» no es suya.

## Las cuatro que fallan
- «did we pay the phone **back** in November?» (2) y «en septiembre sí pagué el internet, **verdad**?»: es un error mío. La lectura vieja, que va primero, toma «phone back» por el nombre del gasto y ya no deja probar a la nueva. Se arregla en una línea; no lo toco después del sello.
- «revisa si dejé algún mes sin pagar el alquiler»: la pieza calla y mi oído chico contesta «Todavía no», el único falso que queda. Es una pieza mía.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · `pague` · esta | 7 · 9 · 11 · 40 | 14 · 14 · 16 · 46 |
| Inglés: motor · todo · `pague` · esta | 2 · 6 · 9 · 41 | 11 · 15 · 15 · 46 |
| Falsos en lo que toca · fuera | 0 · 1 | 0 · 0 |

## Reservas
- Conocía el examen al escribir la lista de palabras: 46 de 48 es más de lo que hará con preguntas ajenas. Donde no conozca una palabra, calla.
- Un pago hecho en febrero por la cuota de enero cuenta en febrero. No lo avisa.
- Solo nombres que están escritos igual en el libro: «la luz» no encuentra «Electricidad».

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=1 CUENTA=1 $N corre.ts; FILAS=1 $N corre.ts
```
