# `kilos-2`: «2 kilos» no son dos mil, segunda

Motor **1.3.1083**, libros sintéticos. `../kilos` contestaba bien pero se metía donde no debía. Aquí «un par de zapatos» y «a 35 el kilo» ya no son cantidades, se quitan todas las de una misma compra y se entiende «si corro 6 kilómetros».

## Veredicto
**La puerta pasa en los dos idiomas.**

| | español | inglés |
|---|---|---|
| Bien, de 28: motor | 1 | 1 |
| Bien: `../lineas-3` | 8 | 4 |
| Bien: `../kilos` | 18 | 22 |
| Bien: **`kilos-2`** | **28** | **27** |
| Falsos: motor · `../lineas-3` · `../kilos` · **`kilos-2`** | 16 · 14 · 8 · **0** | 5 · 4 · 1 · **0** |
| Trampas que cambian, de 30: `../kilos` · **`kilos-2`** | 6 · **0** | 8 · **0** |

- **Lo guardado:** 12 de 14,104 filas, todas de fuera (correr, bajar de peso), y 0 de 6,224 turnos.
- **Lo que no sale:** «can I spend 950 on half a dozen cakes?». Sin «of», la frase se deja como estaba y la contesta el motor sin restar lo programado.

## El pleno en español es sospechoso
- Leí las 28 una a una: veredicto y cifra son los de la clave, que sale del libro y no de la pieza.
- **El examen es de la misma mano** que las reglas, escrito justo después y con las mismas formas. Mide que hago lo que dije, no cómo lo dirá la gente.
- Las trampas con envase las elegí por los tres fallos de `../kilos`: son frases nuevas, pero del mismo defecto.

## Lo que hay que saber
- **`contra.ts` es posterior a la corrida.** La puerta pedía ganar a `../kilos` en este mismo examen y `corre.ts` no lo medía. No toca nada sellado.
- A menudo la pregunta que llega detrás es la llana, «¿puedo gastar 45?»: si la frase traía una fecha, **se pierde**. No hay ninguna con fecha en el examen.
- «2 kilos de papa y 3 de yuca a 6 el kilo» calla, y el motor contesta $11, que es falso.
- Ninguna conversación en el examen.
- **Pronóstico:** 26 y 25; salieron 28 y 27. Acerté la puerta y uno de los tres temores.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; $H contra.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto47`, `Charla47`), con `../lineas-2/hook.mjs`.
