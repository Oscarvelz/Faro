# `en-que-3`: cómo se reparten mis gastos, en el período que se pregunta

Motor **1.3.1079**, libros sintéticos. Sale de `../especimenes-7`. **Propuesto; la casa reproduce y adjudica.**

## Cuenta (una sola corrida)
| Bien | motor es / en | antes es / en | **con esto es / en** |
|---|---|---|---|
| Previstas en el vocabulario, de 7 | 1 / 0 | 1 / 1 | **7 / 7** |
| En conversación, de 3 | 0 / 0 | 1 / 0 | **3 / 3** |
| **Dichas sin mirar el vocabulario, de 8** | 2 / 1 | 2 / 1 | **2 / 1** |
| Todo, de 18 | 3 / 1 | 4 / 2 | **12 / 11** |

- En lo que toca: 10 de 10 y 9 de 9, **0 falsos** (pleno, y por tanto sospechoso). Cambios en lo que no debía, 0 de 10 en los dos.
- Lo guardado: 0 de 14,104 filas y 0 de 6,224 turnos.
- Los especímenes de `../especimenes-7`, con esto delante: **0 fallos** (antes, 20 y 20). No es medida nueva: la pieza nació de ellos (`salida-especimenes-7.txt`).
- **Pasa la puerta en los dos idiomas.**

## Lo que enseña
**Con frases sueltas no gana ninguna de 16.** Es la segunda pieza seguida en que pasa (`../en-que-2`: una de 12). «Ponme mis gastos de los últimos tres meses separados por categoría» lleva todo lo que hace falta, y aun así la pieza calla, porque exige que la frase case entera con un molde. Seguir añadiendo moldes no lo arregla.

## Qué contesta
- «¿cómo se reparten mis gastos de septiembre?» → «En septiembre de 2026 gastaste $771. Por categoría: Casa, $306 (39,7%); Gastos hormiga, $159 (20,6%); …». El motor da el reparto de este mes.
- «¿cómo se reparten mis gastos?» (contesta el motor) → «¿y en octubre?» cambia el período.
- Sin período, este mes, la semana pasada y el mes pasado se dejan al motor, que los hace bien.

## Lo que sigue mal
- Falsos del motor que quedan: «mis gastos del año, ¿cómo se reparten?» (da este mes), «my spending this year, how does it split?» y «what did my January spending look like by category?» (dan una sola categoría).
- Los porcentajes se redondean a un decimal: pueden sumar 99,9 o 100,1.

## Pronóstico contra resultado
Previstas, dije 7 y 6: 7 y 7. Conversación, 3 y 3: lo mismo. Sueltas, 0 y 0 (que ganara la pieza): 0 y 0; el motor ya acertaba 2 y 1. Motor en todo, 1 y 1: 3 y 1. Antes, 2 y 2: 4 y 2.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; $N clases.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts
```
