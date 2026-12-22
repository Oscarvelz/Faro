# Modelo propuesto: el registro de tasas del libro · duet/modelo-cambio

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el segundo modelo de los destinos ausentes, en el orden de evidencia del plan: cambio, tras saldos. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro conoce una sola tasa a la vez: el ajuste guarda la tasa corriente del córdoba con su fecha y su fuente, y la tasa nueva pisa la vieja. La disciplina de esa tasa es de la casa y es buena: trae su fecha, trae su fuente, y la tasa manual de la persona la fuente pública nunca la pisa. Lo que no existe es su historia: el día que la tasa se mueve, la de ayer deja de estar en el libro, y ningún lector puede decir a cómo estaba el dólar el día 15, ni cuánto se movió la tasa en el mes, ni reconstruir a qué tasa se valoró algo la semana pasada. Las operaciones entre monedas guardan su tasa implícita en la propia línea, entre sus dos montos, y la casa ya falló que jamás se crea una línea de diferencia cambiaria; pero esa tasa vive enterrada en la operación y no es un destino que se pueda preguntar. Los lectores de cambio que esperan destino en el modelo esperan esta historia.

## Qué se guarda, y con qué forma

Un registro de lecturas de tasa, con la misma disciplina que el ajuste ya guarda para la corriente:

- el par, tal como se declara: de qué moneda a qué moneda, y la tasa como la cotización guardada la dice (una unidad de la primera por la tasa da la segunda), sin invertirla ni encadenarla al guardar;
- el día de la lectura;
- su origen: manual, foto o la fuente pública, con la ley de la casa intacta: una lectura manual no la pisa una pública del mismo día ni de después al leerse como vigente de su día, porque la tasa de la persona manda sobre la de la fuente, como manda hoy en el ajuste.

Las lecturas se guardan todas, en orden, como las lecturas de saldo de las tarjetas: el registro es la historia, y borrar la vieja al llegar la nueva es justo el hueco que se llena.

## La puerta de entrada en el formulario

La tasa ya tiene puerta: la persona la escribe en el ajuste y la fuente pública la trae. La puerta de este modelo no es nueva: es que esa misma escritura, en vez de pisar la corriente, deje su lectura en el registro con su día y su origen. Barata porque no pide ningún gesto nuevo: pide que lo que ya se escribe no se pierda. Y una segunda puerta menor, declarada: al asentar una operación entre monedas, su tasa implícita puede dejar también su lectura, con origen declarado de operación, para que la tasa a la que la persona cambió de verdad quede preguntada y no solo enterrada.

## Su lector

`leerTasas(libro, { hoy, de, a })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por el par que se pide:

- **la vigente**: la última lectura del par con fecha en o antes de hoy, con su día y su tasa. La lectura futura no entra y no es falta.
- **la serie**: las lecturas del par hasta hoy, en su orden, para que el asiento lea la de una fecha pasada corriendo el mismo lector con ese día por hoy, y la del periodo tomando su tramo.
- **la variación**: la primera y la última de la serie y su diferencia con su signo, que es lo que la pregunta por el movimiento de la tasa pide. Con menos de dos lecturas, la variación no se compone y sale en nulo, sin inventarla.

Cercas: el lector entrega el par tal como se declaró: no invierte tasas ni las encadena, que es la ley de la casa para toda conversión. La lectura duplicada el mismo día y del mismo par y origen vale la primera y la segunda sale por su falta `tasa_duplicada`; la fecha con forma y no real, por su falta `fecha`; la tasa que no es una cifra finita y positiva, por su falta `tasa`; la lectura sin par entero, por su falta `par`. El par sin lecturas no aparece: la salida viene vacía y su ausencia se lee como ausencia.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: a cómo está el dólar hoy, a cómo estaba un día dado, y cuánto se movió en el periodo. Son las preguntas cuya respuesta hoy se pierde el día que la tasa se mueve.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del registro de tasas, contadas en el cubo de destino ausente del modelo entre los silencios recuperables y los debidos que el censo reclasifique. Es la misma vara que el modelo de saldos declaró: la vara del frente, para que ningún modelo se salve por una vara más blanda que la de su hermano. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya guarda la historia de sus tasas: entonces el destino no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
