# `fila`: todas las piezas juntas, con vetos en las fronteras

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen los vetos** (`fronteras.ts`) y, con ellos, la fila entera (`pieza.ts`): 17 piezas delante del motor y 3 detrás. Queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

| La fila entera, bien en lo de dentro | español (90) | inglés (94) |
|---|---|---|
| Motor solo | 24 | 22 |
| Piezas juntas, sin vetos | 49 | 62 |
| **Piezas juntas, con vetos** | **66** | **75** |

| Respuestas malas | español | inglés |
|---|---|---|
| Motor solo: falsas + de otra pregunta | 5 + 28 | 0 + 34 |
| Sin vetos | 6 + 19 | 2 + 14 |
| **Con vetos** | **1 + 8** | **0 + 8** |
| Se meten donde hay que callar, sin vetos | 4 de 62 | 6 de 58 |
| **Se meten, con vetos** | **0 de 62** | **4 de 58** |

- Los vetos no apagan ningún acierto en ningún idioma.
- **Estas cifras son bajas a propósito.** El examen solo pregunta en las fronteras, donde las piezas se confunden. No es la media de la fila.
- Donde el motor calla, la cabeza grande sola no acierta ninguna: 62 callada y 4 de otra pregunta, de 66.

## Qué hay dentro
- **Vetos:** promedio no toma lo que habla de ahorrar; contrafactual no toma «¿qué pasa si no pago X?»; agenda no toma «¿qué día me pagan?» ni lo de deudas; cargo no toma un monto suelto ni «¿tengo de dónde pagar X?»; nadie toma «ya pagué X»; detrás del motor nadie convierte lo recibido en gastado.
- **Dos preguntas que no tenían dueña:** cuánto ahorro en un mes típico (motor solo 10 de 28, con la pieza 28 de 28) y «¿tengo de dónde pagar X?» (0 de 24 → 22 de 24). La segunda cumple la ley 1.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 38 / 34 | 24 / 22 |
| Sin vetos, bien | 54 / 52 | 49 / 62 |
| Con vetos, bien | 66 / 63 | 66 / 75 |
| Falsos sin vetos | 6 / 4 | 6 / 2 |
| Falsos con vetos | 3 / 3 | 1 / 0 |
| Se meten sin vetos | 16 / 14 | 4 / 6 |
| Se meten con vetos | 4 / 5 | 0 / 4 |

Me equivoqué mucho en dos cosas: creí que el motor solo sabía más, y que las piezas se metían más de lo que se meten.

## Lo que salió mal
- **Dos cruces nuevos que los vetos no paran,** los dos en inglés, 2 filas cada uno. «What day of the month does my pay come in?» lo toma promedio y contesta cuánto gano por día. «Total remittances in my name» lo toma remesas como enviado.
- **«¿A quién le mandé más?» casi no mejora:** 12 de 28. En la mirada de conjunto conté como error que remesas perdiera «the most». Aquí lo doy por bueno si la lista sale completa, porque trae la respuesta, aunque no la dice.
- **Remesas recibidas en el libro que sí las tiene:** 0 de 4. Los vetos evitan que se conviertan en gasto, pero nadie las contesta.
- Siguen mudas o mal: «si ya no gasto en X, ¿cuánto me queda libre?», «de todo lo que gasto, ¿qué parte es X?» y «¿a quién le cobro este mes?».
- `cruce.ts` cazó una frase del examen en mi material, antes del sello B. La cambié. Era una vecina que ya salía bien, y no toqué ningún veto por ella.

## El motor
- **Suma el «un».** A «¿puedo pagar un gasto de $105?» calcula con $106. La fila hereda ese falso en una fila del examen.
- **Hay formas en que no resta lo programado** cuando contesta solo: «¿me alcanza para una compra de $105?» dice que sobran $245, sin descontar los $90 que faltan por salir. Es la siguiente veta.

## No probado
La app viva, el teléfono, la voz real, frases de personas reales, una conversación con varias piezas por turnos, y el tiempo que tarda la fila. El examen lo escribí yo, conociendo los cruces que buscaba. Sello A subido y leído del remoto antes de escribir los vetos, pero eso no me quita conocer mis propias frases.

## Aparcado para la casa
> **Pregunta 1.** «¿A quién le mandé más?» ¿basta con la lista completa de a quién y cuánto, o tiene que decir el nombre?

> **Pregunta 2.** «¿Puedo pagar un gasto de $105?» calcula con $106 porque cuenta el «un». ¿Entra en los frentes del Constructor?

## Trabajo que sigue
La corrida contra el banco de la casa. Una versión 2, con material nuevo, para los dos cruces en inglés, lo recibido en remesas y «¿a quién le mandé más?».

## Sellos y reproducción
Sello A: 14:25:26Z. Sello B: 14:27:13Z. Una sola corrida, después. El juez repite mi juicio a mano 63 de 63; 25 filas son respuestas que escribí o alteré yo.
```
$R todo.ts          # la cuenta de la fila entera
VER=1 $R todo.ts    # fila por fila, lo que cambia y lo que sigue mal
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
