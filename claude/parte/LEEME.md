# `parte`: qué parte de lo gastado fue algo, en un período nombrado
**PROPUESTO. Pasa su puerta en los dos idiomas.** Motor **1.3.1078**. Lo propuesto junto pasa a ser **`./junto.ts`** (`junto29`, `Charla29`).

A «¿qué porcentaje de mis gastos fue ropa **en diciembre**?» el motor contesta con el de este mes, desde la 1.3.1077 (`../especimenes-6`).

| De 16 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 0 | 8 | 1 | 12 |
| Todo lo mío junto (`../entera/junto.ts`) | 0 | 8 | 0 | 11 |
| **Con `parte`** | **15** | 1 | **15** | 1 |

- En lo que toca la pieza, 30 de 30. **Un pleno es sospechoso:** palabras, frases y pieza son de la misma mano. Ninguna frase del examen estaba en sus pruebas (`../coladas/antes.ts`).
- Los dos falsos son respuestas del motor que la pieza no coge: «¿qué porcentaje de mis gastos **ha** sido el bus desde octubre?» y «…**has** been clothes since October?». Olvidé esas palabras en el vocabulario sellado y no lo amplié. Lo dije en el pronóstico.
- **Lo mío estropeaba una del motor:** «how much of what I spent last month was on toys?» ya la contestaba bien, y mi `historia` la cambiaba por la suma, sin la parte. Ahora sale entera.
- De las 18 que no deben cambiar, 0 cambios por idioma. Seis de ellas ya estaban en exámenes míos de antes.

## Qué contesta
- «En diciembre de 2026, «Café» fue el 0,7% de lo que te entró: C$130 de C$18,441.»
- «En 2026, «Alquiler» fue el 29,9% de lo que gastaste: C$24,000 de C$80,278.»
- «In January 2027, "Home" was 31.4% of what you spent: $500 of $1,591.»

Lo gastado lleva dentro los envíos a la familia, como lo cuenta el motor este mes, y no lleva cuotas ni abonos (ley 8). **No dice ninguna de las dos cosas en la respuesta**, y quizá debería.

## Lo guardado
Respecto a `../entera/junto.ts`: de 14,104 filas cambia 1, a mejor; de 6,224 turnos, 0.

## No probado
- «¿Y en ropa?» detrás de una de estas preguntas.
- Nombres de gasto con dos palabras y libros con dos categorías del mismo nombre (calla).
- Dos cosas juntas, subcategorías, qué parte fueron las remesas o las deudas.
- «¿Qué parte de lo que gasto…?» sin decir cuándo es del motor, que da este mes.

**Sigue:** `../ciego-6`, con trampas también para esta pieza.

Cómo se rehace, en la 1.3.1078: `$R corre.ts` con `REPITE=1`, `CUENTA=1` o `VER=1`; `FILAS=1`, `CHARLAS=1`; `$R --test *.test.ts`.
