# Reglas · `el-todo`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto en `../ciego-11`: «¿cuánto se me ha ido en salidas con mi novia?», «¿cuánto he gastado por culpa de mi hermano?», «how much did I spend on my mom's birthday?» → el motor da **todo lo gastado en el mes**, sin decir que no ha entendido el resto. Tres de los 14 falsos en español y dos de los 7 en inglés son así.

**La pieza no entiende la pregunta: mira la respuesta.** Va por fuera de todo lo demás.

1. Si la respuesta es **el total de un período** (lo gastado o lo que entró, sin nombrar categoría ni concepto) y en la pregunta queda alguna palabra que ni está en la respuesta ni en `palabras.ts`, la respuesta no recoge la pregunta.
2. Entonces **no se da el total.** Se dice qué no se ha encontrado, con las palabras de quien pregunta, y qué hace falta: categoría, concepto o fecha.
3. Una palabra a una letra de otra conocida es una errata: no cuenta.
4. **Solo si la pregunta lleva su verbo** de gastar, pagar, entrar o ganar. Las que siguen el hilo («¿y en luz?») no se tocan.
5. Si la respuesta ya avisa de que no separa algo, no se toca.
6. No se toca ninguna respuesta que no sea un total: ni una compra, ni una deuda, ni una lista.

**Lo que puede salir mal:** callar un total que sí era lo pedido, porque la pregunta lleva una palabra que no conozco. Por eso van 28 trampas por idioma, y todas las filas guardadas.

**Puerta, por idioma:** más bien que `../dobles-3`, 0 falsos nuevos, ninguna trampa cambia, nada guardado a peor.
