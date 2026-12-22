# Modelo propuesto: la meta con plazo · duet/modelo-metas-plazo

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Cerrados los cinco destinos ausentes, es el modelo de la zona débil que el plan nombra en seguida: las metas con plazo. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

La meta en el libro real es una línea, y su blanco vive en ella: la cifra a la que quiere llegar, en su moneda, con su fallo firmado. Lo que la línea de la meta no trae es el plazo: para cuándo. Una meta sabe cuánto y no sabe cuándo, así que el libro no puede decir si se va a llegar a tiempo, ni cuánto hay que apartar al día, ni qué metas vencen este mes: el ritmo de una meta sin plazo no existe, porque el ritmo es la distancia partida por los días y falta el segundo día. Las piezas de la casa que leen metas para el consejo cargan el ritmo con el plazo que la declaración les pasa desde fuera; el libro mismo no lo guarda, y lo que no se guarda no se puede preguntar dos veces con la misma respuesta.

## Qué se guarda, y con qué forma

Un campo más en la línea de la meta, junto a su blanco:

- el día del plazo, en el campo de plazo de la línea, la forma que el lector de metas de esta línea ya declara: el día para el que el blanco debe estar apartado.

Nada más se guarda: el apartado sale de los apartados que la nombran, el inicio sale de la fecha de la línea, y el ritmo sale de los dos días y las dos cifras sin guardarlo por separado, para que nunca haya una cifra del ritmo que pueda pelearse con las que la componen. La meta sin plazo sigue siendo la meta de siempre: el campo es una declaración, no un requisito, y la casa ya falló que la meta sin blanco no dice distancia; la sin plazo no dice ritmo, y las dos ausencias se leen como ausencias.

## La puerta de entrada en el formulario

En el formulario de la meta, el campo «¿para cuándo?» junto al del blanco, que se puede dejar vacío. Es barata porque la meta ya se declara en ese formulario con su cifra: el día entra en el mismo gesto, y la página de la meta lo ofrece después para la meta que nació sin él.

## Su lector

`leerMetasConPlazo(libro, { hoy })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada meta con plazo declarado:

- **su blanco y su apartado**, el apartado sumado de las líneas que la nombran, por la ley de signos de la casa;
- **lo que le falta**, el blanco menos el apartado, en cero si ya pasó;
- **los días que quedan** hasta el plazo, en cero si ya venció;
- **el ritmo diario que necesita**: lo que le falta partido por los días que quedan, en nulo si ya venció sin cumplir, porque de una meta vencida no se deriva un ritmo, se lee su estado;
- **su estado**: cumplida si el apartado llegó al blanco, vencida si el plazo pasó sin llegar, y en curso en lo demás.

Cercas: el plazo debe ser posterior al inicio, que es la ley que la cadena del lector de metas ya cerró en su banco: si no lo es, la meta no entra en esta lectura y sale por su falta `plazo`, y sigue siendo una meta del libro para todo lo demás. La fecha con forma y no real, en la declaración o en un apartado, sale por su falta `fecha`; el blanco que no es una cifra finita y positiva, por su falta `monto`; la declaración sin nombre, por su falta `meta`; la duplicada, vale la primera y la segunda sale por su falta `meta_duplicada`. El apartado que nombra una meta no declarada no entra en silencio. La meta sin plazo no aparece en esta lectura: su ritmo sigue sin existir, declarado.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: si se va a llegar a tiempo, cuánto falta para la meta, y cuánto hay que apartar al día. Son las preguntas que hoy el libro no puede responder desde lo guardado, porque el segundo día de la meta no está en ninguna parte.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del plazo de la meta, contadas entre los silencios recuperables y los debidos que el censo reclasifique hacia él. Es la vara del frente, la misma que los cinco modelos de destinos declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que la línea de la meta ya guarda su plazo: entonces la zona no estaba débil y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
