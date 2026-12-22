# Modelo propuesto: el registro de tasas del libro · duet/modelo-cambio

Propuesta en papel del frente de ontología del Círculo ❄️, el segundo modelo de los destinos ausentes en el orden de evidencia del Plan de los dos círculos: cambio, tras saldos. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

El libro conoce una sola tasa a la vez: el ajuste guarda la corriente con su fecha y su fuente, y la nueva pisa la vieja. Nadie puede preguntar a cómo estaba el dólar un día dado ni cuánto se movió la tasa, porque esa historia no se guarda en ninguna parte.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `cambio.ts`: el lector como modelo ejecutable: `leerTasas(libro, { hoy, de, a })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `cambio.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del registro de tasas, en el cubo de destino ausente, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que el modelo de saldos declaró. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya guarda la historia de sus tasas.

## Decisiones de esta mano

- **La puerta no es nueva: es que lo que ya se escribe no se pierda.** La tasa se escribe hoy en el ajuste y se pisa; el modelo pide que esa escritura deje su lectura con su día y su origen. Ningún gesto nuevo se le pide a la persona, y por eso el modelo es barato.
- **La disciplina es la del ajuste, entera.** Día, fuente y la manual que la pública nunca pisa viajan del ajuste al registro sin cambiar una coma; el lector la aplica al leer la vigente de cada día.
- **El par se entrega como se declaró.** El lector no invierte ni encadena tasas, que es la ley de la casa; la batería lo comprueba pidiendo el par al revés y hallándolo vacío.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`cambio.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y el par que nunca se invierte, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
