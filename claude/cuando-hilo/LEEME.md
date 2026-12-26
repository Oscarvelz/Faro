# `cuando-hilo`: seguir el hilo de los días

Motor **1.3.1078**, libros sintéticos. Sale de las malas de conversación de `../ciego-7`. **Propuesto; la casa reproduce y adjudica.**

> **No integrar sola.** Pasa su puerta, pero después de correr encontré un defecto que el examen no miraba (abajo). Se cura en carpeta nueva.

## Cuenta (una sola corrida)
| De 16, bien | español | inglés |
|---|---|---|
| El motor | 0 | 0 |
| Todo lo mío, antes (`../frenos-5`) | 4 | 4 |
| **Con esto** | **16** | **16** |
| Falsos, antes y con esto | 3 y 0 | 3 y 0 |
| Cambios en lo que no debía, de 10 | 0 | 0 |

- **Pleno, y por tanto sospechoso.** Las parejas las escribí yo, con las formas de `palabras.ts`; y cinco de los turnos cortos («¿y a principios?», «¿y a mediados?», «¿y en octubre?», «and how much came in?», «and in October?») ya habían pasado por la pieza en mis pruebas, detrás de otra pregunta y en otro libro. Está dicho en `PRONOSTICO.md`, sellado antes de correr.
- Lo guardado: **0 de 6,224 turnos** cambian. Una pregunta suelta no cambia: esta pieza solo actúa desde el segundo turno.

## Qué hace
- «¿cuánto gasté a finales de octubre?» → «¿y a principios?» → «¿y en septiembre?» → «¿y en café?» → «¿y los martes?»: cada turno cambia una cosa y conserva las demás.
- «¿cuánto gasté en Navidad?» → «¿y el año pasado?»: «Del 24 al 25 de diciembre de 2025 no hay gastos anotados.» Antes decía que no había nada llamado «navidad».
- La respuesta siempre dice los días que cuenta.

## Lo que salió mal
**Defecto nuevo, mío, hallado después de la corrida** (`defecto.ts`, `salida-defecto.txt`):
- «¿cuánto gasté a principios de septiembre?» → «¿en qué?» **repite el total**. Antes callaba. Es respuesta a otra pregunta (ley 25). «On what?», igual.
- «¿y en promedio?» también repite el total sin decir que no es un promedio.
- La causa: la pieza toma «qué» y «promedio» por el nombre de una cosa. El examen no tenía ninguna de estas formas, así que el 16 de 16 no lo enseña.
- En `../ciego-7` esas dos preguntas estaban y la pieza las contesta mal: se ve en `salida-repaso.txt`, 098 en los dos idiomas.

**Otros límites:**
- Tras pedir una cosa («¿y en ropa?»), «¿y cuánto me entró?» pasa a todo lo que entró en esos días, sin avisar.
- «¿y a principios?» detrás de «anoche» no se contesta: no hay mes que heredar.
- «¿y en dólares?» sigue dando el mes entero (ya pasaba antes; lo coge `hilo`).
- Al cambiar de mes, los días sueltos («los martes») dejan de contar todo el libro y pasan a ese mes; la respuesta lo dice.

## Pronóstico contra resultado
Dije 14 y 13, y 5 y 4 antes. Salió 16 y 16, y 4 y 4.

## Sigue
`../en-que`: «¿en qué?» desglosa, «¿en promedio?» divide o calla.
```
$N corre.ts; CUENTA=1 VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 $N corre.ts; $N repaso.ts; $N defecto.ts
```
