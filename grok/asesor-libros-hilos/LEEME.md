# Libros de hilos · Asesor de Faro · borrador de etapa A

Esto es un borrador sin sellar. No se corrió ningún turno de los libros contados. Grok Bot todavía no juzgó respuestas. La casa de Oscar todavía no revisó las claves.

## Versión

- Fuente: `c2dac758e6f452373afb351daded2cc270150c5a`, «1.3.1059».
- `main`: `1356e74830209b2fd178f6cc1c9c2e1cb7faf250`.
- Pesos de oído, forma, ciudadano y familia segunda: iguales en `main` y en `public/` de la fuente.

## Qué hay

Seis mundos, M1 a M6, 400 turnos cada uno, 2,400 en total. El reparto por sección está en cada `turnos.json` y en el pronóstico.

M1, M3, M4 y M6 preguntan en la moneda de vista. M2 y M5 tienen dos monedas. M1 a M4 tienen tres tarjetas. M5 tiene una. M6 no tiene ninguna, y las tarjetas de fábrica están apagadas.

## Variedad

`arnes/variedad.py` exige 400 turnos por libro, cero textos repetidos dentro y entre libros, y ningún núcleo con más de 3 variantes. La corrida de este borrador dio 2,400 textos distintos, 2,400 núcleos y máximo 1 variante.

## Calculadores

`calculador_lineas.py` suma líneas. `calculador_saldos.py` recorre movimientos por fecha. Las claves de cifra se escribieron solo cuando los dos coincidieron.

## Ensayo

El ensayo de juguete corrió 6 turnos. El toque de confirmar asentó el gasto. El «sí» escrito no confirmó: la caja lo tomó como acuse. El seguimiento «y en octubre» no devolvió el gasto de octubre. Eso es del ensayo, no de los libros contados.

## Lo que el arnés no reproduce

La pantalla, el saludo con el nombre de la persona, los botones del expediente, el modo distinto de completo, los patrones aprendidos y el oído grande. El oído grande tiene su propio script y un modelo de mentira; los pesos reales no están aquí.

## Ablación

Declarada y no corrida sobre los libros contados: apagar una cabeza por vez, y las cuatro a la vez, y contar en cuántos turnos cambia la respuesta. Esa corrida no es medida del Asesor.

## Cómo seguir

La etapa B espera la lectura de las claves. Hasta entonces no se sella y no se corre el conteo.
