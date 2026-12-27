# `cada-o-todo-2`: contestarle a Faro si el precio era de cada uno o de todo

Motor **1.3.1085**, libros sintéticos, sobre `../las-tres`. Faro pregunta «¿$30 es el precio de cada galón o de todo?» y casi nadie contesta con las palabras exactas. La pieza no reconoce frases: busca una señal de *cada uno* o de *todo*, y si no hay una sola, no toca nada.

## Veredicto
**Pasa.** La pieza es PROPUESTA; la casa reproduce y decide.

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 26 | 20 | 0 | 1 | **24** |
| Inglés, 26 | 20 | 0 | 2 | **25** |
| Falsos | 0 | 0 y 0 | 0 y 0 | **0 y 0** |
| Trampas que cambian, de 14 | 0 | | | **0 y 0** |
| Turnos guardados que cambian, de 6,224 | 0 a peor | | | **0** |

Por clase: de cada uno, 9 y 10 de 10; de todo, 9 y 9 de 10; con otra cifra, 6 y 6 de 6. **Los tres plenos (cada uno en inglés y otra cifra en los dos idiomas) y las 28 trampas son sospechosos:** el examen es mío, como la pieza.

| A «¿eso es cada uno o todo?» | Entiende |
|---|---|
| no es de todas, es de cada una | cada una |
| me llevo las seis por eso | todo |
| 30 cada saco, me corrigieron | cada una, a 30 |
| they just told me it's 45 for the six | todo, 45 |

## Lo que sigue mudo
- «Por cada cajita»: el diminutivo no casa con «caja».
- «Entre las dos», a secas.
- «That price covers all five gallons»: no conoce «covers».

## Lo que salió mal
- En el cruce, una conversación de `../ciego-12` («ay no sé, creo que el paquete entero») recibía respuesta. Puse un freno antes del sello B: quien dice que no lo sabe no ha contestado. Ese examen ya no juzga esta pieza.
- `../ciego-12` no tiene clave: las otras dos que cambian allí las he leído yo y están bien.
- El examen de `../cada-o-todo`, del que sale la idea, solo gana una con esto. No pierde ninguna.

## Lo no probado
- **Las filas de `../conjunto3` no se han corrido:** fuera de una conversación `junto87` es la misma función que `junto86`, y no puede cambiar nada.
- `../cada-o-todo`, que va delante, acepta «por los 2» aunque la compra sea de 3. No se ha tocado.
- Los turnos guardados se midieron antes de poner el freno, que solo añade silencio. No hay ninguno en que Faro haga esta pregunta y se le conteste así: el 0 dice que no estorba, no que acierte.
- Cruce: 502 conversaciones de 19 exámenes, cambian 3 (`salida-1.3.1085-cruce.txt`).

- **La capa de debajo cambió después de correr.** `../las-tres` llevaba `../oido-4`, que no pasó su puerta, y se quitó. Repetida la corrida con la capa nueva, sale igual letra por letra. El cruce es de la capa de antes.

## Sigue
Diminutivos de la medida y «covers».

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
cd ../cruce-rapido; CAPA=cada-o-todo-2 N=87 DEBAJO=las-tres M=86 $H charlas.ts
```
