# Modelo propuesto: el registro de intereses por deuda · duet/modelo-intereses

Propuesta en papel del frente de ontología del Círculo ❄️, el tercer modelo de los destinos ausentes en el orden de evidencia del Plan de los dos círculos: intereses, tras saldos y cambio. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

El libro conoce la tasa de la deuda y pedazos del interés sueltos: la parte de interés de un abono de préstamo, la tasa que la lectura de tarjeta mostró. Lo que no guarda es el cargo de interés por deuda como destino: cuánto cobró una deuda en un periodo, cuánto se pagó en el año y cuánto lleva costado una deuda no tienen cifra en el libro, aunque el banco las declara cada mes.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `intereses.ts`: el lector como modelo ejecutable: `leerIntereses(libro, { hoy, desde, hasta })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `intereses.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del registro de intereses, en el cubo de destino ausente, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que saldos y cambio declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya guarda el cargo de interés por deuda como destino preguntado.

## Decisiones de esta mano

- **La lectura nombra el cargo; no lo suma.** El cargo ya vive en el saldo de la deuda por su propia vía; una lectura que sumara lo contaría dos veces. Su trabajo es que la cifra se pueda preguntar, no moverla.
- **El interés devuelto no es un cargo negativo.** La cerca de monto lo deja fuera por su falta, declarado: si la casa quiere nombrar devoluciones de interés, es una versión nueva con su propia forma, no un signo en esta.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`intereses.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y sus totales salidos de las mismas lecturas que nombra, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
