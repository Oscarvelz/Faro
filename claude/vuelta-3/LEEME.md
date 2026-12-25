# `vuelta-3`: si nada sirve, sumar las líneas del libro

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Acierta 96 de 96 en los dos idiomas, y aun así no pasa la puerta que sellé:** pedía que ninguna pregunta de fuera cambiara, y en inglés cambió una de 24. Cambió a mejor, pero la regla decía cero. No la propongo hoy; la misma pieza, sin tocar, va a otro examen en `../vuelta-4`.

| De 96 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 65 | 27 | 62 | 27 |
| Todo lo mío | 72 | 23 | 70 | 21 |
| Con `../vuelta` (propuesta) | 72 | 23 | 70 | 21 |
| Con `../vuelta-2` | 82 | 14 | 73 | 19 |
| **Con `vuelta-3`** | **96** | 0 | **96** | 0 |

**Exámenes ya vistos:** `../vuelta`, 48 y 48 de 48. `../vuelta-2`, 119 y 119 de 120; el que falta en cada idioma es una clave mal hecha por mí, declarada allí.

**La de fuera que cambió:** «what is guard service?». Una pieza mía la rehacía como pregunta de gasto y Faro contestaba con los ahorros; ahora vuelve al motor, que dice «Guard service · this month: C$243 went out».

## La suma contra el motor
En las 14,104 filas viejas, donde el motor sí contesta con lo gastado en un concepto, su cifra y mi suma **coinciden en 183 de 184**. La otra es «in January, restaurants: how much?»: el motor da $401 y yo $336, porque él suma además lo que lleva la categoría. Ahí la pieza no habla. En esas mismas filas cambia una respuesta, a bien.

## Sospechoso por pleno
- **La clave y la pieza hacen la misma suma**, escritas las dos por mí. Si me equivoco en qué cuenta como gasto, el examen no lo ve. Contra eso está solo la comparación con el motor.
- Los periodos del examen son justo los que la pieza sabe leer, y el nombre está escrito igual que en el libro.
- Conté uno de cada cuatro nombres confusos, pero los elegí para que confundieran: **no es la frecuencia real.** Los de `../vuelta-2`, más corrientes, daban uno de cada siete.

## Lo que salió mal
- La puerta de fuera estaba mal pensada: esta pieza revisa lo que hicieron otras, y a veces lo justo es cambiarlo. Debí pedir «ningún cambio a peor» antes de medir. No la reinterpreto después.
- «¿Cuánto gasté en X **desde octubre**?»: el motor contesta solo octubre, y la pieza lo da por bueno porque habla de lo gastado y nombra X. Lo vi al sondear; no lo arreglé.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · `vuelta-2` · esta | 66 · 72 · 76 · 93 | 65 · 72 · 82 · 96 |
| Inglés: motor · todo · `vuelta-2` · esta | 62 · 74 · 77 · 92 | 62 · 70 · 73 · 96 |
| Falsos en lo que cambia | 0 | 0 |
| De fuera | 1 | 1 |
| ¿Pasa? | sí | **no**: no caí en que ese 1 ya era no pasar |
| Suma igual a la del motor | más del 98 % | 99.5 % |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=vuelta-2 CUENTA=1 $N corre.ts; FILAS=1 $N corre.ts
```
