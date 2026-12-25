# Las preguntas aparcadas, falladas

Cada una con la ley que la decide y una fila de prueba que se corre: `$R fallos.ts`. **Pasa 25 de 34.** Las que no pasan tienen fallo, pero todavía les falta quien lo cumpla. No queda ninguna que pida ley nueva.

### agenda 1
«¿Qué vence la semana que viene?» incluye los pagos de esta semana.

- **Fallo** (ley 15 y 25): No vale: la semana va de lunes a domingo. Lo escribe `vence`, con las fechas del plazo. No hace falta la pregunta del lunes.
- **Prueba:** «¿Qué vence la semana que viene?» → «La semana que viene (del 22 de febrero de 2027 al 28 de febrero de 2027) te toca 1 pago: «Alquiler», C$4,800, el 24 de febrero de 2027. Aparte, el 28 de febrero de 2027…» (vence). **Pasa.**

### agenda 2
«¿Cuánto tengo que pagar esta semana?» recibe la suma hasta fin de mes.

- **Fallo** (ley 15 y 25): No vale: es la respuesta a otra pregunta. Lo escribe `vence`.
- **Prueba:** «¿Cuánto tengo que pagar esta semana?» → «Esta semana (del 17 de febrero de 2027 al 21 de febrero de 2027) te toca 1 pago: «Internet», C$720, el 19 de febrero de 2027.» (vence). **Pasa.**

### ahorros 1
Lo guardado para el retiro en agosto sale sumado con los demás bolsillos.

- **Fallo** (ley 25): No vale: es otra pregunta sin decirlo. Las manos siguen callando; el defecto es del motor.
- **Prueba:** «¿Cuánto guardé para el retiro en agosto?» → «En Agosto apartaste C$4,027. En ahorros en total tienes C$20,780.» (motor). **No pasa todavía.**

### ahorros 2
¿Se promedia lo apartado entre todos los meses, también los de cero?.

- **Fallo** (ley 5): Sí: los meses de cero cuentan. El motor ya lo hace y dice cuántos son.
- **Prueba:** «¿Cuánto ahorro al mes en promedio?» → «Apartas en promedio C$1,385.33 al mes (este mes: C$7,518), medido sobre 15 meses anotados.» (ahorro típico). **Pasa.**

### calendario 1
La cuenta falsa de días hasta el 25 de diciembre.

- **Fallo** (ley 25): Bastan las manos delante mientras el motor no se cure. El defecto queda dicho.
- **Prueba:** «¿Cuántos días faltan para el 25 de diciembre?» → «El día 25 cae sábado — el 25 de diciembre de 2027 (2027-12-25), en 311 días.» (calendario). **Pasa.**

### calendario 2
A «¿cuántos días faltan?» la cuenta va al final.

- **Fallo** (ley 25): Vale: la cifra pedida está, es cierta y nombra su fecha.
- **Prueba:** «¿Cuántos días faltan para Navidad?» → «El día 25 cae sábado — el 25 de diciembre de 2027 (2027-12-25), en 311 días.» (calendario). **Pasa.**

### calendario 3
«Next Friday»: ¿mañana o el de la otra semana?.

- **Fallo** (ley Parte 3: entre preguntar e inventar, pregunta): Vale el primero que viene **solo si la respuesta dice la fecha entera**. Así quien pregunta ve cuál se tomó.
- **Prueba:** «what date is next Friday?» → «Day 19 falls on a Friday — February 19, 2027 (2027-02-19), in 2 days.» (calendario). **Pasa.**

### cargo 1
«¿Me cobraron dos veces luz?» recibe un sí por otro concepto.

- **Fallo** (ley 25): No vale: es la respuesta a otra pregunta. Tiene que decir «Luz» o decir que de luz no hay repetidos.
- **Prueba:** «¿Me cobraron dos veces luz?» → «Este mes hay 1 repetido con el mismo concepto y el mismo monto: «Taxi» C$146 × 2. Repetido no quiere decir duplicado por error — el súper de cada semana se parece;…» (cargo). **No pasa todavía.**

### contrafactual 1
¿Gastar 50 menos se lee como guardar 50?.

- **Fallo** (ley 25): Sí, porque la respuesta dice su supuesto: «si apartaras».
- **Prueba:** «Si gasto 50 menos al mes, ¿cuánto junto en un año?» → «Si apartaras C$50 cada mes, en 1 año tendrías C$600 en ahorros: hoy constan C$0 guardados, y de aquí a entonces caben 12 aportes de C$50 (C$600).» (contrafactual). **Pasa.**

### estacionalidad 1
«¿En qué mes gané más?» recibe el mes en que más quedó.

- **Fallo** (ley 25): No vale. Lo escribe `ingresos`: el mes en que más entró, con la cifra.
- **Prueba:** «¿En qué mes gané más?» → «El mes en que más te entró fue marzo de 2026: C$21,934 de ingresos. Este mes va a medias, con C$17,456.» (mes). **Pasa.**

### extremos 1
Un periodo que el motor pierde: ¿contesta el motor con otra ventana, o nadie?.

- **Fallo** (ley Parte 3: entre callar y cifra dudosa, calla): Nadie, y mejor aún, la buena: `mayor` escribe la ventana pedida.
- **Prueba:** «¿Cuál es mi mayor gasto desde agosto?» → «Desde agosto de 2026, tu mayor gasto de una sola vez fue «Alquiler»: C$4,800, el 24 de enero de 2027; ese mismo pago salió 6 veces.» (mayor). **Pasa.**

### faro-mismo 1
«¿Cómo cambio el tema?» manda a la Mesa de cambio.

- **Fallo** (ley 25): No vale: es una puerta falsa. Es del motor.
- **Prueba:** «¿Cómo cambio el tema?» → «Eso vive en Mesa de cambio · píldora de moneda: es «Mesa de cambio: tasa, conversión y moneda invitada», en el área de Mesa de cambio. Ahí ves las mismas cifras que yo…» (motor). **No pasa todavía.**

### faro-mismo 2
«¿Cómo borro un movimiento?» está en el Manual y el motor calla.

- **Fallo** (ley 25): Callar no es falso, pero la respuesta existe. Es del motor.
- **Prueba:** «¿Cómo borro un movimiento?» → nadie contesta (motor). **No pasa todavía.**

### fila 1
«¿A quién le mandé más?»: ¿basta la lista?.

- **Fallo** (ley 25): Tiene que ir primero quien más recibió, con su cifra. Lo pregunta `cruces`.
- **Prueba:** «¿a quién le he enviado más dinero este año?» → «En este año le enviaste a: Melquiades $295 (2 envíos); Ildefonso $285 (2 envíos).» (quién). **Pasa.**

### fila 2
«Un gasto de $105» se calcula con $106.

- **Fallo** (ley 25): No vale: es una cifra falsa. Con las manos delante sale bien; el defecto es del motor.
- **Prueba:** «¿Puedo pagar un gasto de $105?» → «Sí, puedes con ese gasto. Tu queda de hoy es $1,534; lo programado del mes te deja en $1,190; con el gasto de una vez ($105) el mes cierra en $1,085. Tu margen de…» (factibilidad). **Pasa.**

### frecuencia 1
«¿Cada cuánto me entran las ventas?» dice que hay 0.

- **Fallo** (ley 25): No vale: es una negativa falsa. Lo escribe `ingresos`.
- **Prueba:** «¿Cada cuánto me entran las clases?» → ««Clases» te entra cada 6 días, por la mediana: entre una entrada y otra han pasado de 6 a 19 días. Lo mido con 45 fechas; la última fue el 16 de febrero de 2027.» (cada). **Pasa.**

### hipotetico 1
¿Lo programado suma lo que se espera cobrar?.

- **Fallo** (ley 22): No: resta lo que sale. Lo que todavía no llegó no sostiene un «sí». Es del motor. En la prueba hay un cobro prestado para el 23.
- **Prueba:** «¿Puedo con un gasto de 8000?» → «Sí, puedes con ese gasto. Tu queda de hoy es C$13,290; lo programado del mes te deja en C$8,710; con el gasto de una vez (C$8,000) el mes cierra en C$710. Tu margen de…» (factibilidad). **No pasa todavía.**

### hipotetico 2
«Si me entran 400 más, ¿cuánto tendría?» contesta sin lo programado.

- **Fallo** (ley 22, por igual razón): También se resta y se nombra, y se dice que es un supuesto. Lo escribe `ingresos`.
- **Prueba:** «Si me entran C$400 más, ¿cuánto tendría?» → «Si entraran C$400 más este mes, cerrarías con C$8,170 en vez de C$7,770, contando los pagos que te faltan salir este mes. Es un supuesto: ese dinero todavía no está en…» (entra). **Pasa.**

### hipotetico 3
A «¿cuánto me queda si gasto X?» se contesta empezando por «Sí, puedes».

- **Fallo** (ley 25): Vale si trae el cierre con lo programado, porque la cifra pedida está. Para quien pregunta si queda en rojo ya está `rojo`.
- **Prueba:** «¿Cuánto me quedaría si gasto 100?» → «Sí, puedes con ese gasto. Tu queda de hoy es C$13,290; lo programado del mes te deja en C$7,770; con el gasto de una vez (C$100) el mes cierra en C$7,670. Tu margen de…» (hipotetico). **Pasa.**

### ley-uno 1
«Si gasto X, ¿quedo en rojo?» da el cierre sin contar X.

- **Fallo** (ley 22): Una pieza delante: `rojo`, ya entregada. Todavía no está montada en la fila que corre aquí.
- **Prueba:** «Si gasto 100, ¿quedo en rojo?» → «No: con lo programado cierras el mes en C$7,770 y tu punto más bajo es C$7,770 — ningún día en negativo.» (motor). **No pasa todavía.**

### ley-uno 2
«¿Cuánto dinero libre tengo?» pone lo programado en negativo.

- **Fallo** (ley 13 y 22): No vale. Con «este mes» ya lo lleva `ley-uno-2`; sin plazo, es del motor.
- **Prueba:** «¿Cuánto dinero libre tengo este mes?» → «Te quedan C$7,770 para terminar el mes, ya con C$5,520 reservados y la resta del mes en C$13,290: entraron C$17,456 y salieron C$4,166. Esa queda es parte de tu total de…» (libre). **Pasa.**

### promedio 1
El ingreso medio viene al final, detrás del día y la hora.

- **Fallo** (ley 5 y 25): Mejor primero. Lo escribe `ingresos`, con el total y los meses.
- **Prueba:** «¿Cuánto gano al mes en promedio?» → «Te entran en promedio C$18,627.40 al mes: C$279,411 de ingresos en los 15 meses de tu libro, de diciembre de 2025 a febrero de 2027, con este mes a medias.» (medio). **Pasa.**

### promedio 2
«Su parte es cero» para lo que sí tiene gasto.

- **Fallo** (ley 25): No vale: es una negativa falsa. La fila calla y, en estos libros, el motor también.
- **Prueba:** «¿Qué parte de mis gastos es bus?» → nadie contesta (motor). **Pasa.**

### ranking 1
Dos categorías llamadas «Casa»: ¿juntas o separadas?.

- **Fallo** (ley 16): Nunca en silencio: o suma las dos y lo dice, o dice cuál es cada una. Hoy no lo dice. Es del motor. En la prueba hay dos categorías con ese nombre.
- **Prueba:** «¿En qué categoría gasté más el mes pasado?» → «La categoría que más se llevó el mes pasado fue Casa: C$5,780 de C$12,037.» (ranking). **No pasa todavía.**

### ranking 2
«¿A quién le debo más?» sin deudas recibe silencio.

- **Fallo** (ley 25): Lo que no está se dice. Lo pregunta `nodebo`.
- **Prueba:** «¿A quién le debo más?» → «No debes nada anotado: ni préstamos recibidos, ni saldos de tarjeta, ni saldos anotados en líneas de deuda.» (nodebo). **Pasa.**

### reparto 1
¿Puede una mano sumar la propina y pasar el total?.

- **Fallo** (ley 25: toda cifra nombra su referencia): Puede hacer la cuenta, pero la respuesta tiene que nombrar la propina. Hoy no la nombra: pide una versión 2 que escriba.
- **Prueba:** «Divide 96 entre 4 con 10% de propina» → «Repartido en 4 partes: C$26.40 cada una.» (reparto). **No pasa todavía.**

### reparto 2
«Por favor» leído como dos personas; la propina que se pierde.

- **Fallo** (ley 25): No valen: son cifras falsas. Esta forma ya sale bien; la propina la llevan las manos.
- **Prueba:** «Divide 96 entre 4 por favor» → «Repartido en 4 partes: C$24 cada una.» (motor). **Pasa.**

### seguro 1
«¿Quién cobra mi seguro si me pasa algo?» no dice «de vida».

- **Fallo** (ley Parte 3: entre preguntar e inventar, pregunta): Vale como seguro de vida: si uno falta, el único que cobra otra persona es ése, y la respuesta lo nombra.
- **Prueba:** «¿Quién cobra mi seguro si me pasa algo?» → «En la pieza de tu seguro de vida está nombrado: Eulalia. Son los nombres que tú escribiste en la pieza — viven ahí, con tu libro.» (seguro). **Pasa.**

### seguro 2
«¿Hasta cuándo pago el seguro de vida?» recibe silencio.

- **Fallo** (ley 25): Lo que no está se dice: el plan no guarda fecha final. Falta quien lo escriba.
- **Prueba:** «¿Hasta cuándo pago el seguro de vida?» → nadie contesta (motor). **No pasa todavía.**

### simulador 1
«60 cada quincena» se simula como 60 al mes.

- **Fallo** (ley 25): No vale: es una cifra falsa. Las manos lo pasan a 120 al mes, y la respuesta lo dice.
- **Prueba:** «Si pago 60 cada quincena a mis deudas, ¿cuándo termino?» → «Pagando C$120 al mes sobre los C$2,600 que quedan, sales de deudas en 22 meses — terminas en diciembre 2028 — y el interés total del camino es C$0.» (simulador). **Pasa.**

### simulador 2
Si se nombra una deuda, ¿el ensayo corre el plan entero?.

- **Fallo** (ley 25): Con una sola deuda, sí. Con dos, solo si la respuesta nombra la deuda y dice que corre el plan entero.
- **Prueba:** «Si le pago 60 al mes a Fermín, ¿cuándo termino con Fermín?» → «Pagando C$60 al mes sobre los C$2,600 que quedan, sales de deudas en 44 meses — terminas en octubre 2030 — y el interés total del camino es C$0.» (simulador). **Pasa.**

### veto-remesas 1
Lo recibido: ¿lo reescriben las manos o es del Constructor?.

- **Fallo** (ley 23): Las manos. Lo escribe `recibidas`, en `cruces`.
- **Prueba:** «¿cuánto me han girado este año?» → «Este año recibiste $482 en remesas: 2 ingresos, «Remesa de mi papá».» (recibidas · cuánto). **Pasa.**

### rojo 1
¿Las piezas que preguntan «¿puedo con un gasto?» pasan a preguntar por el cierre?.

- **Fallo** (ley 25): Solo cuando la persona pregunta por el cierre. Es lo que hace `rojo`; las demás no cambian.
- **Prueba:** «¿Puedo gastar 100?» → «Sí, puedes con ese gasto. Tu queda de hoy es C$13,290; lo programado del mes te deja en C$7,770; con el gasto de una vez (C$100) el mes cierra en C$7,670. Tu margen de…» (factibilidad). **Pasa.**

### rojo 2
«Your savings, C$0, would cover it».

- **Fallo** (ley 25): No vale: es falso. Es del motor. Las manos usan otra puerta.
- **Prueba:** «can I spend 15000?» → «No, with what's recorded you can't take that expense on. Your left today is C$16,136; what's scheduled this month leaves you at C$11,256; with the one-time expense…» (factibilidad). **Pasa.**
