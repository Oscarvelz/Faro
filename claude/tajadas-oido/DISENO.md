# Tajadas del oído · reglas, selladas antes de que existan las cabezas

## Por qué estas cuatro
Salen de `orden/orden.json` (10,066 turnos callados de los dos libros), por filas donde la cabeza grande **acertó la familia**: `historia` 3,020, `deudas` 1,134, `conversor` 1,068; la cuarta, `factibilidad`, 488. `historia` se parte en dos porque su pregunta fija hace de los ingresos un gasto: **entradas** (1,644) y **gastos** (1,373). Quedan conversión, deudas, entradas y gastos. `remesas` ya llega con la cabeza grande (351 de 358): no hay nada que ganar. `factibilidad`, `promedio` y `ahorros` quedan para otra ronda.

## Por qué no se recorta
La cabeza de 63 familias pesa 0.25 MB; los 245 MB son el codificador que la alimenta. Un recorte (las filas de `W` de una familia) no funciona sin él, y con él vota lo mismo que la grande. Por eso cada tajada se **reentrena** como cabeza pequeña propia, sin codificador. Del paquete no se toma ningún peso: se toma el orden de los territorios.

## Qué es una tajada
**Cabeza** (clasifica dentro de su territorio, con una clase «fuera») + **manos** (sacan de la frase monto, tasa, periodo, concepto o persona, y arman una pregunta que el motor ya sabe contestar). Si la cabeza no llega a su umbral o a las manos les falta un dato, **calla**. Nunca escribe una cifra: la da el motor. Entra donde entra hoy el oído: solo si el motor calló.

## El examen (`examen/examen.jsonl`)
Frases mías, nuevas, sobre cinco libros sintéticos nuevos. Escrito antes que las manos, el material y los pesos. Solo quedan las que el motor calla. Tres tipos: *dentro* (con su clave, calculada sin motor), *vecina* (suena a territorio y hay que callar) y *ajena* (nada que ver).

- **Para cada tajada, fuera de territorio** = sus vecinas, las ajenas y **todo el examen de las otras tres**.
- Las filas no son independientes: cada forma se repite con otros huecos. Se publican también las formas.
- El material de entrenar no puede contener ninguna forma del examen ni una casi igual (tres cuartos de las palabras en común), ni ninguna frase del ×12, del libro nuevo o de su piloto. Lo vigila una prueba.
- El piloto lleva libros y frases aparte.

## Clases
- **bien:** la cifra o los nombres pedidos, con su periodo, concepto y sentido.
- **a medias:** falta parte. Entra aquí la tasa dictada contestada sin decir la moneda («50 por 37.20 es 1,860»).
- **otra pregunta:** contesta, de verdad, algo que no se pidió. También toda respuesta a una vecina o ajena.
- **falso:** cifra que no es, sentido volteado («debo» por «me deben») o monto cambiado. En una vecina de conversión, dar una conversión es falso.
- **pregunta de vuelta:** ofrece tarjetas o repregunta.
- **mudo:** calla. En vecinas y ajenas es lo correcto y se cuenta como **abstención correcta**.
- **hueco:** no hay ley que lo decida.

## Los que se miden, sobre las mismas filas
1. **La tajada.**
2. **La cabeza grande** con el circuito de la app (ÚNICA, TARJETAS, NO ENTENDÍ). Para no hacerle trampa, una tarjeta que lleve a la respuesta buena le cuenta como un **bien** entero en el neto.
3. **El silencio:** todo mudo; neto 0.

Y dos piezas sueltas, para saber de dónde sale la mejora. No deciden:
4. **La cabeza grande con las manos de la tajada:** ella dice si es del territorio (su familia, primera y con 0.60 o más); la clase la pone la tajada.
5. **Las manos sin cabeza:** se contesta siempre que las manos hallen los datos.

## Criterio, fijado ya
Neto = bien − 3 × falso − otra pregunta, sobre todo el examen (dentro y fuera). Una tajada se **propone** solo si:
- su neto supera al de la cabeza grande, contado con la generosidad de arriba, y al del silencio;
- sus falsos dentro no pasan del 2 % de las filas de dentro;
- fuera de su territorio contesta como mucho el 2 % de las filas.

Se corre **una** vez. Si el juez falla después, se publican las dos cuentas.

## Contraste, que no decide
Después del examen se pasan las tajadas por los turnos callados del ×12 y del libro nuevo, con el juez de cada libro. **No es ciego:** conozco esas frases y de ellas salió el orden. Sirve para ver daño en 10,066 turnos que no escribí para esto.
