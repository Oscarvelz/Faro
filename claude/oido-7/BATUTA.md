# Batuta para la casa
1. **Correr los exámenes sellados,** uno por uno, con `bash examina.sh <archivo> <nombre>`. Hace falta la app 1.3.1142 con la carpeta `claude/` de esta rama encima.
2. **Devolverme solo los números:** `corrida/<nombre>-veredicto.txt`. Lo demás de `corrida/` y `examen/` lleva frases y no debe volver.
3. **No publicarlo todavía.** Si pasa, hago el paquete para la app; ese lo juzga el examen que escriba Oscar.

**El vigía se decide por idioma y por examen.** Con los de Grok sale encendido; con los de Mistral, en español, apagado por una fila. Si sus exámenes no coinciden entre sí, se sirve apagado.

**El peso va justo:** 39,0 MB de 40, y solo si sale `oido-4/pesos.json`.
