# `conjunto5`: juntar `pague-2` y `vuelta-4` con lo demás

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa, y retiro la propuesta de `../vuelta-4`.** Las charlas nuevas salen 40 de 40 en los dos idiomas, pero al volver a hablar las guardadas aparecen **cinco respuestas estropeadas**:

> «¿Cuánto gasté en café en octubre **del año pasado**?» (el libro empieza en junio de 2026)
> **Antes:** «Tu libro no guarda nada de octubre de 2025». **Ahora:** «En octubre de 2026 gastaste C$1,710». **Falso.**

**La causa es de `vuelta-4`:** no reconoce «tu libro no guarda nada de…» como una respuesta buena, busca otra, y acaba en la del motor, que se salta «del año pasado». `../pague-2` no tiene culpa y sigue propuesta. La corrección va en `../vuelta-5`; hasta entonces lo propuesto junto es `../conjunto4`.

## Charlas nuevas, 40 por idioma
| | español bien | falso | inglés bien | falso |
|---|---|---|---|---|
| Motor solo | 15 | 19 | 8 | 22 |
| `../conjunto4` | 24 | 6 | 8 | 27 |
| **Esto** | **40** | 0 | **40** | 0 |

Pleno sospechoso: son dos turnos, el segundo siempre «¿y en…?» o una pregunta de siempre, y lo escribí yo.

## Charlas guardadas: cambian 54 turnos de 6,224, leídos todos
| | turnos | |
|---|---|---|
| «desde noviembre» | 20 | 16 pasan de un mes suelto a todo el periodo: a mejor. 4 dicen lo mismo de otro modo |
| Antes de que empiece el libro | 26 | lo mismo, más corto |
| «two months ago» | 3 | a mejor |
| **«octubre del año pasado»** | **5** | **a peor** |

## Filas sueltas
De las 14,104 cambia una, a bien. En los exámenes de `pague` y `vuelta` nada baja; de fuera, 0 cambios en 396.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · `conjunto4` · esto | 14 · 20 · 34 | 15 · 24 · 40 |
| Inglés: motor · `conjunto4` · esto | 9 · 15 · 33 | 8 · 8 · 40 |
| Turnos guardados que cambian | menos de 10 | **54** |

## Lo que aprendo
**`vuelta-4` pasó cuatro exámenes míos con este fallo dentro.** Ninguno preguntaba por algo anterior al libro. Lo encontró material viejo, escrito para otra cosa: desde ahora, las charlas guardadas se miran antes de proponer, no después.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
```
