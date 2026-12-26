# `tramos`: cuánto gasté o cuánto me entró en un tramo de días

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
- **Español: pasa.** **Inglés: por la letra de mis reglas no pasa**, porque cuenta un falso donde la regla pedía cero. Ese falso es un error de mi examen, no de la pieza (abajo). El examen sellado no lo toco.
- Por eso, y porque el pleno en español es sospechoso, repetí con frases nuevas y la clave corregida en `../tramos-2/`. **Lo que valga sale de allí.**

| De 44 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 7 | 36 | 2 | 28 |
| Todo lo mío junto (`../otra-cosa/junto.ts`) | 8 | 35 | 2 | 28 |
| **Con `tramos`** | **44** | 0 | **41** | 1 |

De las 20 que no deben cambiar, 0 cambios por idioma.

## El falso, y mi error
«how much did I spend on coffee in the last 10 days?» en el libro S2p: la pieza dice C$273. Mi clave decía 128, porque para un concepto suelto solo sumé los gastos de siempre y olvidé el café que ese libro lleva anotado hoy: 128 + 145 = 273.

## Qué hace el motor hoy
De cada diez tramos así, contesta mal unos siete, **con cifra**:

| Pregunta | El motor | Ahora |
|---|---|---|
| «¿cuánto gasté el 4 de marzo de 2026?» | busca otro año | «El 4 de marzo de 2026 gastaste $18, en 1 gasto» |
| «¿cuánto gasté del 28 de noviembre al 4 de enero?» | solo el último día | «Del 28 de noviembre de 2026 al 4 de enero de 2027 gastaste $1,084…» |
| «how much have I spent since the 5th?» | solo ese día | «From February 5, 2027 to February 17, 2027, today, you spent C$2,929…» |
| «¿cuánto gasté en los últimos 21 días?» | que no hay nada llamado «últimos» | «En los últimos 21 días, del 28 de enero de 2027 al 17 de febrero de 2027, hoy, gastaste $694…» |

La respuesta dice siempre de qué día a qué día. Si el motor ya da esa cifra para una quincena o un trimestre, se queda la suya.

## Lo guardado
De 14,104 filas cambian 7: 5 a mejor y 2 fuera de cuenta. De 6,224 turnos cambian 159: miré los de antes de sellar y en ninguno iba a peor.

## Lo que salió mal
- La primera versión pisaba quincenas que el motor ya contestaba bien; lo arreglé antes de sellar.
- El pronóstico daba al motor 12 y 6 aciertos y sacó 7 y 2; a la pieza, 38 y 37, y sacó 44 y 41.

## Lo que no entiende o no se probó
- «From the 2nd through the 13th of December» con «in total» delante: habla antes `monto-4`, que suma 2 y 13. «Add up what I spent in September and October».
- «Llevo gastado», nombres de categoría y personas, y dos conceptos a la vez: calla.
- La hora del día y los festivos («en Navidad»).

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
