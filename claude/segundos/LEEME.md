# `segundos`: el segundo examen de nueve familias delgadas

Medido contra main **1.3.1060**, con libros y frases sintéticos nuevos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Los plenos de los primeros exámenes no eran reales.** Las mismas piezas, sin tocarlas, bajan de casi 100 % a **66 % en español y 57 % en inglés** cuando las frases son otras. Siguen siendo tres veces mejores que el motor solo (21 % y 23 %), y **no dan ni una respuesta falsa**: cuando no entienden, callan.

| Aciertos de dentro | motor, es / en | la fila, es / en | la pieza en su primer examen, es / en |
|---|---|---|---|
| ahorros | 30 / 24 de 54 | **48 / 44** | 44 / 44 de 44 |
| cargo | 8 / 15 de 54 | **30 / 26** | 46 / 45 de 48 |
| simulador | 10 / 18 de 52 | **32 / 40** | 40 / 38 de 40 |
| seguro | 20 / 18 de 54 | **38 / 34** | 42 / 42 de 44 |
| hipotetico | 4 / 0 de 52 | **34 / 32** | 36 / 34 de 36 |
| rojo | 0 / 3 de 51 | **33 / 24** | 36 / 36 de 36 |
| no-pago | 0 / 0 de 51 | **30 / 12** | 36 / 36 de 36 |
| faro-mismo | 12 / 20 de 48 | **28 / 26** | 24 / 24 de 24 |
| reparto | 15 / 11 de 52 | **36 / 31** | 40 / 34 de 41 |
| **Las nueve** | **99 / 109 de 468** | **309 / 269** | |

La fila entera es la suma de todas las piezas propuestas hasta hoy (`fila.ts`). Meterlas juntas no le quita aciertos a ninguna: en español suma 3 en rojo y en inglés 2 en ahorros.

**Falsos.** Con la fila quedan 12 en español y 20 en inglés; el motor solo da 45 y 54. Los 32 que quedan los dice el motor, en frases que ninguna pieza tomó.

**La grande**, en las 311 filas que el motor calla: 23 bien y 23 falsas. En ese mismo sitio la fila acierta 94 y no da ninguna falsa.

## Fuera
La fila se mete en 4 de 90 en español y 6 de 90 en inglés: más del 2 %. Las leí todas:
- 7 contestan bien a la pregunta, que es de otra familia, como «¿cuándo pago el alquiler?».
- **3 no valen:** «how much did my life insurance go up?» recibe un gasto de C$0; «si gasto X en marzo, ¿cuánto me queda ese mes?» recibe la cuenta de este mes; «how many charges were there…?» solo cuenta este mes. Las dos primeras son de `historia` y de `hipotetico`.

## Lo que encontré en el motor
- «Quiero estar sin deudas **en 7 meses**, ¿cuánto pago al mes?» toma el 7 por dinero: «Pagando C$7 al mes… terminas en febrero de 2051».
- «If I pay **three installments** of 4565» resta 3 + 4565.
- «Divide 1480 entre siete amigos y yo» lee a «siete» como una persona: «siete $740 · Tú $740».
- «Did I write down haircuts twice?» contesta que sí con una sola anotación.
- «Can I spend 5296 and 3531?» solo resta el primero. Lo vi en el piloto.
- «Si gasto X, ¿cuánto me queda?» sigue olvidando lo programado (ley 22).

## Pronóstico contra resultado
| Aciertos de la fila | dicho (es / en) | salió (es / en) |
|---|---|---|
| ahorros | 75 / 75 % | 89 / 81 % |
| cargo | 74 / 70 % | 56 / 48 % |
| simulador | 65 / 65 % | 62 / 77 % |
| seguro | 80 / 80 % | 70 / 63 % |
| hipotetico | 65 / 65 % | 65 / 62 % |
| rojo | 60 / 60 % | 65 / 47 % |
| no-pago | 60 / 60 % | 59 / 24 % |
| faro-mismo | 73 / 70 % | 58 / 54 % |
| reparto | 70 / 70 % | 69 / 60 % |
| Falsos de la fila | 12 / 12 | 12 / 20 |
| Fuera, la fila se mete | 6 / 6 | 4 / 6 |

## Lo que salió mal
- El juez de simulador no conocía «no hay salida» y el de reparto no conocía «1,480 ÷ 8 es 185». Lo vi en el piloto y lo añadí antes del sello A.
- En N3 y S3 el mes ya va en negativo. Ahí «un gasto que cabe» sale de C$1 o de $1.50: son filas raras, aunque su verdad está bien.
- El medidor común solo entiende piezas que preguntan. Sirve aquí para la grande; la cuenta de las piezas sale de `corre.ts`.

## No probado
La app viva, la voz real y frases de personas reales. Las frases siguen siendo mías: con las de otra persona, lo normal es que baje más.

## Aparcado para la casa
Nada.

## Trabajo que sigue
Lo que falla es el **vocabulario**, no la cuenta: las piezas reconocen las formas que yo escribí el primer día. Hacen falta segundas versiones más anchas, con material nuevo y otro examen. Primero no-pago en inglés, cargo y faro-mismo.

## Sellos y reproducción
Sello A: 15:16:26Z, confirmado en el remoto. Sello B: 15:17:03Z. Una sola corrida, después.
```
for p in 0 1 2 3; do PARTE=$p $R corre.ts & done; wait
REPITE=1 VER=1 $R corre.ts                # que sale igual, y cada fallo
VETA=. REJUICIO=1 $R ../taller/medir.ts   # la grande
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
