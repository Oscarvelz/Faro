# `recontraste-1078`: todo, contra la 1.3.1078

La casa publicó la **1.3.1078** (`origin/source`, `d15b2885`) y **es la base desde hoy**. Cambia el motor de preguntas (`ask2.ts`, `libreta.ts`). No leí las novedades, los cambios ni las pruebas nuevas: mido a ciegas.

## Veredicto
**Mis piezas dicen lo mismo que en la 1.3.1077 en todo lo medido. En preguntas sueltas el motor no cambia en ninguna de 14,104 filas. En conversación mejora mucho**, y a lo mío le queda menos que ganar.

| Qué | Filas o turnos | Distintas de la 1.3.1077 |
|---|---|---|
| `../conjunto3` | 14,104 | **0** |
| Lo de `../recontraste-1072` y diez listas aparte | 11,528 y 2,638 | 0 |
| `../espanol-3` | 4 corridas | 0 |
| `../dictado`, `../monto-4` | 224 y 544 | 0 |
| Las vetas nacidas de la 1.3.1074 a la 1.3.1077 | 4,524, 1,416, 1,084 y 474 | 0 |
| Conversaciones de `../hilo-3`: repaso y nuevas | 2,252 y 544 | **439 y 38**, solo el motor |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | 0 |

En `salida.txt` hay siete «DISTINTA»: `todo.sh` compara con bases más viejas. Cinco son las que ya salían en la 1.3.1077, con las mismas respuestas; las otras dos son las conversaciones de arriba.

## Lo que mejoró el motor, por idioma
Repaso de 2,252 turnos, con los jueces de entonces:

| | español, 1,500 | | inglés, 752 | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo, 1.3.1077 | 1,055 | 82 | 466 | 70 |
| **Motor solo, 1.3.1078** | **1,222** | **21** | **520** | **36** |
| Todo lo mío junto (`../entera/junto.ts`) | 1,432 | 0 | 708 | 0 |

- **Lo mío ganaba 377 y 242 turnos al motor; ahora gana 210 y 188.** Sigue sin perder ninguna buena.
- **El inglés mejora menos.** De los 34 falsos que quita, 16 pasan a silencio; en español casi todos pasan a bien.
- **Seis buenas se pierden, todas en español y en dos conversaciones iguales de dos libros.** Tras preguntar por lo que entró, «¿y en luz?» daba lo que salió en Luz (C$1,218) y ahora dice «En este mes entraron C$0 en Luz». Lo mismo con «digo en restaurante» y «no, digo en octubre». La cuenta de la clave es que un gasto nombrado pregunta por el gasto; quien siga preguntando por ingresos podría verlo al revés.
- Los jueces de entonces no conocen maneras de decir nuevas («Siguiendo tu pregunta — …»): lo bien del motor puede ser más. No los toco, están sellados.
- En los turnos de `../hilo-3` que siguen a otro, el motor no se mueve en las listas A y B.

## Los especímenes viejos
De los 50 de `../especimenes-3`, `-4` y `-5`, **el motor ya no falla en 2**: `mes-pasado-que-no-es` y `concepto-que-vuelve`, los dos de conversación. Con lo mío delante no cambia ninguno: quedan 6, 13 y 0.

## Lo que aprendí de lo mío
Al medir los especímenes en conversación salió un fallo de mis conversaciones, corregido en `../entera`. Por eso todo lo de aquí va con `Charla28`; en estos exámenes viejos da lo mismo que antes, porque casi no llevan preguntas de ese tipo. **Son exámenes que conozco desde hace mucho: prueban que nada se rompe, no cuánto entiende.**

## Lo que no cubre
Lo que se hace tocando una tarjeta; el oído grande, que en la app sigue sin estar; y si a la casa le conviene quitar `Hilo` ahora que el motor sigue mejor el hilo: gana todavía en los dos idiomas, pero la mitad que antes en español.

## Rehacerlo
```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1078 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos28.ts; JUNTA=1 …; python3 juicio28.py 1.3.1078; EX=a|b $N corre28.ts; CUENTA=1 …
python3 motor.py ../recontraste-1077/corrida/1.3.1077-repaso2.jsonl.gz corrida/1.3.1078-repaso2.jsonl.gz ver
```
La salida, en `salida.txt`, `conversaciones.txt` y `especimenes-*.txt`.
