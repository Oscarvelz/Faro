# `vuelta-5`: revisar lo gastado, y saber dónde empieza el libro

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa en los dos idiomas: 48 de 48. La propongo, detrás de todas las mías, y con ella queda propuesto el conjunto de `junto.ts`**, que sustituye a `../conjunto4`:

> la cuenta (`../monto-4`) → el veto de los dictados (`../dictado`) → `../pague-2` → lo de `../conjunto3` → **`vuelta-5`**

| De 48 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 34 | 7 | 23 | 12 |
| `../conjunto4`, propuesto hasta hoy | 35 | 5 | **20** | 10 |
| Con `../vuelta-4`, retirada | 43 | 5 | 41 | 5 |
| **Con `vuelta-5`** | **48** | 0 | **48** | 0 |

**En inglés, lo que yo tenía propuesto acierta aquí menos que el motor solo: 20 contra 23.** La culpa es de `historia`, que rehace «rent» o «tuition» en una pregunta de precios. Si la casa ha tomado `../conjunto4`, le falta esta pieza.

## Lo guardado, vuelto a hablar
| | |
|---|---|
| Charlas viejas, 6,224 turnos | cambian 19, leídos todos: 16 «desde noviembre» y 3 «two months ago», a mejor. Los cinco que `../vuelta-4` estropeaba salen como antes |
| 14,104 filas | cambia 1, a bien |
| Charlas de `../conjunto5` | 40 y 40 de 40, igual |
| Exámenes de `vuelta` a `vuelta-4`, `pague` y `pague-2` | nada baja; 0 de 396 de fuera |

## Qué cambia frente a `vuelta-4`
- «Tu libro no guarda nada de octubre de 2025» es una respuesta buena y se queda.
- Una respuesta que nombra **otro mes o año** que el pedido no vale.
- Un «gastaste $0 en 2025» no vale si el libro empieza después: dice dónde empieza.
- La pregunta original solo vuelve si ni otra manera de decirlo ni la suma sirven.
- Lee «del año pasado», «de este año» y «hace dos meses».

## Sospechoso por pleno
- Conocía el defecto y los periodos al escribir la pieza. La clave y la pieza suman el mismo libro del mismo modo.
- Miré las charlas y las filas **antes** de sellar la pieza, a propósito, tras lo de `../conjunto5`. Eso ya no es una medida ciega: es una comprobación.
- «Desde octubre» con algo delante sigue sin leerse: los 12 de `../vuelta-4` siguen mal.
- El nombre del gasto tiene que estar escrito como en el libro.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · `conjunto4` · `vuelta-4` · esta | 24 · 34 · 40 · 46 | 34 · 35 · 43 · 48 |
| Inglés: motor · `conjunto4` · `vuelta-4` · esta | 20 · 32 · 40 · 46 | 23 · **20** · 41 · 48 |
| Falsos en lo que cambia · fuera | 0 · 0 | 0 · 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
CHARLAS=1 REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CONJUNTO=1 REPITE=1 $N corre.ts   # unos minutos
```
