# La meta sin movimiento · duet/metas-movimiento

La pieza del mapa que esperaba su entrada, construida: el consejo de la meta sin movimiento, que consume la fecha del último apartado en la salida del lector de metas. La construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola del comandante el 2026-12-21: la entrada se produce en casa, en la línea de metas de este círculo, donde la extensión del lector la trae en su salida y el banco de precisión del Relevo de Grok la mide; esta mano construye el consejo que la consume, con la cita exacta de su fuente.

## Qué trae

- `ESPECIFICACION.md`: la entrada declarada, la cerca del consejo, su falta y las cercas generales.
- `tipos.ts`: las formas de entrada y de salida.
- `movimiento.ts`: el módulo: `evaluarMetasSinMovimiento(metas, opciones)`.
- `banco.ts`: los 8 casos con la salida esperada fijada a mano.
- `voz.ts`: la voz: `fraseMetaSinMovimiento(consejo, idioma)`, que cita la fecha del último apartado, o el inicio cuando no hay ninguno.
- `casos-voz.ts`: los 3 casos de la voz, uno por consejo distinto del banco.
- `movimiento.test.ts`: la batería del módulo y de la voz, con la cobertura de la voz contra el banco.
- `index.ts`: la entrada de la carpeta.

## Decisiones de esta mano

- **El tramo es una variable declarada, no una constante escondida.** `diasTramo` lo fija quien corre la pieza y el banco lo fija en 30 días. Si la casa quiere convertirlo en ley, lo firma como firmó las demás, y la pieza no cambia: cambia el valor que se le da.
- **La meta que nunca recibió un apartado se mide desde su inicio.** Es la misma pregunta con otra fuente: cuánto lleva sin moverse. El consejo lo declara en su campo `desde` y la voz lo dice, para que la cita sea exacta en las dos formas.
- **La cumplida y la vencida callan aquí.** La cumplida es el consejo del universo y la vencida sin cumplir es la meta atrasada de los cinco; repetirlas con otra frase sería ruido, no alcance.

## Lo que falta

- El asiento que junta esta pieza con la salida extendida del lector cuando la extensión aterrice en la app: si la extensión nombra la fecha distinto de `ultimoApartado`, la adaptación es de ese asiento, declarada en la especificación.
- La firma del tramo como ley de la casa, si la casa la quiere: la pieza la recibe como variable y no la necesita para correr.

## Pruebas

`movimiento.test.ts`, 5 de 5 al momento de entregar con `node --test`: los 8 casos del banco exactos, la pureza de la pieza, las 3 frases exactas en los dos idiomas, la cobertura entera de la voz contra el banco y las leyes de la casa en la voz. Tipos en estricto sin errores.
