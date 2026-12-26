# `kilos-3`: cantidades sin perder lo demás que traía la frase

Motor **1.3.1084**, libros sintéticos. `../ciego-8` mostró que `../kilos-2` perdía en silencio la fecha y las condiciones, y que tomaba una venta por un gasto. Aquí se conservan o se nombran, y una venta es un ingreso.

## Veredicto
**La puerta pasa en los dos idiomas.**

| | español | inglés |
|---|---|---|
| Bien, de 30: motor | 0 | 0 |
| Bien: `../kilos-2` | 2 | 0 |
| Bien: **`kilos-3`** | **30** | **30** |
| Falsos: motor · `../kilos-2` · **`kilos-3`** | 13 · 5 · **0** | 0 · 3 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |
| Condición que no sé leer: la nombra o calla, de 6 | **6** (`../kilos-2`: 0) | **6** (`../kilos-2`: 2) |

- **Lo guardado:** 0 de 14,104 filas y 0 de 6,224 turnos cambian respecto de `../kilos-2`.
- **Los exámenes de antes:** `../kilos` sube de 23 a 24 en español y sigue en 23 en inglés, sin mover ya ninguna trampa; `../kilos-2` se queda en 28 y 27.

## El pleno es muy sospechoso
Todo salió bien, y yo pronostiqué 27 y 26 y que la puerta **no** pasaba.
- Leí las 72 respuestas: veredicto, cifra y día son los de la clave. El juez suspende respuestas malas a propósito (`juez.test.ts`), así que el fallo no está ahí.
- **El examen es de mi mano,** con las formas que listé en `palabras.ts` una hora antes. Dice que la pieza hace lo que las reglas piden; no dice que entienda a la gente. `../kilos-2` también salió casi pleno y luego falló la mitad en `../ciego-8`.
- Por eso sigue `../ciego-9`: lo mismo, dicho de otras maneras.

## Lo que hay que saber
- **La regla 8 se corrigió después del sello A** y antes del examen (`REGLAS-B.md`): la primera devolvía la frase al motor, que sumaba los kilos.
- Cuando no sabe leer la condición y contesta el motor, **el motor no descuenta lo programado** (ley 22). Se nombra lo que falta, pero la cifra es la suya: «te quedan $613 del mes. No tuve en cuenta «con la tarjeta»».
- «Con 20% de descuento» no se calcula: se da el precio entero y se dice.
- «La cuenta es de todo el mes, con ese día dentro» no dice cuánto habría ese día.
- «¿Y si son 4?» solo vale en el turno que sigue a la compra.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VIEJOS=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto48`, `Charla48`), con `../lineas-2/hook.mjs`.
