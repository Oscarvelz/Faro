# Modelo propuesto: el registro de horas por trabajo · duet/modelo-horas

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el cuarto modelo de los destinos ausentes, en el orden de evidencia del plan: horas, tras saldos, cambio e intereses. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro vive en días: cada línea trae su fecha, sus días de inicio y de asiento, y las horas que conoce son de ajustes, la hora de nacimiento del resumen y los plazos de espera. Ninguna línea guarda horas de trabajo ni el tiempo que un ingreso costó. Por eso el libro no puede decir cuántas horas se trabajaron en una semana, ni a cómo sale la hora en un trabajo, aunque el ingreso sí está asentado: le falta el otro número de la división, y sin él la pregunta cae en silencio o se responde con el ingreso solo, que no es lo que se preguntó. Los lectores de horas que esperan destino en el modelo esperan este registro. Las duraciones son otro destino, el que sigue en el orden del plan: este modelo guarda horas asentadas, no tramos entre dos días.

## Qué se guarda, y con qué forma

Un asiento de horas por trabajo, en la línea misma como la casa asienta lo demás:

- el trabajo, por su cuenta y su identidad normalizada, con el nombre que se muestra de su primera escritura: el mismo nombre al que el ingreso de ese trabajo se asienta, para que las dos cifras se encuentren;
- el día del asiento;
- las horas, como cantidad que puede traer fracción (siete y media es una jornada real), guardadas como la casa guarda sus cantidades;
- su nota, si la trae, como las demás líneas.

El asiento de horas no es un movimiento de dinero: no suma ni resta en ningún saldo, y ninguna pieza de dinero lo cuenta por su vía. Dos asientos el mismo día en el mismo trabajo no son duplicado: son dos ratos, y se suman. Esta es una diferencia declarada con las lecturas de los modelos hermanos, donde el mismo día dos veces es duplicado: aquí el día no identifica el asiento, lo ubica.

## La puerta de entrada en el formulario

Al asentar el ingreso de un trabajo, el formulario ofrece el campo de horas de ese ingreso, y la página del trabajo ofrece «Anotar horas» para los ratos sin ingreso el mismo día. Es barata porque vive donde el ingreso ya se asienta: la persona que dice cuánto ganó puede decir en el mismo gesto cuánto le tomó, y el asiento nace atado al trabajo sin pasos nuevos.

## Su lector

`leerHoras(libro, { hoy, desde, hasta })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada trabajo con horas en la ventana:

- **el total de horas** del periodo, sumado de sus asientos;
- **los días con horas** y el conteo de asientos;
- **el ingreso por hora**: el ingreso de ese trabajo en la misma ventana, por la ley de signos de la casa, dividido entre sus horas, solo cuando los dos números existen en la ventana y en una sola moneda; si falta uno de los dos, o el ingreso viene en dos monedas que el lector no convierte, sale en nulo y no se inventa. El lector no trae ingresos de otra ventana para completar la división: la cifra es del periodo que se pidió o no es.

Cercas: las horas que no son una cifra finita y positiva salen por su falta `horas`; la fecha con forma y no real, por su falta `fecha`; el asiento sin trabajo, por su falta `cuenta`; el asiento con fecha después de hoy no entra y no es falta. El trabajo sin horas en la ventana no aparece, aunque tenga ingresos: para él el destino sigue sin existir, y su ingreso solo no finge la división.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: cuántas horas se trabajaron en el periodo, a cómo sale la hora en un trabajo, y cuántas horas lleva un trabajo en el mes. Son las preguntas cuyo segundo número el libro no guarda hoy en ninguna parte.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del registro de horas, contadas en el cubo de destino ausente del modelo entre los silencios recuperables y los debidos que el censo reclasifique. Es la vara del frente, la misma que saldos, cambio e intereses declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya guarda las horas de un trabajo como destino preguntado: entonces el destino no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
