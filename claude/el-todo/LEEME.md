# `el-todo`: si no se entiende el resto de la pregunta, no se da el total

Motor **1.3.1085**, libros sintéticos, sobre `../dobles-3`.

## Veredicto
**Pasa la puerta en los dos idiomas.** El margen en lo guardado me costó dos arreglos: léase «Lo que salió mal».

| De 26 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../dobles-3` · **esto** | 13 · 13 · **23** | 6 · 6 · **16** |
| Falsos: motor · **esto** | 12 · **2** | 14 · **4** |
| Mudo u otra pregunta: motor · **esto** | 1 · **1** | 6 · **6** |
| Trampas que cambian, de 28 | **0** | **0** |

**Lo guardado:** cambian 46 de 14,104 filas, ninguna a peor (ya fallaban, o son de fuera), y 33 de 6,224 turnos: en todos el motor daba el total de este libro como si fuera lo gastado por Dana o por Ramiro, la mitad que toca a cada cual, o lo de otro libro.

## Qué hace
Va por fuera de todo. No lee la pregunta: mira la respuesta del motor. Si es el total de un período y en la pregunta sobra algo que la respuesta no nombra, no da el total y dice qué no ha sabido leer.

| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuánto gasté el día que vino mi suegra?» | todo lo del mes | No he sabido leer «el día que vino mi suegra» con lo que hay en tu libro, y no te doy todo lo que gastaste… Si me dices la categoría, el concepto o la fecha, te lo busco. |
| «¿cuánto pagué por la mudanza en octubre?» | todo lo de octubre | No he sabido leer «por la mudanza»… |

## Lo que salió mal
- **La primera medida cambiaba 99 filas, 33 a peor:** callaba «el finde», «el tercer trimestre», «los últimos tres meses», y negaba cosas de la app como deudas o metas. Ahora solo actúa sobre lo que contesta el motor, y con dos listas de palabras (tiempo y app).
- **La segunda cambiaba 51 turnos, 18 a peor:** callaba «how much did we both spend», que en un libro de pareja sí es el total, y las frases que dictan algo antes de preguntar («Got paid 140… How much has come in?»). Ahora las deja.
- Los dos arreglos son de antes de correr el examen. Lo guardado, por tanto, ha servido para corregir la pieza: su 0 a peor no es una medida ciega.

**Los seis falsos que quedan no son totales, y la pieza no los ve:**
- «¿Cuánto se me va en antojos?» y «how much went on treating the folks at work?» → el dinero para gustos de hoy.
- «¿Cuánto gasté por internet?» → «gastaste $0 en Internet».
- «How much did I spend the day my m**other**-in-law came over?» → «you spent $293 on **Other**».
- «How much did I spend when the fridge broke?» → lo que queda y los pagos que vienen.
- «How much went out in October because I didn't cook?» → lo de este mes.

## Lo que no se ha probado
Qué prefiere quien pregunta: este aviso, o el total con el aviso delante. Lo dejo aparcado.

## Pregunta aparcada
Cuando no se entiende parte de la pregunta, ¿se calla el total, como aquí, o se da diciendo qué no se ha tenido en cuenta?

## También aquí
`dobles-2-viejo.ts` y `salida-dobles-2-viejo.txt`: la puerta de `../dobles-3` pedía no perder nada en el examen de `../dobles-2`, y la cerré sin comprobarlo. Comprobado después: 54 de 54 iguales.

## Lo que sigue
- Los falsos que no son totales.
- En inglés el motor calla en 5 de estas; ahí no hay nada que tapar.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
$H dobles-2-viejo.ts
```
Lo propuesto, junto: `junto.ts` (`junto63`, `Charla63`), con `../lineas-2/hook.mjs`.
