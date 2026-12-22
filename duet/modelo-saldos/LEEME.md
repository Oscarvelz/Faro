# Modelo propuesto: el saldo declarado de una cuenta · duet/modelo-saldos

Propuesta en papel del frente de ontología del Círculo ❄️, el primer modelo de los destinos ausentes en el orden de evidencia del Plan de los dos círculos: saldos. Lo escribió el relevo de la casa de la línea Duet, por el encargo del Juez · Círculo ❄️, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

El libro guarda lecturas de saldo solo para las tarjetas. Una cuenta que no es tarjeta no tiene destino para el saldo que su banco declara: su saldo es solo la suma de sus movimientos, y nadie puede preguntar cuánto dice el banco, ni si cuadra, ni anclar la cuenta.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada en el formulario, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `saldos.ts`: el lector como modelo ejecutable: `leerSaldos(libro, { hoy })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `saldos.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del saldo declarado, en el cubo de destino ausente, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya nombra este saldo fuera de las tarjetas.

## Decisiones de esta mano

- **La forma copia la de las tarjetas.** El modelo es barato porque la casa ya guarda esta lectura para una clase de cuenta: mismo día, mismo saldo en menores, mismo origen de foto o manual, guardada para siempre. Estirarla es la propuesta; inventar otra forma sería otro modelo.
- **La lectura ancla, no suma.** Una lectura que sumara como movimiento se contaría dos veces contra sí misma; su trabajo es reemplazar lo anterior a su día y dejar que lo posterior se cuente. La diferencia en la lectura se dice y no se corrige sola: que el libro y el banco difieran es un dato, no un error que el lector esconda.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas. Este frente no fabrica inventario: si el censo mata el modelo, el acta de su muerte es el resultado.

## Pruebas

`saldos.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y la lectura que nunca suma como movimiento, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
