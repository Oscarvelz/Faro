# `ciego-12`: las últimas diez piezas, con frases que no siguen sus reglas

Motor **1.3.1085** y todo lo propuesto junto (`../ha-subido/junto.ts`). 80 frases por idioma, selladas antes de correr y leídas todas a mano (`juicio.json`).

## Veredicto
**No cumple: el tope era 2 falsos por idioma y hay 9 y 7.** Pero es la primera ronda en que lo propuesto quita falsos de verdad: el motor solo tiene 14 y 14. Y las respuestas buenas se duplican.

| De 80: bien (falsos) | español | inglés |
|---|---|---|
| Motor solo | 21 (14) | 14 (14) |
| **Todo junto** | **39 (9)** | **29 (7)** |
| En `../ciego-11`, todo junto | 29 (14) | 29 (7) |

| Bien, todo junto (motor) | español | inglés |
|---|---|---|
| Ritmo del mes, de 7 | 3 (2) | 1 (1) |
| Mi X, de 6 | 3 (2) | 5 (1) |
| Quitando algo, de 9 | 6 (2) | 4 (0) |
| Los mayores, de 9 | 2 (1) | 1 (0) |
| Dos preguntas, de 8 | 4 (2) | 2 (1) |
| Lo que el libro no guarda, de 9 | 8 (7) | 5 (5) |
| Compras, de 10 | 2 (1) | 2 (0) |
| Compras en dos turnos, de 5 | 2 (1) | 0 (1) |
| ¿Ha subido?, de 7 | 2 (0) | 2 (1) |
| Sueltas, de 10 | 7 (3) | 7 (4) |

**Los plenos no eran tales, otra vez.** `../compra` salió 28 de 28 y aquí se resuelven 2 de 10 por idioma: una es del motor y tres de la familia de `../kilos`. **Ninguna es suya.** `../cada-o-todo`, 24 y 19 de 24, y aquí 2 y 0 de 5. `../ha-subido`, 22 y 21 de 22, y aquí 2 y 1 de 7. `../mayores`, 1 y 0 de 9.

## Lo que ponen o estropean las piezas
De los 16 falsos, 14 son del motor tal cual. Los otros 2:
- **«Una nevera de 600 con 100 de entrada, ¿puedo?» → $700.** Suma la entrada al precio. De `../kilos-4`. El motor callaba.
- **«…and when did I last buy some?» → «I have nothing recorded as "some"».** De `../dobles-3` con `../ultimos`. El motor daba la última compra de otra cosa.

Tres respuestas buenas del motor se pierden:
- **«Olvídalo, ¿cuánto gasté ayer?»,** en los dos idiomas: `../el-todo` no sabe leer «olvídalo» y calla el total, que era bueno.
- **«¿A quién le debo y a quién le debo más?»:** `../ranking` contesta solo lo segundo.

Y a «how much do I have and how much is left to pay this month?» `../dias` contesta solo los pagos, sin avisar de lo otro.

## Lo que no se entiende
- **Compras:** «el pasaje sale en 12 ida y 12 vuelta», «cada una en 18», «somos 4 y la cena sale a 15 por cabeza», «si dan 80 de descuento», «una nevera con 100 de entrada».
- **El mes:** «¿voy gastando más rápido que otros meses?», «si no gasto nada más, ¿con cuánto cierro?», «¿estoy gastando como siempre?». El inglés casi entero.
- **Los mayores:** «¿cuántas veces gasté arriba de 50?», «lo que pasó de 100», «¿qué tres días…?», «cuál le sigue».
- **¿Ha subido?:** si la pregunta no empieza por «ha subido» o «estoy gastando más».

## Contra el pronóstico
Dije 35 y 35 bien, y son 39 y 29. Dije 12 y 8 falsos, y son 9 y 7. Del motor solo dije 14 y 11 bien con 20 y 10 falsos, y son 21 y 14, con 14 y 14.

## Lo que salió mal, mío
- **Cuatro frases ya estaban, iguales, en exámenes anteriores:** «¿se me está yendo la mano este mes?» (`../ritmo`), «¿cuánto gasté en cosas que no necesitaba?» y «how much did I spend on stuff I didn't need?» (`../el-todo`), y «which month did I spend the least?» (`../ciego-10`). Sin ellas: 37 de 78 y 27 de 78, con los mismos falsos.
- `../el-todo` vuelve a callar un total bueno por una palabra que no viene al caso. Es el mismo defecto que arreglé antes de cerrarla, con otra palabra.
- Las mismas manos escriben frases, piezas y juicio.

## Lo que sigue
`../cortesia`, ya escrita, quita de delante lo que no es pregunta. Las compras necesitan otra forma de leer los números: con reglas por frase no se llega. `../ciego-13` mira las piezas siguientes.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts
```
