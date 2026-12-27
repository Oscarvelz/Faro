# `regresos`: lo que las piezas nuevas estropeaban a las viejas

Motor **1.3.1085**, libros sintéticos, sobre `../ritmo-2`.

## Veredicto
**No pasa en ninguno de los dos idiomas.** La puerta pedía que el cruce no perdiera ninguna pregunta nueva, y pierde ocho. Lo sigue `../regresos-2`.

| De 29 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../ritmo-2` · **esto** | 6 · 3 · **29** | 4 · 11 · **28** |
| Falsos: motor · `../ritmo-2` · **esto** | 8 · 12 · **0** | 7 · 8 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

- **Las 29 de 29 en español son sospechosas:** las preguntas salen de fallos que yo ya había visto, con otras palabras.
- **En inglés el juez tapa un falso.** A «what's left to pay?» se contesta «you have $1,274 left to finish the month, with $745 reserved». Eso es lo que queda para gastar; vale para el juez porque la cifra pedida, $745, aparece. Son **27 bien y 1 falso**. Ya lo daba `../ritmo-2`.

**El cruce,** todos los exámenes de la rama vueltos a pasar (`salida-1.3.1085-cruce.txt`): de los fallos que había en `../ritmo-2` se recuperan 29 preguntas y **se pierden 8 nuevas**:
- Seis de `../dobles-3` y `../dias`. «¿Cuánto entró en octubre y cuánto gasto en gasolina a la semana?»: mi regla lleva «en octubre» a la segunda mitad, que hablaba de siempre. Peor, «¿… y cuánto fue lo último que pagué de gasolina?» da el total de octubre, que es otra cosa.
- Dos de `../kilos-5`: «con 60, ¿para cuántos kilos de pollo a 7?» da 8.57, y la clave esperaba 8 y que sobran $4.

**Lo guardado:** cambian 5 de 14,104 filas, todas de fuera antes y después («¿por qué gasté tanto?» ahora dice en qué se fue), y 0 de 6,224 turnos. El examen de `../compra-2` queda en 55 de 56 y sin los tres falsos que tenía.

## Qué hace
| Pregunta | Antes | Con esto |
|---|---|---|
| «¿puedo comprar algo de 140 el 24 de febrero?» | 24 a $140, $3,360 | $140 |
| «4 sacos de arena y otro de grava a 15 el saco» | 4, $60 | 5, $75 |
| «¿cuánto he gastado desde que comenzó el año?» | calla | C$16,203 |
| «¿por qué se me fue tanto en enero?» | calla | el total y lo que más pesó; el libro no dice por qué |
| «lo que me entró menos lo que gasté en enero» | calla | C$5,783 |
| «gastos de los últimos quince días» | el último gasto | $984, en 8 gastos |

## Lo que hay que saber
- `REGLAS-2.md` y `REGLAS-3.md` corrigen y añaden reglas. **Las reglas 15 y 16 son posteriores al examen** y salen de `../compra-2` y `../ciego-14`, que ya había leído.
- **La prueba del cruce debió correrse antes del sello B.** La corrí después, y por eso los ocho fallos no se corrigieron aquí.

## Contra el pronóstico
Dije 24 y 23, con un falso en cada uno y una trampa. Salen 29 y 28 (27 leyendo), un falso en inglés y ninguna trampa.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
Lo propuesto, junto: `junto.ts` (`junto80`, `Charla80`), con `../lineas-2/hook.mjs`. **No se propone tal cual.**
