# `historia-2`: el segundo examen de historia

Medido contra main **1.3.1060**, con libros y frases sintéticos nuevos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
El suelo de historia eran unas 20 filas por examen, y solo de frases que el motor callaba. Aquí hay **80 de dentro y 50 de fuera por idioma, sin ese filtro**, en libros de quince meses que cruzan el año.

Las manos ya entregadas aguantan. No se tocó ninguna. Lo nuevo es dónde ponerlas: **el motor casi nunca calla en este terreno, contesta otra cosa**. Por eso historia rinde más delante del motor que detrás.

| Bien, de 80 | español | inglés |
|---|---|---|
| Motor solo | 45 | 39 |
| Historia detrás, como está propuesta hoy | 51 | 48 |
| **Historia delante** | **70** | **63** |

- Las manos no dan ninguna respuesta falsa ni estropean ninguna fila que el motor tenía bien.
- Fuera se mete en 0 de 50 en español y 1 de 50 en inglés («how much did haircuts go up…?»), justo en el tope del 2 %.
- La grande no acierta ninguna de las 20 filas que el motor calla.

**Propuesta:** `historia` delante del motor, la última de la fila. `gastos` se queda detrás: delante suma 2 en español y ninguna en inglés, y se mete en 2 más («overpay»).

## Delante, ¿qué les hace a las otras vetas?
De las 8,479 filas de los otros exámenes, historia tomaría 507 que hoy no toma ninguna pieza. **Ninguna que estuviera bien se estropea.** 410 pasan a bien, casi todas porque el motor las callaba y ya las ganaba detrás. En 12 vecinas contesta donde el examen pedía callar; las leí todas:
- 2 no valen: «are my remittances up…?» recibe la suma del mes. Es el mismo fallo que «go up».
- Las otras 10 contestan la suma que la frase pide, como «my sales since August».

## Lo que encontré en el motor
- «Desde enero», preguntado en febrero, da **solo enero**. Lo dice, pero no es lo pedido.
- «¿Cuánto me dejó la miel…?» y «how much did tips bring me?» buscan un gasto y contestan **C$0**.
- «Ingresos en diciembre, total» contesta lo que se **gastó**.
- «En los últimos tres meses» sin verbo de gasto da el último movimiento, no la suma.
- «¿Cuánto gasté entre enero y febrero?» compara «Gastos hormiga». Lo vi en una sonda, fuera del examen.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| El motor, bien | 44 / 48 | 45 / 39 |
| El motor, otra cosa o falso | 18 / 14 | 22 / 18 |
| El motor, callado o repregunta | 18 / 18 | 13 / 23 |
| De lo callado, aciertan las manos | 8 / 8 | 6 / 9 |
| De lo callado, acierta la grande | 2 / 3 | 0 / 0 |
| Falsos de las manos | 1 / 1 | 0 / 0 |
| Fuera, historia se mete | 1 / 1 | 0 / 1 |

Temía los periodos que cruzan el año. No fallaron.

## Lo que salió mal
**El juez sellado no conocía cuatro formas buenas del motor** («you took in X over N entries» y parecidas) y le quitaba 9 aciertos. No lo toqué: `juez2.ts` las traduce y vuelve a juzgar. Las tablas de arriba usan esa segunda cuenta. Con la primera, el motor saca 42 y 33, e historia delante 69 y 60.

## No probado
La app viva, la voz real y frases de personas reales. «Ventas»: estos libros no tienen una fuente con ese nombre. Celdas que valen cero. Escribí el examen sabiendo cómo leen las manos.

## Aparcado para la casa
Nada.

## Trabajo que sigue
Que historia calle ante «subió» o «go up», con su propio examen. En inglés pierde «what did my spending come to» y «everything I earned».

## Sellos y reproducción
Sello A: 15:10:09Z, confirmado en el remoto. Sello B: 15:10:29Z. Una sola corrida, después.
```
VETA=. REJUICIO=1 $R ../taller/medir.ts   # la primera cuenta
VER=m $R juez2.ts                         # la segunda, y dónde falla el motor
SALE=/tmp/otras.jsonl $R otras.ts         # historia delante en las otras vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
