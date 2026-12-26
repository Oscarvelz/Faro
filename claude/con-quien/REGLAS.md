# Reglas · `con-quien`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto: a «¿cuánto gasté en mi hijo?», «¿con mi primo?», «¿en mi perro?» y «¿con Ana?» el motor contesta **todo** lo gastado en el mes, sin decir que no es lo que se preguntó.

1. **El libro no guarda en quién ni con quién se gastó.** Se dice, y no se da el total como si fuera la respuesta.
2. **Si alguna línea lo nombra,** en el concepto o en la nota («Zapatos de mi hijo», nota «con Ana»), se suman esas, se dice cuántas son y que solo cuentan las que lo nombran.
3. **Si además se nombra algo del libro** («¿cuánto gasté en café con mi primo?»), y ninguna línea nombra a la persona, se da lo de esa cosa y se avisa de que no separa con quién.
4. **Una mascota:** si hay gastos en la categoría «Mascotas», se dan, con ese nombre. No se reparte entre animales.
5. Con período, el que se diga. Sin período: en pasado, este mes hasta hoy, si hay líneas que lo nombren y son de este mes; si no, todo el libro, y se dice.
6. **No se tocan:** mandar, prestar, deber, «¿cuánto gastó mi hijo?» (lo de otro), «en mí», «en mi casa», «en mi carro», ni lo que ya tiene nombre propio en el libro.
7. **Un nombre propio** cuenta como persona solo tras «con» o «para», o si el libro ya lo conoce como persona.

**Puerta, por idioma:** más bien que el motor, 0 falsos, ninguna trampa cambia, nada guardado a peor.
