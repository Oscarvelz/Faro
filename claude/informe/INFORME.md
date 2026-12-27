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

## El oído grande (el codificador de 245 MB)
Es el modelo que ya tiene Faro: oye la frase, adivina una de 63 familias y hace la pregunta fija de esa familia, o enseña tarjetas. Lo medí sobre la 1.3.1060.

**Oye bien y contesta mal.** En `segundos/` acierta la familia en 664 de 834 frases (80 %). Pero después pierde el monto, el mes o el nombre, porque no vuelve a usar la frase.

| Turnos que el motor callaba | Libro nuevo | Libro ×12 |
|---|---|---|
| Los que oye | 370 | 9,696 |
| Contesta solo | 6 | 1,092 |
| … y acierta | **0** | **0** |
| Ofrece tarjetas | 308 | 6,828 |
| … y alguna lleva a la respuesta | 12 | 846 |

Con él, los mudos del ×12 bajan de 9,778 a 1,968, y los falsos **suben en 1,057**. Está en `asesor-libro-nuevo/`.

**¿Cuánto codificador hace falta?** Para las piezas que ya ganaban, ninguno: 0 MB. Probé la base entera, recortada a 1, 2, 4, 6 y 8 capas, y sin ella. La entera suma pocas filas (en conversión, ninguna; en entradas, 9). Los pesos de esas piezas ocupan entre 43 y 86 KB. Es un estudio con filas ya vistas, no un examen (`mina-oido/`).

**Los oídos pequeños que entrené,** con frases mías y vectores públicos, 1.6 MB por idioma en el primero:

| Oído | Bien, es / en | De fuera | Estado |
|---|---|---|---|
| `alumna/` (acierta la familia) | 57 % / 58 %; la grande, 77 % / 82 % | — | cerrada; no reemplaza a la grande |
| `oido-chico/` | de 19 y 12 a 56 y 45, de 100 | 7 de 240 | entera no pasa |
| `oido-chico-2/` | examen A: de 11 y 11 a 27 y 25, de 72; B: de 6 y 6 a 18 y 18 | 1 de 240 | **propuestas cuatro familias:** «¿ya pagué X?», exportar, disponible y ahorro a futuro |
| `oido-3/` | 68 de 96 / 72 de 120 de lo que se callaba | 4 y 3 de 110 | no pasa por lo de fuera |
| `oido-4/` | 23 de 35 / 27 de 38 | 4 y 3 de 150 | no pasa por una frase |

Lo que les falta es callar ante lo ajeno: «¿trabajo más los fines de semana?» recibe «¿gasto más los fines de semana?».

## La minería
Consiste en partir el territorio de la cabeza grande en piezas pequeñas, familia por familia.

1. **Primeras cuatro tajadas** (`tajadas-oido/`): conversión, entradas y gastos le ganan a la grande y al silencio. **Deudas, no.**
2. **Segunda pasada** (`mina-oido/`): «me deben», 42 de 71 (la grande, 0); gastos rehecha, 143 de 286 (la grande, 2); historia gana en su tercera versión. Del mapa de las 63 familias salen 3 con tajada, 18 que solo piden manos y 42 de nada.
3. **Factibilidad** (`mina-factibilidad/`): 54 de 101, sin falsos; la grande, 0. Aquí salió que «¿puedo gastar X?» no restaba lo programado.
4. **Remesas** (`mina-remesas/`): 79 de 155, sin falsos; la grande, 0.
5. **Las otras familias de solo manos,** cada una en su carpeta:

| Familia | Primer examen: motor → con la pieza | Segundo examen, frases nuevas |
|---|---|---|
| Extremos | 19 → 89 de 136 | — |
| Frecuencia | 55 → 120 de 136 | — |
| Promedio | 47 → 145 de 160 | — |
| Estacionalidad | 38 → 126 de 152 | — |
| Ranking | 41 → 118 de 132 | — |
| Contrafactual | 36 → 108 de 112 | — |
| Calendario | 21 → 118 de 132 | — |
| Agenda | 24 → 100 de 128 | — |
| Reparto | 13 → 74 de 82 | 26 → **67** de 104 |
| Identidad y cargo | 39 → 91 de 96 | 23 → **56** de 108 |
| Hipotético | 6 → 70 de 72 | 4 → **66** de 104 |
| Simulador | 16 → 78 de 80 | 28 → **72** de 104 |
| Ahorros | 42 → 88 de 88 | 54 → **92** de 108 |
| Seguro | 20 → 84 de 88 | 38 → **72** de 108 |
| Faro mismo | 19 → 48 de 48 | 32 → **54** de 96 |

**El segundo examen es el que vale.** Con frases nuevas, nueve piezas bajan de casi el 100 % a 66 % en español y 57 % en inglés. Siguen siendo unas tres veces mejores que el motor solo (21 % y 23 %) y no dieron ningún falso. En la tabla faltan dos de esas nueve, «rojo» y «si no pago», que nacieron después. En las que llevan «—» no hay segundo examen propio: su cifra está inflada.

6. **Las 42 de «nada»** (`nada/`): 30 confirmadas. Las otras 12 parecían prometer (93 y 91 de 96) y **ninguna pasó el segundo examen**. De ahí se salvó metas, a la quinta mano (`metas-6/`).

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

**Todo el trabajo automático, entrada por entrada, está en `claude/informe/ANEXO.md`:** las 205, pasaran o no, con fecha y cuentas.
