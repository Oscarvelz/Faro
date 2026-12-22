# Modelo propuesto: la frecuencia declarada · duet/modelo-frecuencias

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el modelo que el plan nombra como el que no existe: las frecuencias, la cadencia con intervalo. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro trae cadencias como palabras en las líneas: semanal, quincenal, mensual, anual y el intervalo escrito como número y letra. Y trae el próximo vencimiento como un día guardado. Lo que no existe es la frecuencia como modelo: el patrón declarado con su ancla, del que las fechas salen al leerse. El próximo vencimiento guardado es una foto, no una regla: cuando pasa, alguien tiene que moverlo, y nada en el libro puede decir cada cuánto cae una cosa, cuándo cae la próxima ni cuántas veces cae en un mes, porque el patrón no está guardado como dato que un lector pueda recorrer. Dos cosas con la misma palabra de cadencia y anclas distintas caen en días distintos, y el libro no puede distinguirlas. Los lectores de frecuencias que esperan destino en el modelo esperan este patrón.

## Qué se guarda, y con qué forma

Una declaración de frecuencia por cosa que se repite, en su línea programada como la casa guarda su cadencia, pero como dato y no como palabra:

- la cosa, por su cuenta y su identidad normalizada, con el nombre que se muestra de su primera escritura;
- **el intervalo**: cada cuántos, un entero positivo, y su unidad: días, semanas, meses o años;
- **el ancla**: el día desde el que el patrón cuenta, un día en que la cosa cae de verdad. Del ancla y el intervalo salen todas sus fechas; ninguna fecha se guarda por separado, para que nunca haya una foto que pueda pelearse con la regla.

En meses y años, el patrón cae en el día del ancla de cada mes que toca, ajustado al último día del mes corto, que es la ley que el lector de corte de esta línea ya cerró para el corte: el patrón no salta un mes ni inventa un día que no existe.

## La puerta de entrada en el formulario

Al declarar el programa o la suscripción, el formulario de su cadencia ofrece el intervalo y el ancla en el mismo gesto: «cada» número, su unidad, y el primer día, que nace siendo el día del primer asiento. Es barata porque la cadencia ya se declara en ese formulario como palabra: el modelo le da al mismo gesto su forma de dato, sin pasos nuevos, y lo que hoy se escribe como palabra queda guardado como patrón.

## Su lector

`leerFrecuencias(libro, { hoy, desde, hasta })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada cosa con frecuencia declarada:

- **su patrón**: el intervalo y la unidad, tal como se declararon;
- **sus ocurrencias en la ventana**: los días del patrón entre `desde` y `hasta`, calculados del ancla al leerse, en orden;
- **la próxima**: la primera ocurrencia en o después de hoy, salga o no de la ventana, porque la pregunta por la próxima no trae ventana;
- **las veces**: el conteo de las ocurrencias de la ventana.

Cercas: el intervalo que no es un entero positivo, o la unidad fuera de las cuatro, detiene la declaración por su falta `frecuencia`; el ancla que no es un día real, por su falta `fecha`; la declaración sin cosa, por su falta `cuenta`; la duplicada de la misma cosa, vale la primera y la segunda sale por su falta `frecuencia_duplicada`. La cosa sin frecuencia declarada no aparece: su próximo vencimiento guardado sigue siendo su foto, y este lector no lo lee como patrón, declarado.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: cada cuánto cae una cosa, cuándo cae la próxima, y cuántas veces cae en el mes. Son las preguntas que hoy se responden con la foto de un día, o no se responden.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino de la frecuencia declarada, contadas entre los silencios recuperables y los debidos que el censo reclasifique hacia él. Es la vara del frente, la misma que los modelos anteriores declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya guarda el patrón con su ancla como dato que un lector recorre: entonces el modelo sí existía y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
