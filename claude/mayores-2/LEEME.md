# `mayores-2`: los mayores gastos, pedidos de otra manera

Motor **1.3.1085**, libros sintéticos, sobre `../desde-fiesta`.

## Veredicto
**Pasa la puerta en los dos idiomas.** El español es pleno: sospechoso.

| De 20 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../desde-fiesta` · **esto** | 0 · 3 · **20** | 0 · 6 · **19** |
| Falsos: motor · `../desde-fiesta` · **esto** | 11 · 8 · **0** | 7 · 4 · **0** |
| Trampas que cambian, de 20 | **0** | **0** |

**El examen de `../mayores`** no pierde ninguna: 43 bien de 44 (`mayores-1.ts`); al cerrar aquella veta eran 40. La que falta, «¿cuáles son las 2 categorías en las que más gasto?», tampoco estaba.

**Lo guardado:** no cambia ninguna de las 14,104 filas ni de los 6,224 turnos.

## Qué hace
No contesta nada nuevo: lleva la frase a una que `../mayores` ya lee.

| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuáles han sido mis 3 gastos más grandes?» | uno solo | Los tres, con fecha y lo que suman. |
| «what's my third largest expense this year?» | otra cosa | El tercero, y cuál es el primero. |
| «¿qué gastos han pasado los 100 en octubre?» | — | Cuántos hay, de cuántos, lo que suman y los cinco mayores. |

## Lo que hay que saber
- **Viene de frases ya vistas.** Los huecos salieron del examen y de la ronda ciega de `../mayores`, y esas frases construyeron. El examen de aquí es nuevo, pero de la misma mano. Lo que diga `../ciego-13` pesa más.
- Tras la sonda, y antes del examen, añadí las formas «los que más me han costado» y «top 3 de…». Una trampa que había salido en la sonda se cambió.
- «Más de 100» deja fuera el 100 justo.

## Lo que salió mal
«What are my 3 biggest expenses so far?»: «so far» no lo lee y el motor da uno solo.

## Contra el pronóstico
Dije 17 y 17, con un falso por idioma. Son 20 y 19, sin falsos.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto74`, `Charla74`), con `../lineas-2/hook.mjs`.
