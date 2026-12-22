# Modelo propuesto: el tramo declarado de una cosa · duet/modelo-duraciones

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el quinto y último modelo de los destinos ausentes, en el orden de evidencia del plan: duraciones, tras saldos, cambio, intereses y horas. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro conoce ritmos y días sueltos: la cadencia de lo que se repite, el día de inicio de una línea, el próximo vencimiento, los plazos de los ajustes. Lo que no guarda de ninguna cosa es su tramo: desde cuándo hasta cuándo dura. Un préstamo no declara cuándo se acaba, una suscripción pagada por adelantado no declara qué cubre, y un plan no declara su fin. Por eso el libro no puede decir cuándo se acaba el préstamo, ni cuánto tiempo se lleva pagando una cosa, ni qué se acaba este mes: el fin no está en ninguna parte, y lo que no está no se puede preguntar. Los lectores de duraciones que esperan destino en el modelo esperan este tramo.

## Qué se guarda, y con qué forma

Una declaración de tramo por cosa, en una línea del libro como la casa declara lo demás:

- la cosa, por su cuenta y su identidad normalizada, con el nombre que se muestra de su primera escritura: la misma identidad a la que sus movimientos se asientan, para que el tramo y la cosa se encuentren;
- el día de inicio, en su fecha;
- el día de fin, en su campo propio de plazo, como el lector de metas ya guarda el límite de la meta: dos días declarados, y la duración sale de ellos sin guardarla por separado, para que nunca haya dos cifras del mismo tramo que puedan pelearse.

La declaración no es un movimiento: no suma ni resta en ningún saldo. Si el tramo cambia, se edita la declaración, como se edita lo demás; no se apila otra encima, y la duplicada se nombra.

## La puerta de entrada en el formulario

Al declarar el préstamo, la suscripción o el plan, el formulario ofrece el campo «¿hasta cuándo?», que se puede dejar vacío: el tramo es una declaración, no un requisito, y la cosa sin tramo sigue siendo la cosa de siempre. Y la página de la cosa ofrece «Anotar duración» para el tramo que se declara después. Es barata porque vive en el mismo gesto que ya declara la cosa, y porque nace opcional: nadie paga el campo por las cosas que no lo necesitan.

## Su lector

`leerDuraciones(libro, { hoy })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada cosa con tramo declarado:

- **su inicio y su fin**, tal como se declararon;
- **los días del tramo**, de inicio a fin;
- **los transcurridos** a hoy: cero si el tramo no ha empezado, los del tramo si ya venció, y los que van si está en curso;
- **los restantes**: los que faltan para el fin, en cero si ya venció;
- **su estado**: por empezar, en curso o vencida, leído de los mismos días sin otra regla.

Cercas: el fin debe ser posterior al inicio, que es la misma ley que el banco de consejos declara para la meta: si no lo es, la declaración no entra y sale por su falta `plazo`; la fecha con forma y no real, en el inicio o en el fin, sale por su falta `fecha`; la declaración sin cosa, por su falta `cuenta`; la duplicada de la misma cosa vale la primera y la segunda sale por su falta `duracion_duplicada`. La cosa sin tramo no aparece: para ella el destino sigue sin existir, y ningún lector le inventa un fin desde su cadencia, porque un ritmo no es un tramo.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: cuándo se acaba una cosa, cuánto tiempo se lleva en ella, y cuánto le falta. Son las preguntas cuyo segundo día el libro no guarda hoy en ninguna parte.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del tramo declarado, contadas en el cubo de destino ausente del modelo entre los silencios recuperables y los debidos que el censo reclasifique. Es la vara del frente, la misma que los cuatro modelos anteriores declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya guarda el tramo de las cosas como destino preguntado: entonces el destino no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
