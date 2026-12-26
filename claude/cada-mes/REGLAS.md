# Reglas · `cada-mes`: un gasto nuevo que se repite
Escritas antes que la pieza. Motor **1.3.1077**.

**De dónde sale:** `../ciego-5` («¿puedo pagar un alquiler de 600?»). Al mirarlo vi que mis piezas (`factibilidad`, `cabe`) contestan «con el gasto de una vez» a «¿puedo pagar una suscripción de 60?», y **estropean una buena del motor**, que en español la trata como un gasto que se repite. En inglés el motor solo resta la cantidad una vez.

**Qué contesta la pieza**
1. Con cuánto cierra este mes, con el primer pago dentro y lo programado ya descontado y nombrado (ley 22).
2. Qué pasa mes a mes: lo que deja el mes típico, con la definición que el motor nombra (la mediana de los meses del libro, el mes en curso a medias), y cuánto suma en un año.
3. En cuántos de los últimos seis meses completos quedó menos que esa cantidad, si hubo alguno. La mediana sola puede tapar que los últimos van mal.
4. Si el libro ya tiene un pago de ese nombre («Alquiler»), que se cuenta aparte de él, y cuál sería la diferencia si lo sustituye.

**Cuándo habla:** una sola cantidad; una palabra que dice que es cada mes, o el nombre de algo que se paga cada mes; y una pregunta por si se puede o cuánto queda. Todo lo demás de la frase ha de estar en `palabras.ts`.

**Calla:** ahorrar, ganar, prestar, mandar; a la semana, al año, durante unos meses; subidas y bajadas; lo que se compra una vez («un teléfono de 600»).

**Examen, por idioma:** 16 que tocan y 20 que no deben cambiar. **Puerta:** más aciertos que el motor y que `../frenos-3/junto.ts`, con 0 falsos en lo que toca; de las 20, 0 cambios; lo guardado, ninguna a peor. No pasaré ninguna frase por la pieza antes de la corrida.
