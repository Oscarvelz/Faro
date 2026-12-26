# `recontraste-1079`: todo, contra la 1.3.1079

La casa publicó la **1.3.1079** (`origin/source`, `e4baf248`) y **es la base desde hoy**. Cambia el motor de preguntas (`ask2.ts`, 14 líneas). No leí las novedades, los cambios ni la prueba nueva: mido a ciegas.

## Veredicto
**Mis piezas dicen lo mismo que en la 1.3.1078.** El motor estrena una respuesta, «¿cómo se reparten mis gastos?», y **con ella estropea algo que hacía bien**: en español, con «enero», «octubre» o «este año» contesta ahora de este mes. Está medido en `../especimenes-7`.

| Qué | Filas o turnos | Distintas de la 1.3.1078 |
|---|---|---|
| `../conjunto3`, el motor solo | 14,104 | **1**, inglés y fuera de territorio: «how is my spending split up?» ya se contesta |
| Lo de `../recontraste-1072` | 11,528 | esa misma |
| `../espanol-3`, `../dictado`, `../monto-4` | 4 corridas, 224 y 544 | 0 |
| Las vetas nacidas de la 1.3.1074 a la 1.3.1077 | 7,498 | 0 |
| Las vetas nacidas en la 1.3.1078 | 1,182 | **2**, las dos de `../en-que-2` y del motor: una buena a falsa (es), una muda a falsa (en) |
| Conversaciones de `../hilo-3` | 3,412 | 0 |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | 0 |
| Los especímenes de la 3.ª a la 6.ª tanda | 69 | 0: el motor no cura ninguno |

En `salida.txt` hay seis «DISTINTA»: `todo.sh` compara con bases más viejas. Las cinco que no son `conjunto3` son las de la 1.3.1078, con las mismas respuestas.

## Lo que enseña
- **Las 14,104 filas viejas no vieron la regresión.** La vio el examen de `../en-que-2`, y en una de las frases escritas sin mirar mi vocabulario. Conviene que cada examen lleve algunas.
- **En conversación, lo de ahora (`Charla37`) da turno a turno lo mismo que `Charla28`** en los 3,412 turnos viejos: las ocho carpetas de en medio no rompen nada, ni añaden nada ahí.

## Lo que no cubre
- El orden vigente (`../en-que-2/junto.ts`) sobre las 14,104 filas en esta versión: `../conjunto3` usa su propio orden, más viejo.
- Lo que se hace tocando una tarjeta, y el oído grande, que en la app sigue sin estar.

## Rehacerlo
```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1079 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos37.ts; JUNTA=1 …; python3 juicio37.py 1.3.1079; EX=a|b $N corre37.ts; CUENTA=1 …
```
