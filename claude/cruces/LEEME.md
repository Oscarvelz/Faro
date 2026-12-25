# `cruces`: las preguntas que ninguna pieza tenía, y lo recibido en remesas

Medido contra main **1.3.1060**, con libros y frases sintéticos nuevos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen** dos piezas sin pesos, delante de la fila de hoy. Quedan **propuestas, no medidas** en Faro.

- **`recibidas.ts`** contesta cuánto me han mandado, cuándo y quién. **Escribe ella la respuesta**, sumando los ingresos del libro cuyo concepto dice remesa, giro, envío o transferencia. Ejemplo: «Este año recibiste $482 en remesas: 2 ingresos, «Remesa de mi papá»».
- **`manos.ts`** pregunta al motor por el día de paga, la cuota de las deudas, a quién le mando más y «¿tengo con qué pagar X?».

| Dentro | español: bien (de 100) | falsos | inglés: bien (de 106) | falsos |
|---|---|---|---|---|
| Motor solo | 7 | 28 | 7 | 27 |
| La fila de hoy, con vetos | 13 | 28 | 15 | 28 |
| **Con lo nuevo delante** | **100** | **0** | **106** | **0** |

Fuera se mete en 0 de 30 por idioma. Donde el motor calla, la grande no acierta ninguna de 85.

## Lo más grave que encontré
El motor contesta «¿cuánto me han mandado este año?» con «Este año **mandaste** $678». Es lo que prohíbe la ley 23, y le pasa en los dos idiomas. En español, además, no hay ninguna pregunta al motor que dé lo recibido en un mes concreto: contesta siempre el total. Por eso la pieza escribe en vez de preguntar.

## La ley 23, medida
**Si contradice la ley, la declaro y la sigo obedeciendo.** Sobre los exámenes viejos, que ya había visto, y sin correr el motor:

| El veto de remesas delante de todas las piezas | español, filas buenas que calla (de 2,314) | inglés (de 1,956) |
|---|---|---|
| Crudo | 102 | 212 |
| Solo en frases que nombran remesa, envío, giro o transferencia | 3 | 4 |

- **Crudo** calla cosas que no son remesas, como «¿cuándo me paga Odilia?», porque la señal «me pagan» es muy ancha. Donde más: `tajadas-oido` 86, `mina-oido` 43, `agenda` 28.
- **Limitado,** las 4 inglesas son dinero recibido de verdad, y ahora las contesta `recibidas`. Las 3 españolas son de «¿quién ha recibido mis envíos…?», que es dinero mandado: ahí el veto se equivoca.
- **Propongo el limitado.** Cumple el fin de la ley, que nadie lea lo recibido como gasto ni como enviado, y no calla lo ajeno. Es lo que queda montado con `recibidas` delante de todas.
- **Remesas la primera de la fila** cambia 1 fila de 7,266, y a peor: «where do remittances show up?» pasa a contestar cuánto mandé. Con `faro-mismo` delante de remesas no cambia ninguna. Propongo ese único «va antes».

## Los 14 cruces, uno a uno
| Cruce | Dónde queda resuelto |
|---|---|
| «¿cuánto ahorro al mes en promedio?» | `fila`; mis libros nuevos no tienen ahorros, así que **aquí no se volvió a medir** |
| «¿qué pasa si no pago el alquiler?» | `no-pago` |
| «¿qué día del mes me pagan?» | aquí |
| «¿cuánto pago al mes de deudas?» | aquí: dice que el libro no guarda la cuota y cuánto se debe |
| «¿a quién le mandé más?» | aquí |
| «¿tengo de dónde pagar X?» | `fila` y aquí |
| «what about X?» | se calla; pide saber de qué se hablaba antes |

## El pleno es sospechoso
100 de 100 y 106 de 106. El examen y las piezas son de la misma mano y del mismo día. Vale como prueba de que las respuestas salen con la cifra del libro. **No prueba** que entiendan a otra persona. En los exámenes viejos `recibidas` toma 67 filas, todas de dinero recibido.

## Pronóstico contra resultado
| Bien | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo | 14 / 24 | 7 / 7 |
| La fila de hoy | 20 / 30 | 13 / 15 |
| Con lo nuevo | 84 / 86 | 100 / 106 |

## Lo que salió mal
- El juez daba «otra pregunta» a negar una remesa que sí está en el libro. Lo cambié a falso antes del sello A.
- Una frase de fuera, «¿cuántas veces mandé plata…?», estaba ya en `mina-remesas`. La vi después de sellar y no la toqué.
- El medidor común se paró al correr: mi `veta.json` dice «cruces», que no es familia del oído. No llegó a escribir nada. La parte de la grande la corrí en una copia con `{"familia":"remesas"}` y traje la salida. Esa etiqueta solo elige una columna que aquí no uso.
- En la tabla de ese medidor, «con lo nuevo» sale más bajo (45 y 49), porque no sabe juzgar una respuesta escrita. La cuenta buena es la de `corre.ts`.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales, remesas en dos monedas a la vez, un libro con tarjetas o con cuotas ya pagadas, una remesa cuyo concepto no diga que lo es («Depósito de Ana»): esa no se cuenta.

## Aparcado para la casa
Nada.

## Sellos y reproducción
Sello A: 14:52:54Z, confirmado en el remoto antes de escribir las piezas. Sello B: 14:55:59Z. Una sola corrida de las piezas, después. El juez repite mi juicio a mano 56 de 56; 8 filas son respuestas que escribí o alteré yo.
```
VER=1 REPITE=1 $R corre.ts   # la cuenta, y que se repite igual
VER=1 $R veto.ts             # el veto crudo y el limitado
$R primero.ts                # remesas la primera
$R otras.ts                  # dónde hablarían en las otras vetas
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
