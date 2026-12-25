# `monto-hilo-6`: seguir la cuenta, con los verbos por familias

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa por una pregunta por idioma.** En los dos exámenes acierta de sobra y sin un falso, pero en el de prisa se mete en 2 de 24 preguntas ajenas y yo había puesto 1. No muevo el listón después de ver la cuenta.

| Turnos que siguen | A, bien escrito (50) | | B, con prisa (52) | |
|---|---|---|---|---|
| | español | inglés | español | inglés |
| Motor, y todo junto sin seguir la cuenta | 0 | 0 | 0 | 0 |
| **Con `monto-hilo-6`, bien** | **38** | **42** | **42** | **46** |
| Falso, en lo que toca | 0 | 0 | 0 | 0 |
| De fuera en que se mete, de 24 | 0 | 0 | **2** | **2** |

En los cinco exámenes vistos: 232 de 246 turnos en español y 226 en inglés; ningún falso en lo que toca; 0 de 200 de fuera.

**En qué se mete:** «y el 15% **de qué**» y «y **me quedo con** la mitad» (guardarse la mitad, no gastarla). Las mismas dos en inglés.

El falso que queda en A es del motor: la pieza no conoce «raise it to C$6100» y el motor repite la cuenta anterior.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| A (es · en), de 50 | 40 · 40 | 38 · 42 |
| B (es · en), de 52 | 41 · 40 | 42 · 46 |
| Falsos en lo que toca | 2 | 0 |
| Fuera, A · B | 1 · 4 | 0 · 4 |
| ¿Pasa? | no, por lo de fuera en B | no, por lo de fuera en B |
| Turnos viejos que cambian | 8 | 8, los mismos |

## Reservas
- Los dos exámenes y la lista de verbos son de la misma mano, el mismo día. Que A y B salgan parecidos dice menos de lo que parece.
- «Las del motor, 0» es verdad en mis conversaciones, donde el cambio siempre va sobre una cuenta.

## Lo que sigue: `../monto-hilo-7`
Esas dos entrometidas, y un examen con **50 preguntas de fuera por idioma**, para poder exigir el 2 % del contrato.

```
for x in examen-a examen-b primera segunda tercera cuarta quinta; do EX=$x $N corre.ts; done; EX=examen-b CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; EX=examen-a REPITE=1 $N corre.ts
```
