# Especificación: el banco adverso del banco de consejos · duet/consejos-banco-adverso

Este banco ataca las cercas de los cinco consejos deterministas del Asesor, cuya especificación cerrada vive en `duet/consejos-banco` (en su v1.1, con su banco de 21 casos). No es la pieza de los consejos ni la construcción del parque: es el banco que prepara su salida, en la misma forma que los bancos adversos de los módulos y de las dos fuentes. El parque sigue esperando la llegada del paquete de integridad; este banco no lo levanta.

Cada caso trae la entrada entera y la salida esperada, fijada a mano contra la especificación cerrada antes de correr nada. Los ataques no buscan el uso normal, que el banco cerrado ya fija: buscan los bordes donde una cerca puede leerse de dos maneras, el orden que la salida promete y el dato que falta disfrazado de dato. Las faltas se fijan por su dato y su índice dentro de su propia lista; el texto no se fija.

## Las familias

- `borde_del_cruce`: el día del cruce del saldo negativo. Los compromisos desordenados se suman en orden de fecha, no en el orden en que la liquidez los entregó; el libre en cero exacto no dispara, porque la cerca es menor que cero; y el saldo ya negativo con compromisos trae las dos señales a la vez, el cruce en el primer compromiso y `yaNegativo` verdadero, donde la especificación solo nombraba el caso sin compromisos y este banco fija la lectura entera.
- `porcentaje_ausente`: la categoría pasada con tope cero, cuya salida del presupuesto trae el porcentaje en nulo. El consejo dispara con el porcentaje en nulo y el exceso entero.
- `ritmo_exacto`: la meta que lleva ahorrado exactamente lo que el ritmo recto pide hoy. Al ritmo exacto no hay atraso; el caso ataca el redondeo del esperado con cifras que caen enteras, para que el borde sea la igualdad y no la fracción.
- `vencida_que_no_es`: la meta vencida y cumplida a la vez. La cerca de la cumplida manda sobre la de la vencida: no dispara.
- `dato_que_no_es`: el cobro duplicado cuya primera línea no nombra cuenta. El consejo nombra el cobro desde esa línea, con su monto en absoluto y su fecha, y la cuenta sale como la línea la trae, sin inventar una.
- `orden_por_sujeto`: dos duplicados entregados al revés del orden de salida. Dentro del tipo, la salida ordena por la primera línea del hallazgo, no por el orden de llegada.
- `borde_de_cinco`: la tarjeta con el corte a cinco días dispara y la de seis no, en el mismo caso, cada una con su saldo.
- `faltas_en_su_orden`: tres datos injuzgables, uno por familia con falta. Cada uno sale por su falta con su índice dentro de su propia lista, y las faltas salen en el orden en que la cuenta las juzga: la meta, el hallazgo y la tarjeta.

## Lo que el banco fija

10 casos en `casos.ts`. `verificar.ts` comprueba solo la consistencia interna de cada esperado contra las identidades de la especificación cerrada (los conteos contra los consejos, el orden canónico y por sujeto, el libre como saldo menos comprometido, el exceso, el atraso, el cobro nombrado desde su primera línea, los días del corte dentro de la cerca, cada falta en su lista): no corre la cuenta de referencia del banco cerrado ni pieza alguna. Correr este banco contra la cuenta cerrada cuenta como medición y corre donde el comandante declare; la corrida de casa del constructor vale como sonda y se declara como sonda.
