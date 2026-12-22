# Modelo propuesto: el estado de sesión · duet/modelo-sesion

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es la última zona del orden del plan: el estado de sesión, tras los destinos ausentes, las metas con plazo y las frecuencias. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro guarda hechos: líneas, saldos, declaraciones. No guarda la sesión: en sus tipos no hay sesión, ni hilo, ni contexto. Lo que se está mirando ahora, la cuenta de la que se viene hablando, los temas que ya se tocaron en esta sentada, viven solo en el estado pasajero de la aplicación y mueren al recargarla. Por eso el libro no puede responder qué estábamos viendo, de qué hablábamos la vez pasada, ni cuál era la cuenta de ahorita: las preguntas que se apoyan en la sesión, las que traen un «eso» o un «la de antes», caen porque su dato no se guarda en ninguna parte. Los lectores de sesión que esperan destino en el modelo esperan este registro. Y es de otra clase que los destinos anteriores: no es un hecho del dinero, es el estado del trabajo con el libro, y se guarda aparte de los hechos para no mezclarse con ellos.

## Qué se guarda, y con qué forma

Un registro de sesión, aparte del libro de hechos, con una línea por marca:

- el día de la sesión, en su fecha;
- la clase de la marca: el foco (la cosa que se está mirando), un tema (lo que se tocó) o una cosa (una cuenta, una meta o una deuda que pasó por la mesa);
- el nombre de lo marcado, tal como la persona lo trae.

El registro guarda marcas, no conversaciones: ningún texto de lo hablado entra en él, solo qué se miró y de qué se habló, con su día. La sesión de un día es suya: las marcas de otro día son otra sesión, y ninguna se mezcla con la de hoy. El registro no es un hecho del libro y ninguna pieza de dinero lo lee: es el estado del trabajo, y su único lector es el que responde de la sesión.

## La puerta de entrada en el formulario

No hay formulario: la puerta es el uso mismo. Mirar una cuenta la marca como cosa y la pone en el foco; preguntar por un tema lo marca. Declarar otra puerta sería pedirle a la persona que asiente lo que ya hizo, y el registro nacería vacío o mentido. Lo que sí trae la pieza es su interruptor: el registro se puede apagar, y apagado no guarda marca ninguna, como la casa apaga lo que la persona no quiere guardado. La baratura de este modelo está en que su puerta es el trabajo mismo, y su riesgo, declarado, es el contrario: guarda sin gesto, y por eso su interruptor y su frontera de no guardar texto son parte del modelo y no adorno.

## Su lector

`leerSesion(registro, { hoy })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real. Lee la sesión más reciente que no pase de hoy y trae:

- **su día**, y si es de hoy o de otro día, dicho en el dato y nunca disfrazado: la sesión vieja se nombra vieja;
- **su foco**: la última cosa marcada como foco ese día, o nulo si ninguna lo fue;
- **sus temas**: los temas del día, en el orden en que se tocaron, sin repetir;
- **sus cosas**: las cosas del día, la última primero, sin repetir.

Cercas: la marca con fecha que no es un día real sale por su falta `fecha`; la marca sin clase conocida o sin nombre sale por su falta `dato`; las marcas de un día futuro no forman sesión y no son falta. Sin marcas en ningún día, la salida viene vacía y su día en nulo: el lector no inventa una sesión que no hubo.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: qué estábamos viendo, de qué hablábamos la vez pasada, y cuál era la cuenta de ahorita. Son las preguntas que se apoyan en la sesión y hoy caen con ella al recargar.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del estado de sesión, contadas entre los silencios aclarables y los recuperables que el censo reclasifique hacia él: su cubo natural es el de las preguntas que se apoyan en la sesión. Es la vara del frente, la misma que los modelos anteriores declararon. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que la aplicación ya guarda el estado de la sesión como dato que un lector puede citar: entonces no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra.
