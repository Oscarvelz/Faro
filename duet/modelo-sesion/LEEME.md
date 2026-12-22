# Modelo propuesto: el estado de sesión · duet/modelo-sesion

Propuesta en papel del frente de ontología del Círculo ❄️, la última zona del orden del Plan de los dos círculos: el estado de sesión, tras los destinos ausentes, las metas con plazo y las frecuencias. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel. Con este modelo, el orden entero de zonas del plan queda modelado por esta mano.

## El hueco, en corto

El libro guarda hechos y no guarda la sesión: en sus tipos no hay sesión, ni hilo, ni contexto. Lo que se está mirando y de lo que se viene hablando vive en el estado pasajero de la aplicación y muere al recargarla, así que las preguntas que se apoyan en la sesión caen con ella.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `sesion.ts`: el lector como modelo ejecutable: `leerSesion(registro, { hoy })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `sesion.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del estado de sesión, contadas entre los silencios aclarables y los recuperables que el censo reclasifique hacia él, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que los modelos anteriores declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que la aplicación ya guarda el estado de la sesión como dato que un lector puede citar.

## Decisiones de esta mano

- **Marcas, no texto.** El registro guarda qué se miró y de qué se habló, con su día; ningún texto de lo hablado entra en él. Es la frontera que hace el registro defendible: es el estado del trabajo, no una grabación.
- **Su puerta es el uso, y su interruptor es parte del modelo.** Pedirle a la persona que asiente lo que ya miró nacería vacío; guardar sin gesto sin poder apagarlo sería indefendible. Las dos mitades van juntas o el modelo no va.
- **La sesión vieja se nombra vieja.** El lector trae su día y dice si es de hoy; no disfraza una sesión pasada como la de ahorita para responder mejor.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`sesion.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y la sesión vieja que nunca se nombra de hoy, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
