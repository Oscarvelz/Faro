# Reglas · `cada-o-todo`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto: a «¿puedo comprar 5 galones a 260?» lo propuesto pregunta «¿$260 es el precio de cada galón o de todo?». Y luego **no entiende la respuesta** si se dice «de todo», «de cada galón», «son 260 en total» o «it's 260 in total». Solo entiende «cada uno», «en total», «each» y pocas más. Quien contesta a la pregunta de Faro se queda sin respuesta.

1. Solo actúa **en el turno siguiente a esa pregunta,** o a «¿cuánto sería en total?». En los demás no hace nada.
2. **De cada una** («de cada galón», «por galón», «es lo que vale uno») → la cuenta de cantidad por precio, y si cabe.
3. **De todo** («de todo», «por los cinco», «ya es el total») → el importe tal cual, y si cabe.
4. **Con otra cifra** («no, 240 en total», «240 cada uno») vale la nueva.
5. **«No sé», «déjalo»** → se dice que sin ese dato no se puede mirar, sin dar cifra.
6. Si la respuesta es otra pregunta, u otra cosa cualquiera, no se toca.
7. Si se dicen las dos cosas («cada uno, bueno, todo») o no queda claro, no se toca.

**Fuera de conversación no cambia nada:** `junto65` es `junto64`. Por eso no se corren las filas sueltas, y sí las conversaciones guardadas.

**Puerta, por idioma:** más bien que `../compra`, 0 falsos, ninguna trampa cambia, 0 turnos guardados a peor.
