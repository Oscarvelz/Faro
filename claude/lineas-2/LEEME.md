# `lineas-2`: el libro se limpia una vez, a la entrada

Motor **1.3.1082**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.** Sigue a `../lineas`, que no pasó.

**El arreglo:** mis piezas reciben una copia del libro sin lo que el motor no cuenta: lo inactivo, lo del Archivo, lo quitado y lo que pasa entre cuentas propias (`limpio.ts`). El motor sigue viendo el libro entero. Lo guardado en ahorros y las compras y suscripciones siguen con `../lineas/comun.ts`. Y `agenda` aprende que una suscripción es un pago programado.

## Cuenta (una sola corrida)
Reglas y examen, sellados y subidos **antes** de escribir la pieza. Las copias ensucian también los pagos **que se repiten**, que `../lineas` no miró. Respuestas **escritas por mis piezas** que cambian con el libro sucio:

| | `../lineas` | **con esto** |
|---|---|---|
| 5,897 preguntas, copia `fijos` | 4 | **0** |
| 5,897 preguntas, copia `todo` | 4 | **0** |
| 6,224 turnos de conversación, `todo` | 19 | **0** |

- Las 4 eran de `pague`. Los 19 turnos eran sumas desde un mes hasta hoy (`vuelta-3`): «desde noviembre gastaste C$36,031 en Gasolina» en vez de C$5,254. `agenda`: de 5 respuestas que cambiaban a 0.
- **Es pleno, y por tanto sospechoso:** la prueba solo ve lo que preguntan mis exámenes.
- **Lo guardado:** cambian 1 de 14,104 filas y **2 de 6,224 turnos, y los dos a peor**. En un libro con agosto en el Archivo, a «¿cuánto gasté en despensa en agosto?» ahora contesto «no gastaste nada en Despensa: **no hay ninguna línea con ese nombre**». La cifra es la misma que antes (cero), pero la frase es una **negativa falsa** (ley 25): las hay, y están en el Archivo.
- **La puerta no pasa, por esos dos turnos.** La cura vale; lo que falta es decir que algo está en el Archivo. Sigue en `../lineas-3`.

**Lo que queda no es mío.** El motor contesta 20 preguntas reescritas por `quién` («¿a quién le mando más?») y suma los envíos del Archivo al total. Medido en `../especimenes-11`. Otras 2 son de `cargo`, que nombra la clase, y ahí debe cambiar. En conversación queda 1, de `ahorros`.

## Cómo se integra
1. A cada pieza se le pasa `limpio(libro)` en vez del libro.
2. `../lineas/comun.ts` en lugar de `../preguntas/comun.ts`.
3. `agenda.ts` en lugar de `../agenda/manos.ts`.

`hook.mjs` hace 2 y 3 al cargar, sin tocar lo sellado; `junto.ts` hace 1. **Orden vigente: este `junto.ts` (`Charla44`).**

## Lo que cambia para quien pregunta
`../entro` avisaba de los ingresos que están en el Archivo («Hay 2 ingresos de esos días en el Archivo, y no los cuento»). Con el libro limpio ya no los ve, y no avisa. La cifra es la misma. Es la pregunta aparcada 20, y también va a `../lineas-3`.

## Lo no probado
Libros con tarjetas de verdad, y las líneas pagadas por otra persona (`fundedBy`).

## Pronóstico contra resultado
Sin la cura dije unas 20, 30 y 10: 4, 4 y 19. Con ella, 2, 4 y 2 contando las de `cargo`, que al final van aparte: 0, 0 y 0. Reescritas, unas 20: 20 y 22. Motor, menos de 200: 40 y 99. **La puerta pasa: no pasa**, por lo guardado, que no pronostiqué.
```
A="node --import ../lineas/hook.mjs --experimental-strip-types --no-warnings"; B="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
PARTE=0…3 TROZOS=<carpeta> $A corre.ts; TROZOS=<carpeta> $A corre.ts; CURA=1 PARTE=0…3 TROZOS=<carpeta> $B corre.ts; CURA=1 TROZOS=<carpeta> $B corre.ts   # con CHARLAS=1, las conversaciones
PARTE=0…3 TROZOS=<carpeta> $A viejo.ts; CURA=1 PARTE=0…3 TROZOS=<carpeta> $B viejo.ts; TROZOS=<carpeta> $A viejo.ts
```
