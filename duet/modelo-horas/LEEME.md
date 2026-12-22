# Modelo propuesto: el registro de horas por trabajo · duet/modelo-horas

Propuesta en papel del frente de ontología del Círculo ❄️, el cuarto modelo de los destinos ausentes en el orden de evidencia del Plan de los dos círculos: horas, tras saldos, cambio e intereses. Lo escribió el relevo de la casa de la línea Duet, por confirmación del comandante, el 2026-12-21. No toca el árbol vivo, no se construye por entregado y no abre consejos: modela lo que el libro hoy no puede nombrar. Si el censo no le da filas, se archiva y muere en papel.

## El hueco, en corto

El libro vive en días y no guarda horas de trabajo en ninguna parte: cuántas horas se trabajaron y a cómo sale la hora en un trabajo no tienen el segundo número de la división, aunque el ingreso sí está asentado.

## Qué trae

- `ESPECIFICACION.md`: el modelo entero: qué se guarda y con qué forma, la puerta de entrada, el lector, el banco de frases y el criterio de muerte declarado.
- `tipos.ts`: las formas del modelo, en la forma plana de esta línea.
- `horas.ts`: el lector como modelo ejecutable: `leerHoras(libro, { hoy, desde, hasta })`.
- `banco.ts`: los 9 casos del lector con la salida esperada fijada a mano.
- `banco-frases.ts`: las 3 frases que usarían el destino, cada una con el dato del lector que consume y el caso que lo sostiene.
- `horas.test.ts`: la batería del lector y del banco de frases.
- `index.ts`: la entrada de la carpeta.

## El criterio de muerte, declarado

Merece construcción solo si el censo del paso 2 le ata **10 filas o más** al destino del registro de horas, en el cubo de destino ausente, entre recuperables y debidos reclasificados, sobre la base que el paso declare por nombre. Es la vara del frente, la misma que saldos, cambio e intereses declararon. Con menos, muere en papel. Y muere sin censo si el mapa de la ontología viva muestra que el libro ya guarda las horas de un trabajo como destino preguntado.

## Decisiones de esta mano

- **Dos asientos el mismo día se suman.** Es la diferencia declarada con las lecturas de los modelos hermanos: un día puede traer dos ratos de trabajo y ninguno es duplicado del otro; el día ubica el asiento, no lo identifica.
- **El por hora no se completa con otra ventana ni con otra moneda.** La división es del periodo pedido, con el ingreso de ese periodo y en una sola moneda, o no es: el lector no convierte ni trae cifras de fuera para que la cuenta salga.

## Lo que falta

- El censo del paso 2, que decide si este papel merece construcción, y la revisión de la casa antes de integrar, como manda la regla de las manos externas.

## Pruebas

`horas.test.ts`, 4 de 4 al momento de entregar con `node --test`: los 9 casos del banco exactos, la pureza del lector y el por hora que nunca sale sin sus dos números, y el banco de frases entero contra los datos del lector. Tipos en estricto sin errores.
