# Modelo propuesto: la frecuencia declarada · duet/modelo-frecuencias

Propuesta en papel del frente de ontología del Círculo ❄️, el modelo que el Plan de los dos círculos nombra como el que no existe: las frecuencias, la cadencia con intervalo. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

El libro trae cadencias como palabras y el próximo vencimiento como un día guardado, pero la frecuencia como modelo no existe: el vencimiento guardado es una foto, no una regla, y nada puede decir cada cuánto cae una cosa, cuándo cae la próxima ni cuántas veces cae en un mes, porque el patrón con su ancla no está guardado como dato que un lector recorra.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `frecuencias.ts`: el lector como modelo ejecutable: `leerFrecuencias(libro, { hoy, desde, hasta })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `frecuencias.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino de la frecuencia declarada, en el cubo que el paso fije, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que los modelos anteriores declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya guarda el patrón con su ancla como dato que un lector recorre.

## Decisiones de esta mano

- **El patrón manda y ninguna fecha se guarda.** Las ocurrencias salen del ancla y el intervalo al leerse; guardar también la próxima dejaría una foto que podría pelearse con la regla, que es el defecto del que este modelo nace.
- **En meses, el día se ajusta al mes corto.** Es la ley que el lector de corte ya cerró para el corte: el patrón no salta un mes ni inventa un día que no existe.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`frecuencias.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y las ocurrencias que caen en su patrón, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
