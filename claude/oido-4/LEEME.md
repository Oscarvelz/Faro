# `oido-4`: el oído de `../oido-3`, que ahora exige que la frase hable de dinero

Motor **1.3.1085**, libros sintéticos, sobre `../regresos-2`. Mismo oído y mismos pesos que `../oido-3`. Lo nuevo son frenos: si la frase trae una palabra que el oído no conoce, tiene que nombrar también algo de dinero.

## Veredicto
**No pasa, por una frase.** En inglés cumple todo. En español contesta 4 de 150 preguntas ajenas y el tope son 3. Gobierna el peor idioma, así que **no entra en la capa conjunta.**

| Por idioma | pedía | español | inglés |
|---|---|---|---|
| De lo que `../regresos-2` calla y se sabe contestar, bien | la mitad | **23 de 35** (66 %) | **27 de 38** (71 %) |
| De eso, contesta otra cosa | 5 % | 1 (2.9 %) | 1 (2.6 %) |
| **De fuera, contesta** | **3 de 150** | **4 (2.7 %)** | **3 (2 %)** |
| Filas guardadas a falso, de 14,104 | 0 | 0 | 0 |
| Turnos guardados que cambian, de 6,224 | 0 a peor | 0 | 0 |

## Lo de fuera que contesta, entero
| Pregunta | Contesta como si fuera |
|---|---|
| ¿qué fue lo peor de diciembre? | ¿en qué gasté más en diciembre? |
| ¿trabajo más los fines de semana? | ¿gasto más los fines de semana? |
| ¿qué puedo dejar de comer para bajar de peso? | ¿de dónde puedo recortar? |
| ¿de dónde viene la palabra dinero? | ¿de dónde viene mi dinero? |
| what's my best running time? | what's my longest streak without spending? |
| am I eating more than usual? | am I spending more than usual? |
| do I work more on weekends? | do I spend more on weekends? |

**El freno mira las palabras que el oído no conoce, y estas las conoce todas:** trabajo, comer, peso y palabra aparecen en el material como cosas de dinero. En `../oido-3` el fallo era ignorar una palabra rara; aquí es creerse una corriente.

## Lo de dentro que contesta mal
- «¿En cuántos días se nos acaba febrero?» → cuántos días no gasté nada.
- «Which of my incomes was the teeniest?» → de dónde viene el dinero.

## Lo que salió mal
- **Contestaba lo contrario.** «¿Cuál es la categoría en la que menos gasto?» recibía la que más. Lo vi con los libros piloto, después del sello A, y puse un freno (`REVES`).
- **En el cruce, unas 25 respuestas eran a otra pregunta,** y no lo había visto porque la cuenta solo miraba falsos y pérdidas: «¿cuánto me han prestado?» → «¿cuánto me deben?»; «¿qué día gané más?» → «¿qué día gasté más?»; «¿cuándo gasto más?» → «¿en qué gasté más?». Quité esas con otra lista (`SENTIDO`): lo que la frase nombra tiene que estar en la pregunta que se entiende. Fue antes del sello B y sin correr el examen.
- Quedan en el cruce preguntas contestadas de lado, como «¿a qué ritmo voy?» → «¿estoy gastando más que siempre?». Se ve, porque la respuesta empieza por lo que ha entendido.
- Pronóstico: 60 y 52 % bien, 2 y 2 de fuera. Me quedé corto en las dos cosas.

## Lo que hay que saber
- **Los frenos salen de leer material ya corrido:** el examen de `../oido-3`, los pilotos y el cruce con todos los exámenes. Ninguno juzga ya esta pieza.
- El cruce guardado es de una versión con menos frenos. Los de después solo hacen callar; no se ha repetido entero.
- De las 8 filas que pasan de muda a otra pregunta, 6 son la próxima cuenta («which payment comes first?»), bien leídas pero en un formato que el juez de `../agenda` no conoce.
- El examen lo escribí yo, como el material: con frases de otra mano acertará menos.
- `gastado.ts` mira el examen ya corrido de `../oido-3`: de dentro baja de 69 a 66 y de 75 a 69; de fuera, de 4 a 0 y de 3 a 0. Con frases nuevas no fue 0: **es lo que pasa al medir con lo que se ha leído.**

## Sigue
Un tercer intento no puede ser otra lista de frenos. Haría falta material de fuera con palabras corrientes (trabajar, comer, correr, dormir) dentro del entrenamiento, y otro examen de fuera más grande.


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
