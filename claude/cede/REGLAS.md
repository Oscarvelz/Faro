# Reglas · `cede`: que mis piezas cedan cuando el motor ya contesta
Escritas antes de la pieza. Motor: 1.3.1071 y la nueva, 1.3.1072.

- **Por qué:** en `../conjunto2` la fila estropea 17 respuestas buenas del motor. Unas ya tienen quien las cuide (`../oido-chico-2` para «¿ya pagué X?»); otras no.
- **La pieza:** mira lo que la fila iba a tomar y, en pocos casos, se lo quita para que conteste el motor. No escribe nada ni toma ninguna pregunta nueva.
- **Los vetos previstos,** cada uno con su razón:
  1. `historia` no pregunta «¿cuánto gasté?» por un bolsillo de ahorro si la frase no dice «gasté»: lo apartado no es gasto (ley 10).
  2. Si el motor reconoce el pago fijo y dice si salió, `historia` no lo cambia por cuánto se gastó, salvo que se pregunte cuánto.
  3. `cargo` no toma «¿con qué cuenta pago N?».
  4. «Tengo N ahorrados, ¿o no?» no es «¿puedo gastar N?».
  5. La última entrada de dinero no es una remesa si nadie dice quién la mandó ni que la mandaron.
  6. Si la pregunta que iba a hacer la pieza no obtiene respuesta y la original sí, vale la original.
- **Dónde mirar que no estropee:** 48 filas de fuera por examen, que son de mis piezas de verdad. Ahí nada debe cambiar.

## Dos exámenes en un archivo
A, corto; B, con rodeos. Cada uno: 42 filas de dentro y 24 de fuera por idioma. Los libros son los ocho de `../veto-historia`. Los vetos 3 a 6 se prevén por fallos vistos en `../conjunto2`; ninguna de esas frases está aquí.

## Puerta
1. En cada examen e idioma, más aciertos que la fila sola, ninguno suyo falso y **ninguno estropeado**.
2. De las 96 filas de fuera, **0 cambiadas**. Es más duro que el 2 % porque la pieza solo quita.
3. En los exámenes viejos, ninguna buena estropeada sin declararla.

El veto 6 no tiene examen propio: solo lo miran los exámenes viejos. Una corrida por versión.
