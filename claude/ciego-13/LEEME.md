# `ciego-13`: las últimas siete piezas, con frases que no siguen sus reglas

Motor **1.3.1085** y todo lo propuesto junto (`../mayores-2/junto.ts`). 80 frases por idioma, selladas antes de correr y leídas todas a mano (`juicio.json`).

## Veredicto
**No cumple: el tope era 2 falsos por idioma y hay 7 y 8.** Las respuestas buenas son más del doble que las del motor solo, pero siguen siendo una de cada cuatro. **En inglés hay más falsos con las piezas que sin ellas.**

| De 80: bien (falsos) | español | inglés |
|---|---|---|
| Motor solo | 9 (9) | 10 (6) |
| **Todo junto** | **23 (7)** | **22 (8)** |
| En `../ciego-12`, todo junto | 39 (9) | 29 (7) |

| Bien, todo junto (motor) | español | inglés |
|---|---|---|
| Al día, de 8 | **0** (0) | **0** (0) |
| Mes a mes, de 9 | 2 (0) | 4 (2) |
| ¿Más que antes?, de 8 | 3 (2) | 2 (1) |
| Cuentas de tienda, de 10 | 2 (0) | 2 (0) |
| ¿Salió más de lo que entró?, de 10 | 1 (0) | 1 (0) |
| Fiestas, de 9 | 5 (2) | 5 (0) |
| Los mayores, de 8 | 4 (0) | 1 (0) |
| Sueltas, de 18 | 6 (5) | 7 (7) |

**Los plenos se caen.** En su propio examen estas piezas sacan entre 18 y 24 de 20 a 24. Aquí `../tope-dia` no coge ninguna de 16, `../salio-mas` coge 2 de 20, `../a-como-sale` 2 de 20 y `../mas-que-antes` 1 de 16. La que más aguanta, `../desde-fiesta`, coge 4 de 18 (con `../cuando` y `../tramos`, 10). Callan, casi nunca se equivocan.

## Lo que ponen o estropean las piezas
De los 15 falsos, 13 son del motor tal cual. Los otros 2, en inglés, donde el motor callaba o contestaba otra cosa:
- **«Two for 18, how much for 6?» → «Split 18 ways: $0.33 each».** De `../reparto`.
- **«…and how much was sent to me?» → «I have nothing recorded as "sent"».** De `../dobles-2`, que rehízo la mitad como «how much did I spend on sent to me?». **Va contra la ley 23:** lo recibido no se vuelve gasto. Es lo más serio de la ronda.

Dos respuestas buenas del motor se pierden, las dos por `../el-todo`: «¿cuánto entró desde que empezó el año?» y «why did I spend so much in December?». Calla además otras cinco que el motor contestaba mal o a medias; ahí callar es mejor.

## Lo que no se entiende
- **Al día:** «¿de a cuánto me toca gastar diario?», «si gasto 20 diarios, ¿llego?», «hoy quiero salir, ¿cuánto puedo soltar?», «de hoy a domingo».
- **Tienda:** «me dan 6 por 90, ¿a cómo sale cada uno?», «dos por 18, ¿cuánto pago por 6?», «me sobraron 35 de 200».
- **Entró y salió:** «¿me alcanzó la plata en enero?», «¿mis entradas tapan mis salidas?», «de cada 100 que gano, ¿cuánto gasto?».
- **Del motor, para la casa:** a «¿qué me falta por pagar?» contesta «No falta nada» con el alquiler y el teléfono programados; a «¿vendí más miel en enero o en diciembre?», con el gasto de los dos meses; a «¿cómo se han movido mis ingresos cada mes?», con la lista de gastos, sin decir que lo son.

## Contra el pronóstico
Dije 35 y 33 bien, y son 23 y 22: me fié demasiado. Dije 10 y 9 falsos, y son 7 y 8. Del motor dije 12 y 10 bien con 24 y 22 falsos, y son 9 y 10, con 9 y 6.

## Lo que hay que saber
- Las mismas manos escriben frases, piezas y juicio.
- Son frases más raras que las de `../ciego-12`: el motor solo también baja, de 21 y 14 a 9 y 10. Las dos rondas no se comparan sin eso.
- Ninguna frase estaba, igual, en un examen anterior.

## Lo que sigue
**Otra tanda de reglas por frase no lo arregla.** Las piezas calculan bien lo que entienden y entienden poco. Hace falta que algo lleve una frase libre a la pregunta que cada pieza ya sabe contestar, y que se pruebe con rondas como esta. Antes, `../regresos`: quitar los dos falsos y lo que `../el-todo` calla de más.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; LEE=1 $H corre.ts; CUENTA=1 $H corre.ts
```
