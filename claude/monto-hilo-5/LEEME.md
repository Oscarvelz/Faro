# `monto-hilo-5`: seguir la cuenta, callando más

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Español pasa; inglés no (52 %, y pedía 60).** Lo que contesta está bien y no se mete donde no debe. Lo que le falta es vocabulario.

| Turnos que siguen, de 50 | español | inglés |
|---|---|---|
| **Bien** | **34** | **26** |
| Falso, en lo que toca | 0 | 0 |
| De fuera en que se mete, de 24 | 0 | 0 |
| Bien en los cuatro exámenes vistos (`../monto-hilo`, `-2`, `-3`, `-4`) | 50 · 42 · 46 · 44 | 50 · 42 · 44 · 44 |

Quedan dos falsos en inglés que no son suyos: calla, y el motor vuelve a contestar la pregunta anterior sin el cambio. «Am I in the red if I buy four lamps…?» → «what if I cut it to one?» → «you'd reach the end of the month **owing $343**», que es la cuenta de cuatro.

## Dos reglas que se quedan
1. **Una palabra desconocida se perdona solo antes del cambio.** «Gosh, what if I buy 2?», sí; «what if it rains two nights?», no.
2. **Si un turno traía una cifra y no se entendió, la cuenta se olvida.** Sin esto, tras «la verdad necesito diez» sin entender, «¿y si los hay por 260?» daba la cuenta de seis. Lo vi en un examen ya visto, antes de sellar.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos (es · en), de 50 | 33 · 32 | 34 · 26 |
| Falsos en lo que toca | 0 · 1 | 0 · 0 |
| Fuera | 1 | 0 |
| Turnos viejos que cambian | 8 | 8, los mismos |

## Lo que salió mal
- **Sellé la pieza con una prueba en rojo:** «ayyy no, que sean cinco porfa» debía dar cinco cobijas y calla. La sellé sin mirar el resultado. Es callar, no mentir; queda en la prueba como conocida.
- El inglés cae por verbos corrientes: «keep it at», «go to», «cut it to», «drops to», «taking». Cada examen trae los suyos, y añadirlos de uno en uno es perseguir mi propia mano.

## Lo que sigue: `../monto-hilo-6`
Los verbos de cambio por familias y conjugados, no sacados de mis exámenes. «La mitad **del descuento**» y «el doble **de propina**», como cuenta propia. **Dos exámenes sellados a la vez.**

```
$N corre.ts; for x in primera segunda tercera cuarta; do EX=$x $N corre.ts; done; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
