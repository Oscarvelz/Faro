# `las-tres`: `../compra-3` y `../huecos-8` a la vez, sobre `../regresos-2`

Motor **1.3.1085**, libros sintéticos. Capa sin examen propio: solo decide quién habla primero. **La tercera iba a ser el oído y no está:** `../oido-3` y `../oido-4` no pasaron su puerta.

**Orden:** `../compra-3` si es una compra de las suyas; si no, `../huecos-8` si es de lo ahorrado en una fecha o del último ingreso; si no, `../regresos-2`. Las dos primeras no se pisan: ninguna de sus preguntas la lee la otra.

| Comprobado | Resultado |
|---|---|
| Los dos exámenes con todo junto, 288 preguntas | **0 respuestas distintas** de las que cada pieza daba sola |
| 14,104 filas guardadas | cambian 20: 3 de muda, 3 de falso y 2 de otra pregunta a bien; 10 siguen bien; 2 sin clave |
| 6,224 turnos guardados | cambian 0 |
| Cruce con 101 exámenes, 12,950 preguntas | cambian 814: **503 de falso, 144 de muda, 31 de otra pregunta y 8 a medias pasan a bien; ninguna deja de estarlo** |

Las del cruce salen casi todas de los exámenes de compras de los que nació `../compra-3`: **es lo que recupera, no lo que acertaría con frases nuevas.**

## Lo que salió mal
La capa estuvo hecha un día entero con el oído dentro, y otras piezas se construyeron encima. Al quitarlo se repitieron las filas, los turnos, el cruce y la corrida de `../cada-o-todo-2`, que sale igual letra por letra.

## Lo no probado
Quedan 8 exámenes fuera del cruce porque no se sabe con qué libros se corrieron (`../cruce-rapido`).

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
EXAMENES=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
cd ../cruce-rapido; CAPA=las-tres N=86 DEBAJO=regresos-2 M=81 $H cruza.ts
```
