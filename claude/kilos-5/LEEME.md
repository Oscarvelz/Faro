# `kilos-5`: varias compras en una frase, y cuentas de mercado

Motor **1.3.1085**, libros sintéticos, sobre `../de-otros`.

## Veredicto
**En inglés pasa la puerta. En español no, por 1 falso de 32, que es del motor y la pieza no recoge.**

| De 32 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../de-otros` · **esto** | 0 · 3 · **31** | 0 · 1 · **30** |
| Falsos: motor · `../de-otros` · **esto** | 18 · 14 · **1** | 4 · 4 · **0** |
| Callan: motor · **esto** | 14 · **0** | 24 · **2** |
| Trampas que cambian, de 24 | **0** | **0** |

**Lo guardado:** no cambia ninguna de 14,104 filas ni de 6,224 turnos.

## Qué hace
| Dicen | Contesta |
|---|---|
| «3 libras de camarón a 12 y 5 de tilapia a 6» | $36 y $30, $66 en total, y si se puede |
| «son 9 macetas y cada maceta cuesta 7» | $63, y si se puede |
| «4 metros de cadena a 11 el metro más 15 de candado» | $59 en total |
| «en vez de comprar 10 sacos a 150 compro 6» | solo los 6 |
| «con 60, ¿para cuántos kilos a 7 me alcanza?» | 8, y sobran $4; dice que no ha mirado el mes |
| «¿qué me sale mejor, 4 libras por 300 o 6 por 420?» | a cuánto sale cada libra, y cuál es más barata |
| «¿cuánto me cuestan 18 galones a 5?» | $90, sin veredicto |

El veredicto lo da el motor con el total. La pieza solo hace la cuenta.

## Lo que falla
- **Español, 1 falso:** «¿cuánto serían 3 kilos de uva a 4 y 2 de mango a 3?» → «$3,009». Es la suma del motor, que lee «kilos» como miles. La pieza entiende «salen» y «cuestan», pero no «serían».
- **Inglés, 2 calladas:** «I want 8 boards at 9, 2 hinges at 4 and 1 can of varnish at 21, can I?» y «they'll sell me 30 pounds of cocoa for 240, is there enough?».
- «Son 4 libras **justos**»: la concordancia sale mal.

## Lo que salió mal, mío
La primera pasada por lo guardado **estropeaba 4 buenas**: a «if I buy 3 tickets at 759 each, how much is left?» daba solo el total, sin lo que queda. Lo arreglé antes del sello B y repetí la pasada entera.

## No está probado
El examen y las reglas son míos, y 61 de 64 es casi un pleno: **sospechoso.** Falta ronda ciega.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto53`, `Charla53`), con `../lineas-2/hook.mjs`.
