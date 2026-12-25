# `huecos-5`: hablar salvo ante lo que cambia la pregunta

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa: cambia 6 preguntas de fuera (1 en español, 5 en inglés).** Pero la idea sirve: entiende cuatro de cada cinco y todo lo que toca de dentro está bien.

| De 80 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 11 | 53 | 9 | 53 |
| Todo lo mío junto | 11 | 53 | 11 | 53 |
| **Con `huecos-5`** | **64** | 10 | **66** | 10 |

Lo que toca de dentro, bien: **126 de 126**.

## Las seis de fuera
| Pregunta | Qué hace mal |
|---|---|
| «if I get a 900 raise, am I in the red?» | resta un aumento como si fuera gasto. **Lo de antes estaba bien** |
| «if I spend 900 less, am I in the red?» | suma el gasto en vez de quitarlo |
| «I bought a 900 kayak, am I in the red?» | cuenta otra vez una compra ya hecha |
| «how much was I saving a month in November?» | da el total, no lo del mes |
| «¿cuánto llevo ahorrado en año y medio a 100 al mes?» y la misma en inglés | lee hacia delante algo que mira hacia atrás |

**Las tres primeras son de `../huecos-3`, no de lo nuevo:** aquella toma «raise» y «less» por el nombre de lo comprado, y los frenos nuevos no se le aplicaban. Sus dos exámenes no lo vieron porque no tenían esas trampas. Su «ningún falso» era más débil de lo que parecía.

## Lo guardado, mirado antes de sellar
14,104 filas: habla en 91 y cambia 25, ninguna a peor; la primera versión estropeaba seis. 6,224 turnos de charla: no habla.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 18 · 19 · 62 | 11 · 11 · 64 |
| Inglés: motor · todo · con pieza | 8 · 9 · 60 | 9 · 11 · 66 |
| Falsos en lo que toca · fuera | 1 · 5 | 0 · 6 |

Sigue `../huecos-6`: los frenos delante de todo, y otro examen con más trampas de fuera.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=huecos-4 CUENTA=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts
```
