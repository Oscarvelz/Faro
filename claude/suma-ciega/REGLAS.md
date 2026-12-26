# Reglas · `suma-ciega`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema:** cuando una compra lleva varios números, el motor **los suma todos** y dice que sí o que no con ese importe. «3 libras de carne a 10 y otra cosa de 20» → «sí», con 33. `../compra` calla si no sabe el papel de cada número, y entonces habla el motor.

**La pieza mira la respuesta,** como `../el-todo`:

1. Si la respuesta a una compra mira un importe que es **la suma de varios números** de la frase, y alguno de ellos **no es dinero**, la respuesta no vale.
2. **No es dinero** el que lleva detrás una cosa contada o una medida («3 camisas», «50 pulgadas», «2 semanas»), el que va tras «talla», «número», «somos», «para», «cumplo»…, y el de una fecha.
3. Entonces se dice qué cifras hay y se pregunta cuánto sería en total. No se elige una.
4. **Sumas de dinero sí valen:** «60 en pan y 40 en leche», «200 de luz y 100 de agua», «50 más 30».
5. Lo que se conteste a esa pregunta sigue por `../cada-o-todo`.
6. Nada más se toca.

**Puerta, por idioma:** más bien que `../cada-o-todo`, 0 falsos, ninguna trampa cambia, nada guardado a peor. Preguntar cuenta como bien solo si la frase lleva de verdad un número que no es dinero.
