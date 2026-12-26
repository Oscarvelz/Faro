# Reglas · `entera`: la pregunta entera que empieza como una continuación
Escritas antes que la pieza. Motor **1.3.1078**.

**El fallo es mío y viejo.** `../hilo-3` decide que un turno sigue al anterior por cómo empieza. En su lista están «si gasto», «si compro», «dime», «con», «para» y, en inglés, «do». Así, en conversación, «si gasto 80 el 25 de febrero, ¿cuánto me queda?» o «do I have enough for the rent?» **nunca llegan a mis piezas**, ni siquiera como primera frase. Sueltas sí. Se vio al correr los especímenes de `../especimenes-6` con todo junto; mis medidas en conversación daban «0 cambian» y no lo miré.

**Qué cambia**
1. El primer turno de una conversación no sigue a nada: es una pregunta entera, empiece como empiece.
2. Después, es entera si trae dentro su propia pregunta (`palabras.ts`): «si gasto 80, ¿cuánto me queda?» sí; «¿y si gasto 80?», no.

Lo demás de `Hilo` no se toca: lo que sabe rehacer («y en enero») lo sigue rehaciendo primero.

**Examen, por idioma:** 12 primeras frases, 12 preguntas enteras detrás de otra pregunta y 16 continuaciones de verdad. **La clave** de las 24 es lo que se contesta a la misma frase suelta (`../cada-mes/junto.ts`, y si ninguna pieza habla, el motor); si esa respuesta es buena o mala se mide en la carpeta de cada pieza, no aquí. Las 16 han de quedar como estaban.

**Puerta, por idioma:** más iguales que con `../cada-mes/junto.ts` y al menos 22 de 24; de las 16, 0 cambios; en los 6,224 turnos guardados, ninguna buena se pierde y ninguna falsa nueva, con sus jueces de entonces.
