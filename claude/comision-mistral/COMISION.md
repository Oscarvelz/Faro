# Comisión para Mistral · frases para los oídos de Faro
Dos pedidos, un documento cada uno. **El primero va a Claude. El segundo, solo a la casa:** Claude no debe verlo hasta que el oído nuevo esté sellado.

**Para qué.** Faro lleva las cuentas de una persona y contesta preguntas sobre su libro. A veces no reconoce una pregunta por la forma de decirla, y contesta otra cosa. Estas frases enseñan a un oído pequeño a reconocerlas.

## Antes de empezar
- **Modelo:** uno de licencia Apache 2.0, como Mistral Small 4 o Ministral 3. Hay que anotar el nombre exacto, por dónde se usó y la fecha.
- **La búsqueda en la web, apagada.** Las condiciones de Mistral no dejan entrenar con lo que trae de otras páginas.
- **Los dos pedidos, en conversaciones distintas.** Por tandas: una clase y un idioma cada vez.
- **Ninguna frase de los pedidos de Grok** se le enseña ni se mezcla con estas.

## Lo que se pide, por cada clase
Frases que diría una persona de verdad por teléfono o por escrito, con la misma respuesta que la pregunta modelo. En español de varios países y en inglés de Estados Unidos; el inglés, escrito en inglés, no traducido.

| Clase | Pregunta modelo en español | En inglés |
|---|---|---|
| entro | ¿cuánto entró en enero? | how much came in in January? |
| gasto | ¿cuánto gasté en enero? | how much did I spend in January? |
| gastos | ¿cuántos gastos hice en enero? | how many expenses did I have in January? |
| fuente-mayor | ¿qué ingreso me dio más? | which income brought me the most? |
| fuente-menor | ¿cuál fue mi ingreso más chico? | what was my smallest income? |
| mes-barato | ¿en qué mes gasté menos? | which month did I spend the least? |
| dia-caro | ¿qué día gasté más? | which day did I spend the most? |
| media-dia | ¿cuánto gasto al día en promedio? | how much do I spend a day on average? |
| media-semana | ¿cuánto gasto a la semana en promedio? | how much do I spend a week on average? |
| dias-quedan | ¿cuántos días faltan para fin de mes? | how many days are left until the end of the month? |
| queda | ¿cuánto me queda este mes? | how much do I have left this month? |
| tope | ¿cuánto puedo gastar al día? | how much can I spend a day? |
| cierre | si sigo así, ¿cómo cierro el mes? | if I keep going like this, how do I end the month? |
| compara | ¿gasté más este mes que el mes pasado? | did I spend more this month than last month? |
| balance | ¿gasto más de lo que gano? | do I spend more than I earn? |
| resumen | ¿cómo me fue en enero? | how did I do in January? |
| me-deben | ¿cuánto me deben? | how much am I owed? |
| tengo | ¿cuánto tengo en total? | how much do I have in total? |
| recorte | ¿de dónde puedo recortar? | where can I cut back? |
| repetido | ¿hay algún gasto repetido? | do I have any repeated expense? |
| pagado | ¿ya pagué el alquiler? | did I already pay the rent? |
| disponible | ¿cuánto puedo gastar este mes? | how much can I spend this month? |
| exportar | ¿cómo exporto mi libro? | how do I export my book? |
| ahorro-futuro | ¿cuánto tendré apartado en diciembre? | how much will I have set aside by December? |

## Cuentas
| | Por clase e idioma | De fuera, por idioma | Total |
|---|---|---|---|
| **Pedido 1, material** | 80 | 800 | 5.440 |
| **Pedido 2, examen** | 10 | 200 | 880 |

De fuera: preguntas que no van del libro de la persona. La mitad, vecinas: «¿cuánto gana un maestro?», «which month has the fewest days?».

## Formas
- Ninguna frase repetida ni cambiada en una sola palabra. Como mucho, 8 de 80 empiezan igual.
- La mitad, sin las palabras de la pregunta modelo. Una de cada cinco, coloquial. Una de cada diez, sin signos ni tildes.
- Una pregunta por frase, de 3 a 14 palabras. Sin montos.
- Una por línea: `idioma | clase | frase`. Las de fuera, con la clase `fuera`.

## Exclusiones
- Ningún nombre de persona, empresa o caso real. Meses y categorías corrientes, sí.
- Nada copiado de libros, foros o conjuntos de datos: escritas para esto.
- Los dos pedidos no comparten ninguna frase. Al llegar, se quitan las que coincidan con un examen de la rama, sellado o ya corrido.
