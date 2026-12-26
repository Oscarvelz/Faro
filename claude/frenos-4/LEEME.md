# `frenos-4`: un gasto y un pago, «en total», y cinco cosas que ahora se callan

Motor **1.3.1078**, libros sintéticos. Sale de las diez malas de `../ciego-6`. **Propuesto; la casa reproduce y adjudica.**

## Cuenta (una sola corrida)
| De 16, bien | español | inglés |
|---|---|---|
| El motor | 0 | 0 |
| Todo lo mío, antes | 0 | 2 |
| **Con esto** | **15** | **16** |
| Falsos con esto | 1, del motor | 0 |

- En lo que toca, **15 de 15 y 16 de 16: pleno, y por tanto sospechoso.** Las frases las escribí yo, con el vocabulario delante.
- **Trampas:** la pieza frenada no habla en ninguna de las 15 y 15 (antes hablaba en 5 y 4). Es otro pleno sospechoso, y parte del mérito no es mío: el motor ya hablaba en 9 y 9.
- Lo que no debía cambiar: 0 de 22 y 0 de 22. Lo guardado: **0 de 14,104 filas y 0 de 6,224 turnos.**
- **Pasa la puerta en los dos idiomas.**

Ejemplo: «si gasto 80 el 20 y pago el alquiler el 25, ¿cuánto me queda?» → antes sumaba los días ($125). Ahora: «Alcanza: con $80 el 20 de febrero de 2027, febrero cerraría con $1,032. Ahí ya está descontado «Alquiler», $310, que sale el 26…».

## Lo que salió mal
- **En conversación, «¿puedo pagar dos suscripciones de 40?» sigue mal.** Suelta la contesta esta pieza; dentro de una conversación `monto` pasa antes y la trata como un gasto de una vez. Lo vi después de la corrida, al repasar las trampas (`salida-repaso.txt`). El examen solo mide frases sueltas y no lo enseña. Sigue en `../primera`.
- «2 entradas por 90 **las dos** en total»: calla y el motor cuenta $92.
- **Callar no es contestar.** De las diez malas, cinco se quedan con el motor, que tampoco acierta: a «¿qué porcentaje de lo que gasté en alquiler fue en enero?» da la cifra de enero sin porcentaje; en inglés contesta por este mes.
- El freno de «para algo» callaba cuatro respuestas buenas viejas («¿qué me queda para mí?»). Lo estreché **mirando esas filas**, así que el «0 de 14,104» no es una prueba independiente.
- «how much do I have for food this month?» la coge `historia` y contesta lo gastado, no lo que hay. Ya pasaba antes; sigue pendiente.

## Declarado
- El pronóstico dice que ninguna frase de mis sondas está en el examen. **Falta un matiz:** la sonda «para zapatos, ¿cuánto me queda este mes?» contiene entera «¿cuánto me queda este mes?», que es una de las 22. No está entre las que miden.
- «3 things for 80» sin «total» sigue dando las dos cuentas (`../frenos-3`).
- Si dices que pagas el alquiler otro día de este mes, la respuesta nombra el día del libro, no el tuyo. La cuenta del mes no cambia.

## Pronóstico contra resultado
Dije 8 y 8 de 10, 5 y 4 de 6, y 13 y 12 trampas. Salió 10 y 10, 5 y 6, y 15 y 15. Acerté la que fallaba («las dos en total»).

## No probado
Dos gastos y un pago; un gasto y dos pagos; el pago del mes que viene; y todo esto como segundo turno de una conversación.
```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; $N repaso.ts
```
