# `ciego-9`: compras con una cantidad, dichas de otras maneras

Motor **1.3.1084**, libros y frases sintéticos. `../kilos-3` sacó 30 y 30 de 30 en un examen hecho con sus propias formas. Aquí, las mismas compras dichas como las diría la gente. Es un diagnóstico, sin puerta.

## Veredicto
**El pleno de `../kilos-3` no se sostiene: 25 y 23 bien de 40.** Y lo peor no es lo que calla: **en 9 y 8 de las que contesta, contesta por otro importe.**

| De 40 con clave | español | inglés |
|---|---|---|
| Bien: motor · sin las piezas de cantidades · **todo lo mío** | 0 · 9 · **25** | 0 · 5 · **23** |
| Contesta por otro importe: motor · sin ellas · **todo lo mío** | 28 · 22 · **11** | 10 · 8 · **10** |
| … de ésas, son de una pieza de cantidades | **9** | **8** |

- **En español ayudan:** más del doble de buenas y la mitad de importes equivocados.
- **En inglés, a medias:** muchas más buenas, pero **dos importes equivocados más** que sin ellas. Donde el motor callaba, mi pieza contesta por $6 una compra de $42. Va contra «entre callar y cifra dudosa, calla».

**El juez de `../monto` no lo ve:** como el «sí» coincide, lo llama *otra pregunta*. Por eso conté los importes aparte, con `otra-cifra.ts`, escrito después de la corrida.

## Qué no entiende
| Forma | Ejemplo |
|---|---|
| El precio de la unidad, antes o en otra frase | «el metro vale 8», «each foot is 6», «a ton is 650» |
| Barra o abreviatura | «28/lb», «23 ea» |
| «Uno de cerdo» tras la primera cantidad | cobra 2 kilos, no 3 |
| «De a 19», «at 35» sin decir de qué | lo toma por el total. «At 35» es ambiguo: mi clave lo da por unidad, y es discutible |
| «Kilo y medio», «a pound and a half», «un cuarto de libra» | calla, o contesta el motor sin lo programado |
| «It's 600 for both» | **«That isn't money».** Es una negativa falsa |

## Las 20 leídas a mano (`juicio.json`, mi juicio)
| De 20 | bien | otra pregunta | falso | mudo |
|---|---|---|---|---|
| Español | 6 | 2 | 10 | 2 |
| Inglés | 5 | 2 | 5 | 8 |

Los falsos son casi todos del motor: «vendo 2 de queso a 15», «3 cajas de 12 cervezas», «cuántas libras compro con 100». **Uno por idioma es mío:** tras «2 kilos a 160 el kilo», «¿y a 120?» contesta por $120, y son $240.

## Pronóstico contra resultado
Dije 17 y 16 bien: salieron 25 y 23. Dije 12 y 6 falsos: el juez no marca ninguno, y los importes equivocados son 11 y 10. A mano dije 7 y 7 bien, 6 y 4 falsas: 6 y 5 bien, 10 y 5 falsas.

## Lo que sigue
`../kilos-4`: leer el precio de la unidad donde esté, y **preguntar** («¿$35 cada galón o por todo?») cuando no se sepa.
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"; REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; MANO=1 $H corre.ts; VER=1 $N otra-cifra.ts
```
