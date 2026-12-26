# Reglas · `lo-mio`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto:
- «¿Cuánto gasté en el carro?» → el motor dice bien que no hay nada con ese nombre. **«¿Cuánto gasté en mi carro?» → da todo lo gastado.** Solo cambia «mi».
- «¿Hace cuánto no compro café?» → da lo gastado este mes en café. En inglés calla.

1. **«En mi X», y X no es nombre del libro:** se pregunta al motor sin el «mi». Solo vale su respuesta si dice que no hay nada anotado, o si nombra la cosa en la que se gastó. **Si da el total, la pieza calla.**
2. Si X es nombre del libro, no se toca: ya se contesta bien.
3. **Personas y mascotas** son de `../con-quien`. Lo vago («mis cosas», «mi vida») no se toca.
4. **«¿Hace cuánto no compro X?»** se contesta con la última vez de X, con fecha y días (`../ultimos`). Si X no está en el libro, se dice.
5. «¿Hace **mucho** que…?» recibe la misma respuesta: los días, sin decir si es mucho.
6. Sin cosa («¿hace cuánto no gasto?»), no se toca. Tampoco lo que entra, lo prestado, lo mandado ni las deudas.

**Puerta, por idioma:** más bien que el motor, 0 falsos, ninguna trampa cambia, nada guardado a peor.
