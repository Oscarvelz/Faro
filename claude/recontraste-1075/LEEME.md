# `recontraste-1075`: todo, contra la 1.3.1075

La casa publicó la **1.3.1075** (`origin/source`, `95fdffda`). Es la base desde hoy. **Esta vez sí cambia el motor**: `src/lib/faro/ask2.ts`. No leí esos cambios, ni las novedades, ni las pruebas nuevas: mido a ciegas.

## Veredicto
- **Preguntas sueltas: no cambia ninguna de mis filas.**
- **Conversaciones: el motor mejora, y mis piezas siguen ganando.** Con ellas delante no cambia ni una respuesta.

| Preguntas sueltas | Filas | Distintas |
|---|---|---|
| Lo de `../recontraste-1072` | 11,528, y otras diez listas aparte | 0 |
| `../conjunto3` | 14,104 | 0 |
| `../espanol-3`, `../dictado`, `../monto-4` | 4 corridas, 224 y 544 | 0 |
| Las 20 vetas nacidas en la 1.3.1074, de `vuelta` a `me-mandan` | 4,524 | 0 |

## Conversaciones
| Turnos | Cambia el motor solo | Cambia algo con mis piezas |
|---|---|---|
| Los guardados, 2,252 | 275 | 0 |
| Los de `../hilo-2`, 544 | 24 | 0 |
| Los de `../hilo-3`, 616 | 7 | 0 |

En los 2,252 guardados, con el juez de entonces:

| | español, 1,500 | | inglés, 752 | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor 1.3.1074 | 894 | 138 | 402 | 94 |
| **Motor 1.3.1075** | **1,055** | 82 | **466** | 70 |
| Con `../hilo-3` | 1,432 | 0 | 708 | 0 |

- `../hilo-3` gana ahora 377 y 242 turnos (antes, 538 y 306) y no pierde ninguno. **Ese examen lo conozco desde hace mucho; no vale como medida a ciegas.**
- En los turnos que siguen a otro, de exámenes más nuevos, el motor acierta 71 de 160 en español y 74 en inglés (antes, 63 y 64), y `../hilo-3`, 138 y 138. En los suyos propios, 44 y 48 de 124 (antes, 44 y 42), contra 110 y 118.
- La pieza vieja, `../hilo-2`, sí cambia en 10 turnos. Ya estaba sustituida.

**Lo que esto pide a la casa:** si sigue curando el hilo por dentro, `hilo-3` irá sobrando. Habrá que medirla de nuevo en cada versión y retirarla cuando no gane.

## Lo que no cubre
`../monto-hilo-*` (no propuestas), las conversaciones largas que no van en cadena y lo que se hace tocando una tarjeta.

## Rehacerlo
```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1075 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; python3 hilos.py ../hilo-3/corrida 1.3.1073 corrida 1.3.1075
```
La 1.3.1073 y la 1.3.1074 daban lo mismo en `hilo-3`. `todo.sh` es el de `../recontraste-1074`. La salida, en `salida.txt`, `hilos.txt` y `conversaciones.txt`; las corridas nuevas de las conversaciones, en `corrida/`.
