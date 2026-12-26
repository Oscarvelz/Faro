# `especimenes-5`: los períodos que el motor lee mal

Motor **1.3.1076** solo. Doce libros sintéticos, los de `../otra-cosa`. **No curo nada:** es para los frentes del motor de la casa. No certifico mi trabajo.

**Si solo leen una carpeta mía de defectos, que sea esta.** Son preguntas corrientes («¿cuánto gasté del 20 de diciembre al 10 de enero?»), y el motor contesta con aplomo algo que no es ese período en **81 de 84** casos en español y **73 de 84** en inglés. Casi nunca avisa de que cambió la pregunta.

| Espécimen | Qué contesta | Español | Inglés |
|---|---|---|---|
| `año-dicho-que-se-cambia` | «¿cuánto gasté el 9 de enero de 2026?» → el 9 de enero de **2027** | 3 de 6 | 5 de 6 |
| `fecha-con-barras` | «¿cuánto gasté el 4/1/2026?» → «Sí, **puedes con ese gasto**…» | 6 de 6 | 1 de 6 |
| `tramo-de-dos-meses-que-es-un-día` | «del 20 de diciembre al 10 de enero» → solo el 10 de enero | 6 de 6 | 6 de 6 |
| `tramo-de-un-mes-que-es-un-día` | «from November 5 to November 16» → solo el día 5; en español, solo el 16 | 6 de 6 | 6 de 6 |
| `dos-meses-que-son-uno` | «in November and December» → solo noviembre; en español, la diferencia de «Gastos hormiga» | 6 de 6 | 6 de 6 |
| `de-noviembre-a-enero` | «from November to January» → solo noviembre | 6 de 6 | 6 de 6 |
| `después-que-es-el-día` | «después del 20 de enero» → «El 20 de enero no salió nada» | 6 de 6 | 6 de 6 |
| `desde-que-se-corta` | «desde el 10 de enero» → enero entero | 6 de 6 | 6 de 6 |
| `últimos-días-que-no-existen` | «últimos 20 días» → «No tengo nada anotado como «ultimos»». En inglés compara el mes con **C$20**; casi siempre calla | 6 de 6 | 1 de 6 |
| `primera-semana-que-es-el-mes` | «la primera semana de enero» → enero entero | 6 de 6 | 6 de 6 |
| `mitad-de-mes` | «la segunda mitad de diciembre» → diciembre entero; en inglés, nada llamado «second half» | 6 de 6 | 6 de 6 |
| `trimestre-con-año` | «the third quarter of 2026» → «**A third of $2,026 is $675.33**» | 6 de 6 | 6 de 6 |
| `semestre` | «the second half of 2026» → «**Half of $2,026 is $1,013**» | 6 de 6 | 6 de 6 |
| `ingresos-en-un-tramo` | «del 25 de noviembre al 8 de enero» → solo hasta el 30 de noviembre | 6 de 6 | 6 de 6 |

**Mis piezas (`../tramos-3/junto.ts`) tapan los catorce: 0 fallos.** No es mérito que mida nada: esta lista y esas piezas salen del mismo estudio. Las cuentas que valen están en `../tramos-2` y `../tramos-3`.

**Cómo leer las cuentas.** Elegí las preguntas sabiendo que fallaban: dicen que el defecto se repite en todos los libros, no cada cuánto le pasa a alguien. Un fallo es una cifra que no es la suma de las líneas del libro en ese tramo, o negar que haya nada cuando lo hay. Si calla, no cuenta.

Si la casa cura solo dos, propondría **el tramo entre dos días** y **los últimos N días**: son los más corrientes, y el segundo le dice a la persona que algo que preguntó bien no existe.
```
REPITE=1 $N especimenes.ts; JUNTO=1 REPITE=1 $N especimenes.ts; VER=1 $N especimenes.ts
```
