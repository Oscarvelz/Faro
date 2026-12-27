# Informe del trabajo sobre el oído de Faro
Al 27 de diciembre de 2026. Rama `claude/asesor-libro-nuevo-v1`. Motor medido: **1.3.1085**, la última que la rama `source` publica hoy.

## Lo principal
**Las piezas pequeñas mejoran a Faro, pero todavía no están para integrarse a ciegas.** Con todo junto, las respuestas buenas suben siempre. Los falsos bajan en español, pero **en inglés subieron en tres de las cinco últimas rondas ciegas,** y en ninguna ronda con frases nuevas se ha cumplido el tope de 2 falsos por idioma.

- **En los exámenes que hago para cada pieza,** las últimas aciertan entre el 72 % y el 100 %, sin contar el oído. Esos exámenes son de mi misma mano y salen inflados.
- **En la última ronda ciega,** aciertan una de cada tres. Esa es la cifra que se parece a lo que verá una persona.

| Rondas ciegas, 80 frases por idioma: bien (falsos) | Español: Faro solo | con todo | Inglés: Faro solo | con todo |
|---|---|---|---|---|
| `ciego-10` | 17 (18) | **28** (15) | 19 (9) | **28** (15) |
| `ciego-11` | 14 (16) | **29** (14) | 10 (7) | **29** (7) |
| `ciego-12` | 21 (14) | **39** (9) | 14 (14) | **29** (7) |
| `ciego-13` | 9 (9) | **23** (7) | 10 (6) | **22** (8) |
| `ciego-14` | 23 (12) | **27** (5) | 16 (4) | **29** (5) |

Cada ronda lleva frases distintas, más difíciles o menos: sirven para comparar con y sin piezas, no una ronda con otra. Las piezas posteriores a `ciego-14` no tienen aún ronda ciega.

## Qué hay hecho
- **205 filas en el libro de a bordo,** con su carpeta, sus cuentas y su estado: piezas, exámenes, rondas ciegas, recontrastes y defectos del motor. No son 205 mejoras: unas 60 son intentos o rondas que no pasaron, o que pasaron y luego se retiraron, y está dicho en cada una.
- **Todo es PROPUESTO.** No he tocado ningún archivo de la app ni nada fuera de `claude/`, y no he abierto ningún PR.
- **Lo que se integraría es una sola entrada:** `mi-libro/junto.ts`, con `lineas-2/hook.mjs`. Lleva dentro todas las piezas vigentes, en su orden.

Lo que Faro contesta con ellas y antes no, o contestaba mal:

| Tema | Ejemplos |
|---|---|
| Compras | cantidades, ofertas, «¿me deja en rojo una chaqueta de 900?» |
| Tiempo | un día, una fecha, los últimos N meses, desde una fiesta, a mitad de mes |
| Comparar | qué subió, qué bajó, más que antes, a igual tramo del mes |
| Lo que entra | quién paga, cuánto dejó cada fuente, el último ingreso |
| Ritmo y rachas | cuánto por día, días sin gastar, los mayores gastos |
| Hipótesis | dejar de pagar algo, gastar menos, ahorrar N años |
| El libro mismo | cuándo empecé, cuántas cosas anoté |

## Lo que cerré en este último tramo
| Pieza | Español | Inglés | Estado |
|---|---|---|---|
| `cada-o-todo-2`: «¿cada uno o todo?» | 24 de 26 | 25 de 26 | pasa |
| `las-tres`: junta dos piezas | sin examen | sin examen | 686 preguntas viejas pasan a bien y ninguna se pierde |
| `a-ese-dia`: cuánto llevaba a una fecha | 28 de 30 | 30 de 30 | pasa; 1 falso nuevo en un examen viejo |
| `rojo-2`: «¿me deja en rojo?» | 34 de 40 | 29 de 40 | pasa; quedan 5 y 9 falsos que ya daba lo anterior |
| `que-cambio`: qué subió y qué bajó | 30 de 30 | 29 de 30 | pasa; pleno sospechoso |
| `mi-libro`: preguntas sobre el libro | 24 de 30 | 24 de 30 | pasa, justo en el mínimo |
| `ya-cayo`: «¿ya me pagaron?» | 30 de 30 | 22 de 30 | **español pasa, inglés no**; fuera del orden |
| `oido-4`: el oído entrenado | 23 de 35 | 27 de 38 | **no pasa** por una frase de fuera; no está puesto |

En `ya-cayo`, cuatro de las ocho del inglés son ciertas y mi juez no las reconoció. No lo corregí después de correr.

## Que lo nuevo no rompa lo viejo
- **Exámenes viejos,** pasados con todo junto hasta `regresos-2`, sin la familia `huecos`: de 5,052 preguntas con clave, las buenas van de 2,915 a **2,987** y los falsos bajan de 193 a **148**. Se pierden 6. Lo posterior se cruzó pieza a pieza: la única pérdida es la de `a-ese-dia`.
- **La 1.3.1085 no cambió nada** de lo que mido frente a la 1.3.1084.
- **La parte floja es `huecos`:** al cruzarla, Faro con todo junto fallaba 617 de 1,696. `las-tres` y `rojo-2` arreglan muchas, pero las palabras de `rojo-2` salieron de esas mismas frases: ahí no prueban nada.

## Lo que salió mal
- **Escribir reglas por frase rinde cada vez menos.** Cada pieza entiende bien mis maneras de preguntar y poco las de otros.
- **El oído entrenado entiende más frases nuevas,** pero contesta también donde no debe. Es la vía con más futuro y la que falta afinar.
- **Varias piezas pasaron su primer examen y cayeron en el segundo.** Se retiraron.
- Dije una vez que el cruce de `oido-4` estaba limpio y no lo estaba: unas 25 respuestas contestaban otra pregunta. Lo corregí.
- Ocho informes antiguos decían que el examen se subió antes de escribir la pieza, y salieron juntos. Está corregido en la bitácora.

## Lo que queda abierto
- **`ciego-15`:** 160 frases selladas con su pronóstico. **No se han corrido**, así que siguen sirviendo. Es lo primero que haría.
- **`fijos`:** gastos fijos y variables. Examen sellado, sin pieza. Hoy Faro dice «no tengo nada anotado como «variables»» a quien sí los tiene.
- **Defectos nuevos del motor,** varias decenas. Los más nuevos solo los tengo en mis notas de trabajo; los peores van aquí para que no se pierdan:
  - «¿Ya me pagaron este mes?» → «no veo ninguna entrada», con cinco ingresos.
  - «How much was deposited to me in January?» → contesta ahorros.
  - «How many times have I paid for internet?» → 0 veces.
  - «Me sobraron 35 de 200» → suma 235.
  - «¿Cuánto me habían pagado de clases?» → «gastaste $0».
  - «How much had I spent by January 10?» → solo lo de ese día.
  - «¿Cuál es mi gasto fijo más grande?» → el total de los fijos.

## Lo que la casa tiene que decidir
1. Si no hay oído grande en la app, ¿basta con que una pieza gane al silencio y al motor?
2. El tope del 2 % de fuera, ¿sobre qué se cuenta?
3. Con el mes a medias, ¿«qué subió» se compara con los mismos días del mes pasado, como hago, o con el mes entero?
4. «A mediados de enero», ¿es del 1 al 15 o del 11 al 20?
5. ¿Un examen ya corrido puede servir para construir la pieza siguiente?
6. ¿Vale una pieza que pasa en un solo idioma?
7. ¿Vale recontar con un juez corregido después de correr? Decide `ya-cayo` y `uno-a-uno`.
8. ¿Sirven las licencias de lo que usa el oído (GPL y CC BY-SA)?

Las demás preguntas aparcadas están en el informe de cada carpeta.

## Lo que hay que saber antes de fiarse
- **No certifico mi trabajo.** Exámenes, piezas y jueces son de la misma mano; falta que la casa lo reproduzca.
- Los libros y las frases son inventados. No hay datos de nadie.
- El modelo privado del oído no está en la rama, ni nada sacado de él.

## Para retomarlo
1. Mirar si la casa publicó otra versión y, si la hay, recontrastar.
2. Correr y juzgar `ciego-15`.
3. Escribir la pieza de `fijos`.
4. Volver al oído, entrenándolo con más frases corrientes que no son suyas.

La cuenta de cada pieza, una por una, está en `claude/BITACORA.md`.
