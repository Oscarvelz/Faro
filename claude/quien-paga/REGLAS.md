# Reglas · `quien-paga`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto. De lo que entra se sabe contestar el total, el promedio y lo último. Falta de dónde sale:
- «¿Cuántas veces me pagaron en enero?» → el motor dice «Este mes cobraste 5 veces» y da la suma de **febrero**.
- «¿Cuánto entró entre todos mis trabajos en enero?» → el motor da el saldo.
- «¿Quién me paga más?», «¿de dónde me viene la plata?», «¿vivo de una sola fuente?», «what part of my income comes from tips?» → callan.
- «¿Cuánto entra fijo cada mes?» → una lista de los tres últimos meses, con todo dentro.

1. **De dónde viene:** cada ingreso con su nombre, su suma y su parte. Sin período, todo el libro, y se dice (como la ley 12).
2. **Qué parte viene de X:** lo de X, el total y el porcentaje. X tiene que estar en el libro y ser algo que entra; si no, calla.
3. **Cuántas veces me pagaron:** cuántos ingresos hay anotados en ese tiempo, y su suma. «¿Me pagaron en enero?» es lo mismo con un sí o un no delante.
4. **Quién paga más:** el ingreso mayor. El libro guarda el nombre que se le puso a cada ingreso, no quién paga: se dice.
5. **Si se vive de una sola fuente:** cuántas hay y cuánto pesa la mayor.
6. **Lo de todos los trabajos,** o «trabajando»: lo que entró sin las remesas, que se nombran aparte. Una remesa es lo que en el libro se llama remesa, giro o transferencia de alguien.
7. **Lo que entra fijo:** lo anotado como ingreso fijo, en promedio mensual (ley 5: entre todos los meses del libro, con el que corre a medias); con un período, su suma. Si no hay ninguno, se dice, sin inventar un piso.
8. Lo devuelto de un préstamo no es ingreso (ley 9). Lo que entra se lee con `entro`, de `../lineas/comun.ts`.
9. No se toca lo que viene («¿cuándo me pagan?»), a quién le pago yo, lo que me deben, ni «¿ya me cayó el sueldo?», que el motor contesta en inglés y otra pieza hará.

**Puerta, por idioma:** más bien que `../mayores-2`, 0 falsos, ninguna trampa cambia, nada guardado a peor.
