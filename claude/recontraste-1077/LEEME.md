# `recontraste-1077`: todo, contra la 1.3.1077

La casa publicó la **1.3.1077** (`origin/source`, `f24f8bc4`) y **es la base desde hoy**. Cambia el motor de preguntas (`ask2.ts`). No leí las novedades, los cambios ni las pruebas nuevas: mido a ciegas.

## Veredicto
**Mis piezas dicen lo mismo que en la 1.3.1076 en todo lo medido. El motor solo cambia en 28 de 14,104 filas**, todas sobre qué porcentaje del gasto es una categoría. 26 pasan a estar bien, según las leí yo.

| Qué | Filas o turnos | Distintas |
|---|---|---|
| `../conjunto3` | 14,104 | **28**, solo el motor |
| Lo de `../recontraste-1072` | 11,528 (parte de las de arriba) | 27, las mismas |
| Diez listas aparte | 2,638 | 2, solo el motor |
| `../espanol-3` | 4 corridas | 3 filas, solo el motor |
| `../dictado`, `../monto-4` | 224 y 544 | 0 |
| Las vetas nacidas en la 1.3.1074, la 1.3.1075 y la 1.3.1076 | 4,524, 1,416 y 1,084 | 0 |
| Conversaciones de `../hilo-3` | 4,028 | 0 |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | 0 |

## Las 28, por familia y por idioma
| Familia | español | inglés |
|---|---|---|
| `../fila` | 8 | 4 |
| `../promedio` | 6 | 0 |
| `../tajadas-oido` | 6 | 0 |
| `../espanol` | 2 | 0 |
| `../cruces` | 1 | 0 |
| `../oido-chico-2` | 1 | 0 |

- **Antes callaba en 22; en 6 daba otra cosa.** Ahora: «En este mes, «Luz» es el 22,6% de tus gastos: C$1,034 de C$4,583». Es la misma cifra que da mi `../promedio`.
- **Mis jueces cuentan 17 de las españolas como «otra pregunta»** porque no reconocen esa manera de decirlo. El fallo es de mis jueces, no del motor. No los toco, están sellados.
- Las dos que no doy por buenas: «¿qué parte de mis gastos está más inflada?» recibe el reparto por categorías, que no lo contesta; y «Ropa es el 0 %» en un libro de `../cruces`, que no comprobé.
- En estas filas `../promedio` ya no gana al motor: empata, en lo que miré.

## Lo que el motor hace mal con esto
Lo vi en 25 frases sueltas, sin examen; irán a `../especimenes-6` contadas.
- **No hace caso del mes nombrado.** «¿Qué porcentaje de mis gastos fue ropa en diciembre de 2026?», «…este año?» y «…entre noviembre y enero?» reciben el de este mes, y así lo dicen. «El mes pasado» sí lo lee.
- **Una que empeora:** «how much of what I spent in January was transport?» daba la suma de enero (con la cuota dentro, contra la ley 8). Ahora da el porcentaje de este mes. Falla en los 4 libros ingleses de `../ley-ocho`.

## Todo junto, en conversación
Con `../porvenir-3/junto.ts`, lo propuesto hoy. Repaso de 2,252 turnos y sus jueces de entonces:

| | español, 1,500 | | inglés, 752 | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1,055 | 82 | 466 | 70 |
| **Todo lo mío junto** | **1,432** | 0 | **708** | 0 |

No pierde ninguna buena. En los turnos de `../hilo-2` y `../hilo-3` que siguen a otro, ninguno sale distinto de la pregunta entera. Donde sí falla es en «y el doble de eso» tras «puedo gastar 800»: 2 de 8 por idioma en la lista A, y en la B 2 de 12 en español y 3 en inglés; dobla otra cifra. Es el pendiente `el-doble-de-eso`.

**Son exámenes que conozco desde hace mucho: prueban que nada se rompe, no cuánto entiende.** Lo que mide a ciegas es `../ciego-5`, y no cumplió.

## Lo que no cubre
Lo que se hace tocando una tarjeta, y el oído grande, que en la app sigue sin estar.

## Rehacerlo
```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1077 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts
EX=repaso PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos25.ts; EX=repaso JUNTA=1 PARTES=16 TROZOS=<carpeta> $N viejos25.ts; python3 juicio25.py 1.3.1077; EX=a $N corre25.ts
```
La salida, en `salida.txt`, `filas.txt` y `conversaciones.txt`. `nuevas.sh` lo corrí dos veces; la segunda, `../ciego-4` ya tenía su corrida en esta versión y avisó de que no la pisaba. Quité ese aviso de `salida.txt`: la comparación vale, es con la corrida de la primera vez.
