# `salio-mas`: ¿salió más de lo que entró?

Motor **1.3.1085**, libros sintéticos, sobre `../a-como-sale`.

## Veredicto
**Pasa la puerta en los dos idiomas.** El español es pleno: sospechoso.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../a-como-sale` · **esto** | 5 · 5 · **24** | 2 · 2 · **23** |
| Falsos: motor · `../a-como-sale` · **esto** | 3 · 4 · **0** | 4 · 4 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Siete frases del examen en español no valen como prueba a ciegas:** se parecen a las que le hice al motor antes de escribir las reglas. Sin ellas son **17 de 17**, contra 4 del motor (`sin-sonda.ts`).

**Lo guardado:** cambian 4 de 14,104 filas, ninguna a peor, y 0 de 6,224 turnos.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿quedé en rojo el mes pasado?» | contesta con el mes que corre | No: en enero de 2027 entraron $1,383 y gastaste $1,370, $13 menos de lo que entró. |
| «¿cerré enero en positivo?» | — | Sí, $9 más. Aparte pagaste $60 en cuotas de préstamos, que no cuento como gasto: con ellas, salió $51 más de lo que entró. |
| «¿gasto más de lo que gano?» | — | No, en promedio de tus 14 meses completos… y en cuántos pasó. |
| «¿en qué meses gasté más de lo que gané?» | el mes que corre | Los meses, uno a uno, con sus dos cifras. |

## Lo que hay que saber
- **El promedio puede tapar un mal momento.** «Do I spend more than I earn?» contesta «No, on average» en un libro que lleva seis meses seguidos en rojo. Lo avisa en la misma respuesta, pero empieza por «No» (pregunta aparcada 24).
- **Las cuotas** no están en lo gastado (ley 8). Se nombran, y se dice si con ellas cambia la respuesta.
- «¿Quedé en rojo?» se lee como gastar más de lo que entró en ese mes, no como quedarse sin saldo.

## Lo que salió mal
- «Did more go out than came in last month?» no la coge y contesta el motor con otra cosa. En español sí la coge.
- «Am I in the red?», sin período, se queda en el motor.

## Contra el pronóstico
Dije 21 y 20, con un falso por idioma. Son 24 y 23, sin falsos.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts; $H sin-sonda.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto72`, `Charla72`), con `../lineas-2/hook.mjs`.
