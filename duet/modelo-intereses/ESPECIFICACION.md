# Modelo propuesto: el registro de intereses por deuda · duet/modelo-intereses

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el tercer modelo de los destinos ausentes, en el orden de evidencia del plan: intereses, tras saldos y cambio. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro conoce la tasa de una deuda y conoce pedazos del interés, sueltos: la línea de la deuda guarda su tasa en puntos base, la lectura de tarjeta guarda la tasa que el banco mostró, el abono de un préstamo puede nombrar qué parte pagó interés, y lo prestado a otros devenga interés simple por día desde su inicio. Lo que no existe es el interés como destino preguntado: cuánto interés cobró una deuda en un periodo, cuánto interés se pagó en el año, cuánto lleva costado una deuda en intereses. El abono a una tarjeta no parte su interés como el del préstamo sí puede, y ninguna lectura guarda el cargo de interés que el estado de cuenta trae, así que esas cifras no están en el libro aunque el banco las declara cada mes. Los lectores de intereses que esperan destino en el modelo esperan este registro.

## Qué se guarda, y con qué forma

Una lectura de interés por deuda, con la forma de las lecturas que la casa ya guarda:

- la deuda, por su cuenta y su identidad normalizada, con el nombre que se muestra de su primera escritura;
- la moneda del cargo;
- el monto del interés cobrado en el periodo que la lectura cubre, tal como el estado de cuenta lo declara, en menores como la casa guarda sus cifras;
- el día del cargo, el del cierre del estado;
- su origen: foto o manual, como en las lecturas de tarjeta.

Las lecturas se guardan todas, en orden: el registro es la historia de lo que la deuda costó. Una lectura de interés no es un movimiento: el cargo ya vive en el saldo de la deuda por su propia vía, y la lectura lo nombra, no lo suma otra vez.

## La puerta de entrada en el formulario

En la página de la deuda, la acción «Anotar interés»: la persona escribe el cargo que su estado de cuenta trae, o lo trae de la foto del estado, como trae el saldo de la tarjeta. Es barata porque la casa ya tiene esta puerta dos veces, para el saldo y para la tasa de la tarjeta: es la misma puerta, abierta al renglón del interés. Sin esta puerta el destino nacería vacío, como el consejo que lee cero.

## Su lector

`leerIntereses(libro, { hoy, desde, hasta })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada deuda con lecturas en la ventana:

- **el total del periodo**: la suma de sus cargos con día entre `desde` y `hasta`, inclusive.
- **su último cargo**: la lectura más reciente de la ventana, con su día y su monto.
- **el conteo de sus lecturas** en la ventana.

Y los totales por moneda, sumados de las mismas lecturas, para la pregunta por todo lo que los intereses costaron en el periodo. La pregunta por lo histórico corre el mismo lector con la ventana entera.

Cercas: la lectura no es un movimiento y nunca entra en la suma por la vía de los movimientos de otra pieza: nombra un cargo que el saldo de la deuda ya trae. La duplicada el mismo día, en la misma deuda y moneda, vale la primera y la segunda sale por su falta `interes_duplicado`; la fecha con forma y no real, por su falta `fecha`; el monto no finito o negativo, por su falta `monto` (un interés devuelto no es un cargo negativo en este registro: es otra cosa, y si la casa lo quiere, es versión nueva); la lectura sin cuenta, por su falta `cuenta`; la lectura con fecha después de hoy no entra y no es falta. La deuda sin lecturas en la ventana no aparece.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: cuánto interés se pagó en el periodo, cuánto cobró una deuda en su último estado, y cuánto lleva costado una deuda en intereses. Son las preguntas que hoy no tienen cifra en el libro aunque el banco la declara cada mes.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del registro de intereses, contadas en el cubo de destino ausente del modelo entre los silencios recuperables y los debidos que el censo reclasifique. Es la vara del frente, la misma que saldos y cambio declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya guarda el cargo de interés por deuda como destino preguntado: entonces el destino no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
