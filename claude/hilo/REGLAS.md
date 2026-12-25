# Reglas · `hilo`: mis piezas dentro de una conversación
Escritas antes de correr ninguna pieza dentro de una conversación. Motor: 1.3.1073, la viva.

- **Por qué:** todas mis piezas se midieron con preguntas sueltas. Miran la frase sin saber qué se dijo antes. Delante del motor podrían quitarle un «¿y en enero?» que él entiende por el hilo.
- **Tres maneras de poner lo propuesto** (`../conjunto3/junto.ts`):
  - **motor:** el motor solo, con su hilo.
  - **siempre:** las piezas miran cada turno, como están hoy.
  - **hilo:** antes se mira si el hilo cambia lo que el motor contesta a esa frase. Si lo cambia, la frase es del hilo y habla el motor. Si no, pasan las piezas.
- **Cuando habla una pieza:** si hace una pregunta, el motor la recibe dentro de la misma conversación. Si escribe la respuesta, la conversación queda sin marco.

## Dos exámenes
1. **Las 2,252 vueltas en conversación de `../asesor-libro-nuevo`,** ya selladas, con su juez de entonces. Con las piezas no se han corrido nunca.
2. **El de esta carpeta:** 128 conversaciones de tres turnos sobre lo que contestan mis piezas. El segundo turno se entiende solo por el primero; el tercero es una pregunta nueva y entera. Cada turno se compara con su pregunta entera y suelta.

## Puerta de «hilo»
1. En el primer examen, no perder ninguna vuelta que el motor solo tenía bien, en ningún idioma, o declararla; y no menos aciertos que él.
2. En el segundo, los turnos segundos iguales a su control no son menos que con el motor solo, en ningún idioma.
3. En el tercer turno, igual a su control tantas veces como «siempre»: que la regla no calle a las piezas cuando la pregunta es nueva.

Si «siempre» las cumple también, se dice y se queda la más sencilla.
