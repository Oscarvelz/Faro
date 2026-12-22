# Modelo propuesto: la meta con plazo · duet/modelo-metas-plazo

Propuesta en papel del frente de ontología del Círculo ❄️, el modelo de la zona débil que el Plan de los dos círculos nombra tras los destinos ausentes: las metas con plazo. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

La meta del libro real es una línea y su blanco vive en ella, con su fallo firmado; lo que la línea no trae es el plazo. Una meta sabe cuánto y no sabe cuándo, así que su ritmo no existe en lo guardado: las piezas que lo leen lo cargan con el plazo que les pasan desde fuera, y lo que no se guarda no se puede preguntar dos veces con la misma respuesta.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `metas-plazo.ts`: el lector como modelo ejecutable: `leerMetasConPlazo(libro, { hoy })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `metas-plazo.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del plazo de la meta, en el cubo que el paso fije para las zonas débiles, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que los cinco modelos de destinos declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que la línea de la meta ya guarda su plazo.

## Decisiones de esta mano

- **Un campo junto al blanco, y nada más se guarda.** El ritmo sale de los dos días y las dos cifras cada vez que se lee; guardarlo también dejaría una cifra que podría pelearse con las que la componen.
- **De la meta vencida se lee el estado, no un ritmo.** Su ritmo necesario sale en nulo, declarado: dividir lo que falta entre cero días inventaría una cifra para tapar un hecho que ya tiene nombre.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`metas-plazo.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y el ritmo que sale de las cifras declaradas, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
