# Reglas · `mayores`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto:
- «¿Cuáles fueron mis 3 gastos más altos de enero?» → da uno.
- «¿Cuál fue el segundo gasto más grande de **enero**?» → da el de **este mes**.
- «¿Cuántos gastos de más de 80 tuve en enero?» → cuenta todos.
- «¿En qué tres cosas gasto más?» → calla.

1. **Los N mayores:** los N, con nombre, cifra y fecha, y cuánto suman. Sin número, cinco, y se dice. Si hay menos, se dice cuántos hay.
2. **Los N menores,** igual. Valen también para lo que entra.
3. **El segundo, el tercero:** ese, y también el primero.
4. **De más (o de menos) de X:** cuántos, cuánto suman, y los cinco mayores. «De más de 50» no cuenta el de 50.
5. **En qué N cosas se gasta más:** N categorías con su cifra. Lo que no tiene categoría compite como «Sin categoría» (ley 3).
6. **Período:** los mayores, sin fecha, son de todo el libro, como hace `../extremos`. Las de más de X y las N cosas, de este mes. Siempre se dice.
7. **Empates:** si el último de la lista empata con otro que se queda fuera, se dice.
8. Con una cosa del libro («los 3 más grandes de casa»), solo de ella. Si tiene dos lecturas (ley 16), calla.
9. No se toca **uno solo** («¿cuál es mi gasto más grande?»), que ya se contesta. Tampoco deudas, remesas, meses o días ni qué recortar.

**Puerta, por idioma:** más bien que el motor, 0 falsos, ninguna trampa cambia, nada guardado a peor.
