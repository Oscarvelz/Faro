# `oido-3`: llevar una frase libre a la pregunta que alguna pieza ya sabe

Motor **1.3.1085**, libros sintéticos, sobre `../regresos-2`. Es un oído pequeño, hecho con frases mías: reparte la frase entre 31 familias de preguntas y «otra». Solo habla cuando todo lo demás calla, y empieza diciendo cómo ha entendido: «Entiendo: «¿de dónde viene mi dinero?»…».

## Veredicto
**No pasa: contesta demasiado a lo que no es suyo.** De fuera habla en 4 de 110 en español y 3 de 110 en inglés, y el tope era el 2 %. Lo demás de la puerta lo cumple de sobra.

| Por idioma | pedía | español | inglés |
|---|---|---|---|
| De lo que `../regresos-2` calla y se sabe contestar, bien | la mitad | **68 de 96** (71 %) | **72 de 120** (60 %) |
| De eso, contesta otra cosa | 5 % | 1 (1 %) | 3 (2.5 %) |
| **De fuera, contesta** | **2 %** | **4 de 110 (3.6 %)** | **3 de 110 (2.7 %)** |
| Falsos nuevos en `../ciego-13` y `../ciego-14` | 0 | 0 | 0 |
| Guardado a peor | 0 | 0 | 0 |

De las 190 frases de dentro por idioma, las que contestan lo mismo que la pregunta llana o sus mismas cifras pasan de 52 a 120 en español y de 38 a 110 en inglés. El motor solo, 29 y 21.

**Lo guardado:** 111 de 14,104 filas y 0 de 6,224 turnos; ninguna pasa a falso. **El cruce, antes de sellar la pieza:** no se pierde ninguna que `../regresos-2` tuviera bien.

## Lo de fuera que contesta, entero
| Pregunta | Contesta como si fuera |
|---|---|
| ¿cuál fue el regalo más caro que me dieron? | ¿cuál fue mi gasto más grande? |
| ¿qué día fue el concierto? | ¿qué día gasté más? |
| ¿cuántos días llevo sin fumar? | ¿cuántos días no gasté nada? |
| ¿por qué está tan cara la vida? | ¿por qué gasté tanto? |
| what's the most expensive city to live in? | what did I spend the most on? |
| am I fatter than last month? | did I spend more this month than last month? |
| when did they last raise my rent? | what was my last expense on Rent? |

La causa es una: la frase trae una palabra que dice de qué va («concierto», «fumar», «city»), el oído la ignora y se queda con el resto.

## Lo de dentro que contesta mal
- «¿Cuál es mi gasto más fresco?» → el más grande.
- «What's been my poorest income?» → lo que entró este mes.
- «What's the value of my typical purchase?» → el gasto más grande.
- «Am I living above what I earn?» → de dónde viene el dinero.

En los cuatro se ve, porque empieza por lo que ha entendido.

## Qué contesta ahora
| Se pregunta | Se entiende |
|---|---|
| ¿a cuál de mis trabajos le saco más jugo? | ¿qué ingreso me dio más? |
| ¿qué mes me costó un ojo de la cara? | ¿en qué mes gasté más? |
| ¿cuántos días cerré la cartera en enero? | ¿cuántos días no gasté nada en enero? |
| ¿dónde le meto tijera? | ¿de dónde puedo recortar? |
| what puts bread on my table? | where does my money come from? |
| which month left my wallet shaking? | which month did I spend the most? |

## Lo que salió mal
- **La primera versión estropeaba lo guardado.** Cambiaba 281 filas y 74 turnos, y 11 preguntas pasaban a falso: tomaba «el mes anterior» por una comparación, «who's in debt to me?» por lo que debo yo, y «a ver» por «¿cuánto gasté?».
- **Los frenos los puse mirando** las filas guardadas, el cruce, `../ciego-13` y `../ciego-14`, en cinco vueltas. **Ninguno de los cuatro sirve ya para juzgar esta pieza.** El examen no se había corrido.
- El pronóstico era 50 % y 45 % bien, y 1 % de fuera: me quedé corto en lo primero y en lo segundo.

## Lo que hay que saber
- **El examen lo escribí yo, como el material.** El acierto con frases de otra mano será menor: con mi propio material fuera de muestra da el 57 y el 52 %.
- El material es mío y los pesos salen de él; los vectores de palabras son los públicos (CC0) de `../oido-chico`. **No salen del oído de Faro** ni de su grande, y nada de ellos está en la carpeta.
- Familias donde sigue flojo: resumen y lo que debo, en inglés; ingreso más chico, en los dos.

## Lo que no se ha probado
- El tiempo que tarda en un teléfono.
- Frases con faltas de ortografía a propósito, salvo las que ya había en lo guardado.

## Preguntas aparcadas
- ¿Vale que el oído reescriba la pregunta entera, si la respuesta empieza diciendo «Entiendo: …»?

## Lo que sigue
`../oido-4`: la misma pieza, callada cuando la frase trae una palabra que no conoce, con examen nuevo. **Mientras tanto esta no se propone.**

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
`dev.py` y `dev.ts` rehacen la medida fuera de muestra con el propio material; `entrena.py` rehace los pesos.
