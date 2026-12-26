# `ritmo`: cómo voy a cerrar el mes, y si gasto de más

Motor **1.3.1085**, libros sintéticos, sobre `../con-quien`.

## Veredicto
**Pasa la puerta en los dos idiomas con un pleno, 24 y 24 de 24: sospechoso.** En `../ciego-11`, los plenos de `../con-quien` y otras quedaron en un tercio o menos.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../con-quien` · **esto** | 2 · 2 · **24** | 5 · 5 · **24** |
| Da el gasto del mes y no lo que queda: motor · **esto** | 7 · **0** | 4 · **0** |
| Falsos: motor · **esto** | 1 · **0** | 1 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 3 de 14,104 filas: dos pasan de otra pregunta a buenas y una buena sigue buena. Cambian 6 de 6,224 turnos, todos la misma frase, «¿con cuánto voy a cerrar el mes?»: antes recibía solo una de las dos cuentas y ahora las dos.

## Qué hace
No hace cuentas: pregunta al motor con palabras que entiende, y junta lo que falte.

| Pregunta | Contesta |
|---|---|
| «¿estoy gastando de más?», «am I overspending?» | lo que va del mes, contra el mismo tramo del pasado y contra el mes típico, sin adjetivo |
| «¿cómo cierro el mes?» | lo que queda con lo programado ya restado, y el gasto a este ritmo como proyección |
| «¿cuánto me va a quedar?» | lo que queda, con lo programado ya restado |
| «¿cuánto voy a gastar si sigo así?» | la proyección, **de este mes**; el motor la da como del mes que viene |

> You have -$202 left to finish the month, with $113 reserved and the subtraction at -$89: $1,416 came in and $1,505 went out.

## Por qué fiarse menos
- Antes de sellar las reglas sondeé dos de los libros del examen, T1 y T4, con preguntas parecidas. Ninguna frase del examen estaba en la sonda.
- Si el motor cambia cómo entiende «¿estoy gastando mucho?», esta pieza cambia con él.

## No está probado
Examen y reglas son míos. Falta ronda ciega.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto58`, `Charla58`), con `../lineas-2/hook.mjs`.
