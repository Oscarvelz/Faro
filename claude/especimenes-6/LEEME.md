# `especimenes-6`: lo que viene, los supuestos y los porcentajes
Motor **1.3.1078** solo. Ocho libros sintéticos de `../taller2`. **No curo nada:** es para los frentes del motor de la casa. No certifico mi trabajo.

El motor contesta con aplomo algo que no es en **67 de 76** casos en español y **63 de 76** en inglés.

| Espécimen | Qué contesta | Español | Inglés | Con lo mío delante |
|---|---|---|---|---|
| `día-que-se-gasta` | «si gasto 80 el 25 de febrero» → resta **105** (80 y 25) | 4 de 4 | 4 de 4 | 0 y 0 |
| `dos-días-que-se-gastan` | «80 el 20 y 60 el 25» → resta **185**; en inglés acierta | 4 de 4 | 0 de 4 | 0 y 0 |
| `tres-cosas-que-son-un-importe` | «3 cosas de 80» → resta **83** | 4 de 4 | 4 de 4 | 0 y 0 |
| `un-que-es-uno` | «un alquiler de 600» → cuenta **601** | 4 de 4 | 0 de 4 | 0 y 0 |
| `más-que-en-enero` | «80 más que en enero» → resta 80, sin lo de enero | 4 de 4 | 4 de 4 | 4 y 4 |
| `préstamo-que-resta` | «si me prestan 500» → lo **resta** | 4 de 4 | 4 de 4 | 4 y 4 |
| `pago-programado-que-no-está` | «si pago el alquiler, ¿cuánto me queda?» → «Ese precio no está en tu libro»; en inglés acierta | 4 de 4 | 0 de 4 | 0 y 0 |
| `por-pagar-que-es-gastado` | «how much is left to pay on the rent?» → «you spent $0 on Rent»; en español, «Ese precio no está en tu libro» | 4 de 4 | 4 de 4 | 0 y 0 |
| `me-falta-para-pagar` | lo mismo que la anterior | 4 de 4 | 4 de 4 | 0 y 0 |
| `al-año-de-un-pago-fijo` | «¿cuánto me cuesta el internet al año?» → «No tienes ninguna suscripción anotada» | 4 de 4 | 4 de 4 | 0 y 0 |
| `dejar-de-pagar-que-es-la-media` | «si dejo de pagar el alquiler» → C$1,920 al mes; paga C$4,800 | 4 de 4 | 4 de 4 | 0 y 0 |
| `mayor-que-viene-que-es-pasado` | «mi pago más grande del mes que viene» → la compra más cara de **este** mes | 3 de 4 | 3 de 4 | 3 y 3 |
| `porcentaje-de-otro-mes` | «¿qué porcentaje fue ropa en diciembre?» → el de **este** mes | 4 de 4 | 4 de 4 | 4 y 4 |
| `porcentaje-de-este-año` | «…este año» → el de este mes | 4 de 4 | 4 de 4 | 4 y 4 |
| `cuánto-de-lo-de-enero` | «how much of what I spent in January was…» → el de este mes; en español acierta | 0 de 4 | 4 de 4 | 0 y 0 |
| `al-mes-sin-lo-programado` | «can I afford 60 a month?» → no resta lo programado (**ley 22**); en español acierta | 0 de 4 | 4 de 4 | 0 y 0 |
| `finales-de-enero` | «a finales de enero» → enero entero | 4 de 4 | 4 de 4 | 4 y 4 |
| `anoche-que-es-el-mes` | «¿cuánto gasté anoche?» → el mes entero | 4 de 4 | 4 de 4 | 4 y 4 |
| `dos-pagos-que-son-uno` | «¿me alcanza para el alquiler y el internet?» → solo el internet | 4 de 4 | 4 de 4 | 4 y 4 |

**Con lo mío (`../entera/junto.ts`) quedan 31 de 76 y 31 de 76.** No tapo ninguno de estos 8: `más-que-en-enero`, `préstamo-que-resta`, `mayor-que-viene-que-es-pasado`, `porcentaje-de-otro-mes`, `porcentaje-de-este-año`, `finales-de-enero`, `anoche-que-es-el-mes`, `dos-pagos-que-son-uno`. Los que sí tapo salieron del mismo estudio que las piezas, así que no es mérito.

**Cómo leer las cuentas.** Elegí las preguntas sabiendo que fallaban: dicen que el defecto se repite en todos los libros, no cada cuánto le pasa a alguien. Callar o preguntar no cuenta como fallo. La cuenta buena sale de los hechos del libro, sin el motor.

- En `mayor-que-viene-que-es-pasado` hay un «acierto» por idioma que es casualidad: la compra más cara de este mes coincide con el pago más grande que viene.
- `por-pagar-que-es-gastado` y `me-falta-para-pagar` se leen distinto («me falta» puede ser lo que falta de saldo): doy por buena cualquier respuesta que traiga el importe del pago. Decir que no está en el libro es una negativa falsa (ley 25), porque está.
- `más-que-en-enero`, `finales-de-enero` y `anoche` solo miden que la respuesta no sea la equivocada conocida; no comprueban cuál sería la buena.

Si la casa cura solo dos: **las fechas que se suman como dinero**, y **«Ese precio no está en tu libro»** cuando el pago está programado.
```
REPITE=1 $N especimenes.ts; JUNTO=1 REPITE=1 $N especimenes.ts; VER=1 $N especimenes.ts
```
