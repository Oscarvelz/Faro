# `ritmo-2`: «¿voy como siempre?», «¿cuánto llevaba a esta fecha?», «si no gasto más, ¿cómo cierro?»

Motor **1.3.1085**, libros sintéticos, sobre `../compra-2`.

## Veredicto
**Pasa en los dos idiomas.**

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../compra-2` · **esto** | 4 · 3 · **18** | 4 · 4 · **18** |
| Falsos: motor · `../compra-2` · **esto** | 0 · 0 · **0** | 0 · 0 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Mi clave tiene un error que perjudica a la pieza en cinco preguntas,** 3 en español y 2 en inglés. La regla 7, escrita antes del examen, dice que el primer mes del libro cuenta si empieza el día 1. En T2 y T4 empieza el día 1, y la clave lo dejó fuera: esperaba la media de 13 meses, no de 14. La pieza da la de 14 (`cuentas.test.ts` lo comprueba desde el libro). **La cuenta que vale es la sellada, 18 y 18;** con la clave bien hecha serían 21 y 20.

**Lo guardado:** cambia 1 de 14,104 filas, y 0 de 6,224 turnos. El examen de `../ritmo` conserva 48 de 48 (`ritmo-1.ts`).

## Qué hace
| Pregunta | Antes | Con esto |
|---|---|---|
| «¿estoy gastando igual que siempre?» | calla | C$4,583 hasta el día 19; en los 13 meses completos de antes, de media, C$4,957.54 a esa fecha |
| «¿cuánto llevaba gastado al día 19 del mes pasado?» | C$365.19 al día | C$5,481; este mes, C$4,583 |
| «si ya no gasto más este mes, ¿con cuánto termino?» | $1,119 de gasto, al ritmo que llevas | te quedan $688, con lo programado ya restado |

## Lo que sale mal
- **Calla:** «¿voy por encima de lo habitual en gastos?», «am I spending the same as always?», «what will I start December with?».
- **Se queda el motor con otra cosa:** «¿cuánto gasté en julio hasta este mismo día?» da julio entero, en los dos idiomas; «as of the 19th last month» busca el 19 de noviembre; «¿cómo acabo el mes si dejo de gastar ahora mismo?» da el gasto al ritmo de ahora, que es lo contrario de lo que se pregunta.
- «Am I spending more than in other months?» lo coge `../mas-que-antes`, que compara octubre con septiembre.
- Visto en la sonda y sin hacer: «a mitad del mes pasado, ¿ya había gastado tanto?».

## Lo que hay que saber
- **La fila que cambia da otra cifra que su clave:** $1,491 y $1,576, en vez de $1,515 y $1,600. La clave cuenta un abono de $24 a un préstamo, y aquí los abonos no cuentan en «gasté» (ley 8). Esa clave es del motor, que sí lo cuenta.
- «Lo que queda» no cuenta lo que falte por entrar ni más gastos, y se dice.
- Al cruzar con exámenes viejos salió que esta pieza tapaba a `../mas-que-antes` en «¿ando gastando más dinero que otros meses?». Se corrigió antes de correr.

## Contra el pronóstico
Dije 20 y 19, con 1 falso en cada uno y una trampa. Son 18 y 18, sin falsos ni trampas. Al motor le puse 10 y 6 falsos, y no tiene ninguno: calla o contesta otra cosa.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto79`, `Charla79`), con `../lineas-2/hook.mjs`.
