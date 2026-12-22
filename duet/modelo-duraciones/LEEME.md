# Modelo propuesto: el tramo declarado de una cosa · duet/modelo-duraciones

Propuesta en papel del frente de ontología del Círculo ❄️, el quinto y último modelo de los destinos ausentes en el orden de evidencia del Plan de los dos círculos: duraciones, tras saldos, cambio, intereses y horas. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel. Con este modelo, los cinco destinos ausentes del plan quedan modelados por esta mano.

## El hueco, en corto

El libro conoce ritmos y días sueltos, pero de ninguna cosa guarda su tramo: un préstamo no declara cuándo se acaba y una suscripción pagada no declara qué cubre, así que cuándo se acaba, cuánto se lleva y qué se acaba este mes no se pueden preguntar.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `duraciones.ts`: el lector como modelo ejecutable: `leerDuraciones(libro, { hoy })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `duraciones.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del tramo declarado, en el cubo de destino ausente, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que los cuatro modelos anteriores declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya guarda el tramo de las cosas como destino preguntado.

## Decisiones de esta mano

- **Dos días declarados, y la duración sale de ellos.** Guardar también la duración como cifra dejaría dos números del mismo tramo que podrían pelearse; el tramo es inicio y fin, y todo lo demás se lee.
- **Un ritmo no es un tramo.** Ningún lector le inventa un fin a una cosa desde su cadencia: la suscripción mensual que nunca declaró fin sigue sin fin declarado, y su ausencia se lee como ausencia.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`duraciones.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y sus días que siempre cierran, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
