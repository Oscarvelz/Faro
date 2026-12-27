# `que-cambio`: qué subió, qué bajó y qué cambió de un mes a otro

Motor **1.3.1085**, libros sintéticos, sobre `../rojo-2`. «¿Qué categoría bajó más este mes?» recibía la que más se llevó. Ahora compara de verdad: un mes entero contra el anterior entero, y este mes contra **los mismos días** del pasado.

## Veredicto
**Pasa.** Es PROPUESTA; la casa reproduce y decide.

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 30 con clave | 24 | 0 | 0 | **30** |
| Inglés, 30 con clave | 24 | 1 | 3 | **29** |
| Falsos | 0 | 1 y 0 | 1 y 0 | **0 y 0** |
| Trampas que cambian, de 22 | 0 | | | **0 y 0** |
| Filas guardadas, de 14,104 | 0 a peor | | | 1 cambia, sin clave |
| Turnos guardados, de 6,224 | 0 a peor | | | **0** |
| Cruce, 12,950 preguntas | 0 a peor | | | 16 cambian, sin clave, leídas |

**Treinta de treinta es sospechoso:** las frases, las palabras y las reglas son de la misma mano y del mismo rato. No dice cuánto acertará con frases de otros.

| Se pregunta | Contesta |
|---|---|
| ¿qué categoría subió más este mes? | Del 1 al 17 de febrero contra los mismos días de enero: lo que más subió fue «Transporte», de C$230 a C$441, C$211 más… |
| ¿cuál categoría disminuyó más este mes? | …ninguna categoría bajó. |
| ¿qué cambió de diciembre a enero? | …gastaste $1,815, y antes $1,730. Lo que más subió: «Alimentos», de $342 a $369, $27 más. Ninguna categoría bajó. |

## Lo que falla
- **«What's my smallest category?»** calla. En español, «¿cuál es mi categoría más pequeña?» sí contesta.
- **«¿Qué gasto subió más?» se contesta por categorías,** no por conceptos. Se ve en la respuesta, pero no se avisa.

## Lo que salió mal
- **Los dos frenos salen del cruce, no del examen.** «¿Gasté más en enero que en diciembre?» pregunta por el total, y «de noviembre a enero, ¿en qué gasté más?» por lo que más se llevó; la pieza contestaba las dos con lo que más subió. Los puse antes del sello B.
- Una prueba enseñó que «shot up» no se leía si detrás venía «my»: arreglado antes de correr.

## Lo que hay que saber
- **El motor sigue contestando «¿cuál es la categoría que más creció?»** con un mes a medias contra uno entero. Está en las reglas que no se toca: es un espécimen. La misma pregunta, dicha de dos maneras, da hoy dos cuentas distintas.
- Aparcada: con el mes a medias, ¿se compara a igual tramo, como aquí, o con el mes pasado entero?
- Sin probar: el primer mes del libro en el examen, y libros con categorías repetidas o con tarjetas.

## Sigue
Lo mismo por concepto («¿qué gasto subió?») y por ingreso («¿qué me entró menos?»).


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
