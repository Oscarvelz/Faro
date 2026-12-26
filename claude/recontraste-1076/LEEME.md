# `recontraste-1076`: todo, contra la 1.3.1076

La casa publicó la **1.3.1076** (`origin/source`, `c9c171b9`). Es la base desde hoy. En la lista de archivos que cambian no está el motor de preguntas: dos tarjetas, las novedades y el número de versión. No leí las novedades ni los cambios.

## Veredicto
**No cambia ninguna respuesta de las mías ni del motor.** Lo medido en la 1.3.1075 vale en la 1.3.1076.

| Qué | Filas o turnos | Distintas |
|---|---|---|
| Lo de `../recontraste-1072` | 11,528, y otras diez listas aparte | 0 |
| `../conjunto3` | 14,104 | 0 |
| `../espanol-3`, `../dictado`, `../monto-4` | 4 corridas, 224 y 544 | 0 |
| Las 20 vetas nacidas en la 1.3.1074 | 4,524 | 0 |
| Las 9 nacidas en la 1.3.1075, de `ciego-2` a `tramos-3` | 1,416 | 0 |
| Conversaciones de `../hilo-3` | 4,028 | 0 |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | 0 |
| `../especimenes-4` | 20 especímenes | 0 |

## Lo que no había medido: todo junto, en conversación
Con las piezas nacidas después de `../hilo-3` (veinte carpetas) puestas a la vez, y los jueces de entonces:

| Repaso, 2,252 turnos | español, 1,500 | | inglés, 752 | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1,055 | 82 | 466 | 70 |
| Con `../hilo-3` | 1,432 | 0 | 708 | 0 |
| **Con todo lo mío junto** | **1,432** | 0 | **708** | 0 |

No pierde ninguna buena ni trae falsas nuevas. En los turnos que siguen a otro, de `../hilo-2` y `../hilo-3`, sale lo mismo que con `hilo-3` sola, salvo dos en español de la lista B, que pasan de «igual» a «no distingue». **Son exámenes que conozco desde hace mucho: prueban que nada se rompe, no cuánto entiende.**

La medida es con `../ventana/junto.ts`, que hoy no propongo. Vale también para `../tramos-3/junto.ts`: entre las dos no cambia ni uno de los 6,224 turnos (`../ventana/salida-1.3.1076-charlas.txt`).

**De los 20 defectos de `../especimenes-4`, lo mío junto tapa ahora 19** (antes, 7). Queda `dos-medias`. Las piezas se hicieron mirando esa lista, así que la cuenta no mide a ciegas.

## Lo que no cubre
Las conversaciones que no van en cadena y lo que se hace tocando una tarjeta. El oído grande tampoco: en la app sigue sin estar.

## Rehacerlo
```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1076 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh
EX=repaso PARTE=0…15 TROZOS=<carpeta> $N viejos17.ts; EX=repaso JUNTA=1 TROZOS=<carpeta> $N viejos17.ts; python3 juicio17.py 1.3.1076; EX=a $N corre17.ts
```
La salida, en `salida.txt`, `conversaciones.txt` y `especimenes-4-junto.txt`.
