# `ciego-11`: las últimas siete piezas, con frases que no siguen sus reglas

Motor **1.3.1085** y todo lo propuesto junto (`../con-quien/junto.ts`). 80 frases por idioma, selladas antes de correr y leídas todas a mano (`juicio.json`).

## Veredicto
**No cumple: el tope era 2 falsos por idioma y hay 14 y 7.** El motor solo tiene 16 y 7. Todo junto dobla o triplica las respuestas buenas, pero casi no quita falsos.

| De 80: bien (falsos) | español | inglés |
|---|---|---|
| Motor solo | 14 (16) | 10 (7) |
| **Todo junto** | **29 (14)** | **29 (7)** |

| Bien, todo junto (motor) | español | inglés |
|---|---|---|
| Compras, de 10 | 1 (0) | 2 (0) |
| Dos preguntas, de 10 | 4 (3) | 4 (2) |
| Dinero ajeno, de 8 | 4 (1) | 5 (1) |
| Por semana, de 8 | 3 (0) | 3 (0) |
| Lo último, de 8 | 4 (3) | 5 (4) |
| La mitad de…, de 6 | 2 (0) | 2 (0) |
| En quién, de 8 | 3 (1) | 2 (0) |
| Sueltas, de 22 | 8 (6) | 6 (3) |

**Los plenos no eran tales.** `../con-quien` salió 24 de 24 y aquí contesta 2 de 8 por idioma; `../cada-semana-2` salió 20 y 19 de 20 y aquí 3 de 8; `../trozo-de`, 21 y 22 de 22, y aquí 2 de 6.

## Lo que ponen o estropean las piezas
De los 21 falsos, 17 son del motor tal cual. Los otros 4:
- **«¿Ha subido lo que pago de agua?» → «Todavía no: «Agua» sigue por pagar».** En los dos idiomas. Lo pone el oído pequeño, que toma la frase por «¿ya pagué el agua?»; se lee como «no ha subido». El motor callaba.
- **«At 3 a pound, what do 7 pounds of beans run me?» → «That isn't money».** De `../kilos-5`. El motor callaba.
- **«¿Aguanto comprar 2 docenas de platos a 15 el plato?» → sí, con C$15 en vez de C$360.** El motor también falla, con C$17.

Y dos respuestas buenas del motor se pierden, una por idioma: a «¿cuánto puedo gastar hoy sin pasarme?» el motor da el tope de hoy y el oído pequeño lo cambia por lo que queda del mes.

## Lo que no se entiende
- **Compras:** «dos llantas de 60 y la mano de obra de 25», «un saco vale 32, ¿para cuántos me da con 150?», «¿el litro a 48 o el galón a 170?».
- **En quién, dicho de otra forma:** «en salidas con mi novia», «por culpa de mi hermano», «cuando salí con Plutarco». El motor da todo lo del mes: son los falsos de español.
- **Por semana:** «¿cuánto necesito para pasar la semana?», «¿gasto más por semana ahora que en diciembre?».
- **Lo último:** «los últimos diez movimientos», «¿qué compré las últimas tres veces?», «how long has it been since…». Las dos primeras las habría de tocar `../mayores` o una versión nueva de `../ultimos`; la tercera, `../lo-mio`.

## Contra el pronóstico
Dije 36 y 36 bien, y son 29 y 29. Dije 18 y 15 falsos, y son 14 y 7. Del motor solo dije 18 y 18 bien, y son 14 y 10.

## Lo que salió mal, mío
- **En `../de-otros` faltó decir** que en 2 comparaciones cambia una respuesta del motor que ya era buena.
- `N1` no tiene restaurantes, y mi nota pedía «Restaurantes al mes». Que el motor diga que no hay gasto anotado en eso es verdad, y la conté como buena.
- Las mismas manos escriben frases, piezas y juicio. «La mitad, avisando de que falta la otra» la cuento como *otra pregunta*, no como buena.

## Lo que sigue
Un freno al oído pequeño en «¿ha subido…?» y «hoy». `con-quien`, `cada-semana` y las compras necesitan otra versión.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts
```
