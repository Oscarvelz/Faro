# Modelo propuesto: el saldo declarado de una cuenta · duet/modelo-saldos

Propuesta en papel del frente de ontología del Círculo ❄️, bajo el Plan de los dos círculos firmado el 2026-12-21. Es el primer modelo de los destinos ausentes, en el orden de evidencia del plan: saldos. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Su construcción la decide el censo del paso 2 y la revisión de la casa; si el censo no le da filas, este modelo se archiva y muere en papel, y eso es un resultado del frente.

## El hueco, contra el libro real

El libro guarda lecturas de saldo solo dentro del mundo de las tarjetas: la lectura de tarjeta (`CardSnap`: su día, su saldo en menores, su origen de foto o manual) vive atada a una tarjeta y se guarda para siempre. Una cuenta que no es tarjeta, un banco o el efectivo, no tiene ese destino: su saldo existe solo como la suma de sus movimientos. El libro no puede nombrar cuánto dice el banco que hay en una cuenta un día dado, y por eso el Asesor no puede responder cuánto dice el banco, ni si el saldo que el libro calcula cuadra con el que el banco declara, ni anclar la cuenta cuando un movimiento viejo falta o sobra. Los lectores de saldos que esperan destino en el modelo esperan esto.

## Qué se guarda, y con qué forma

Una lectura de saldo por cuenta, con la misma forma que la casa ya guarda para las tarjetas, estirada a toda cuenta:

- la cuenta, por su identidad normalizada, con el nombre que se muestra de su primera escritura;
- la moneda de la lectura;
- el saldo declarado, con su signo tal como el banco lo da (una cuenta puede declarar negativo), guardado en menores como la casa guarda sus cifras;
- el día de la lectura;
- su origen: foto o manual, como en las tarjetas.

Las lecturas se guardan todas, en orden, como las de tarjeta: la tendencia y la corrección quedan en el libro. Nada de esto es un movimiento: una lectura no suma ni resta por la vía de los movimientos; ancla.

## La puerta de entrada en el formulario

En la página de la cuenta, la acción «Anotar saldo»: la persona escribe el saldo que su banco muestra, o lo trae de una foto como en las tarjetas, y la fecha viene puesta en hoy y se puede cambiar. Es barata porque la casa ya tiene esta puerta para las tarjetas: es la misma puerta, abierta a las demás cuentas. Sin esta puerta el destino repetiría el consejo que lee cero: nacería sin manera de llenarse.

## Su lector

`leerSaldos(libro, { hoy })`, en el banco de esta carpeta como modelo ejecutable de la lectura, en la forma plana de las piezas de esta línea; la casa lo construye en la forma real del libro. Por cada cuenta y moneda con lectura:

- **la lectura vigente**: la última con fecha en o antes de hoy. Una lectura con fecha después de hoy no entra y no es falta.
- **la diferencia en la lectura**: lo que los movimientos del libro suman hasta el día de la lectura, menos el saldo declarado. Es la respuesta a si el saldo cuadra: cero, cuadra; distinto de cero, el libro y el banco difieren en esa cifra, y la cifra se dice, no se corrige sola.
- **el saldo anclado**: el declarado más los movimientos posteriores al día de la lectura, con la ley de signos de la casa. Los movimientos de ese día ya están dentro de la lectura y no se cuentan dos veces; los anteriores quedan reemplazados por el ancla, que es para lo que el ancla existe.

Cercas: la lectura duplicada el mismo día, en la misma cuenta y moneda, vale la primera y la segunda sale por su falta `saldo_duplicado`; la fecha con forma y no real sale por su falta `fecha`; el monto no finito, por su falta `monto`; la lectura sin cuenta no entra y sale por su falta `cuenta`. La cuenta sin lectura no aparece: el lector no la nombra, porque para ella el destino sigue sin existir.

## Su banco de frases

`banco-frases.ts` fija las frases que usarían este destino, en español e inglés, cada una con el dato del lector que consume y el caso del banco que lo sostiene: cuánto dice el banco que hay, si el saldo cuadra con el banco y cuánto hay hoy en la cuenta contando desde el banco. Son las preguntas que hoy caen en silencio o se responden solo con la suma de movimientos, que no es lo que la pregunta pide.

## Su criterio de muerte

Este modelo merece construcción solo si el censo del paso 2, sobre la base viva congelada que el paso declare por nombre, le ata **10 filas o más** al destino del saldo declarado, contadas en el cubo de destino ausente del modelo entre los silencios recuperables y los debidos que el censo reclasifique. Con menos de 10 filas, se archiva y muere en papel. Y muere también, sin censo, si el mapa de la ontología viva muestra que el libro ya nombra el saldo declarado de las cuentas que no son tarjeta: entonces el destino no estaba ausente y este papel sobra. Las dos muertes quedan declaradas antes de que el censo corra, para que nadie las mueva después.
