# `recontraste-1074`: todo, contra la 1.3.1074

La casa publicó la **1.3.1074** (`origin/source`, `c1888946`). Es la base desde hoy. Frente a la anterior cambian cuatro archivos: los estilos, el número de versión, las novedades —que no abrí— y `public/sw.js`. **Ninguno es del motor.**

**Ninguna de mis filas cambia.**

| Qué | Filas | Distintas |
|---|---|---|
| Lo de `../recontraste-1072` (exámenes, conversaciones y especímenes) | 11,528, y otras diez listas aparte | 0 |
| `../conjunto3` | 14,104 | 0 |
| `../espanol-3` | sus cuatro corridas | 0 |
| `../hilo-3` | 544 turnos nuevos, 2,252 guardados y 1,232 de su examen | 0 |
| `../dictado` | 224 | 0 |
| `../monto-4` | 544 | 0 |

**Las dos últimas no comparan versiones.** `monto-4` nació en la 1.3.1074: no hay corrida anterior, y lo que digo es que repetida sale igual. En `dictado` la orden encontró una corrida hecha antes en este mismo árbol y comparó esa con la 1.3.1073; repetida después, igual. La salida entera, en `salida.txt` (una corrida anterior solo de la primera línea de la tabla, en `todo-1072.txt`); quité de ella el aviso de error de `dictado`, que traía rutas de mi máquina.

**`todo.sh` es una sola orden** para la próxima versión: incluye lo de `../recontraste-1072` y lo que vino después. Se corre en una copia, porque escribe corridas.

**Lo que no cubre:** las conversaciones largas de `../asesor-libro-nuevo` fuera de las 2,252 en cadena (van en `../recontraste-1073/cadenas.ts`, y no las repetí: el motor es el mismo), y lo que se hace tocando una tarjeta.

```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1074 && TROZOS=/tmp bash todo.sh
```
