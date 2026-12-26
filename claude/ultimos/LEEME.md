# `ultimos`: lo último que se pagó, cuándo y cuánto

Motor **1.3.1085**, libros sintéticos, sobre `../cada-semana-2`.

## Veredicto
**En inglés pasa la puerta. En español no, por 1 falso de 24.** Lo pone `../dobles-2`, que está delante y parte en dos «¿cuándo y cuánto fue lo último que gasté en medicinas?».

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../cada-semana-2` · **esto** | 5 · 5 · **23** | 8 · 8 · **23** |
| Falsos: motor · **esto** | 12 · **1** | 7 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 10 de 14,104 filas: 5 siguen siendo buenas, 1 pasa de muda a buena y 4 están fuera de territorio, con la misma cifra. No cambia ninguno de 6,224 turnos.

## Qué hace
| Dicen | El motor | La pieza |
|---|---|---|
| «¿Cuánto fue lo último que pagué de café?» | lo gastado este mes en café | la última línea de café, su fecha y hace cuántos días |
| «When did I last pay for parking?» | la fruta, que es lo último de todo | el último parqueo |
| «Mis últimos 3 gastos» | uno | los tres, y cuánto suman |
| «¿Cuándo pagué el dentista por última vez?», sin dentista en el libro | lo último de otra cosa | que no hay nada anotado con ese nombre |

Si ese día hubo dos, da las dos. Si el libro tiene menos de los que se piden, lo dice.

## Lo que salió mal, mío
- **La primera medida estropeaba 20 turnos de conversación.** A «how much did I spend last Thursday?» contestaba «no tengo nada anotado como Thursday». Lo arreglé antes del sello B, y repetí la medida entera.
- «Mis últimos 3 gastos», sin verbo, no se leía. También lo arreglé antes.
- Dos de las 44 trampas estaban en mi sonda, así que ya las había visto pasar.

## Lo que falla
- **Un defecto de `../dobles-2` que va más allá de esta frase:** cada mitad se la pregunta a las piezas de `../kilos-4`, y no a las que vinieron después. En «¿cuánto gasté en mi hijo y cuánto en ropa?», la primera mitad no pasa por `../con-quien`. Lo arreglará `../dobles-3`.
- Calla con «what was my next to last fuel payment?»: mi vocabulario prohíbe «next», pensando en lo que viene, y «next to last» lo lleva dentro.

## No está probado
Examen y reglas son míos, y 46 de 48 es casi un pleno: **sospechoso.** Falta ronda ciega.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto55`, `Charla55`), con `../lineas-2/hook.mjs`.
