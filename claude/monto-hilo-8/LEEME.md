# `monto-hilo-8`: seguir la cuenta, con tres frenos

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Español pasa. Inglés no, por una pregunta: se mete en 2 de 50 y el contrato permite 1.** Gobierna la peor, así que **no la propongo**. Como dije en las reglas, dejo la veta aquí.

> «¿Me alcanza para cuatro taburetes de C$320?» → «¿y si son dos?»
> **Hoy:** «Ese cambio no logro aplicarlo tal como vino.» **Con la pieza:** «2 por C$320 son C$640. Sí, puedes con ese gasto…»

| | español | inglés |
|---|---|---|
| Turnos bien, de 30 | **26** | **24** |
| Falsos en lo que toca | 0 | 0 |
| De fuera en que se mete, de 50 | **1** | **2** |
| Bien en los ocho vistos, de 378 | 324 | 320 |
| De fuera en los ocho vistos, de 198 | 0 | 1 |

En qué se mete: «¿y si vamos dos a pagar?» (entiende dos cojines), «what if I pick them up **at 6**?» (entiende seis) y «what if my limit is 200?» (contesta por gastar 200). Siempre enseña la cuenta: quien lee «6 times C$90 is C$540» ve que entendió otra cosa.

Los frenos cuestan: en los vistos pierde lo que se dice sin preguntar, como «la verdad necesito diez».

## La veta entera, en ocho carpetas
| | Qué cambió | Turnos bien (es · en) | Fuera (es · en) |
|---|---|---|---|
| `monto-hilo` | frase exacta | 50 · 50 de 50 | 0 · 0 de 14 |
| `-2` | la misma, frases sucias | 12 · 12 de 48 | 0 · 0 de 14 |
| `-3` | busca el cambio | 50 · 46 de 50, 2 falsos | 0 · 0 de 24 |
| `-4` | números de un idioma | 40 · 40 de 48, 8 falsos | 2 · 2 de 24 |
| `-5` | calla ante lo desconocido | 34 · 26 de 50 | 0 · 0 de 24 |
| `-6` | verbos por familias | 80 · 88 de 102 | 2 · 2 de 48 |
| `-7` | «de qué», «me quedo» | 26 · 26 de 30 | 4 · 5 de 50 |
| **`-8`** | tres frenos | **26 · 24 de 30** | **1 · 2 de 50** |

Desde la quinta, **ningún falso en lo que toca**, en ninguna corrida. En los 3,412 turnos de conversaciones guardadas cambia 8, los ocho a mejor a mi juicio.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos, de 30 | 26 · 25 | 26 · 24 |
| Falsos en lo que toca | 0 | 0 |
| Fuera, de 50 | 3 · 4 | 1 · 2 |
| ¿Pasa? | no | no en inglés |

## Reservas
- Las cien preguntas de fuera las escribí para que pique. En los turnos guardados, que no escribí para esto, no se mete en ninguna. El 2 % sobre preguntas tramposas es más duro que el 2 % sobre las de la calle, y no sé cuánto.
- Todo es de una mano.

## Preguntas aparcadas
1. **¿Vale una pieza en un solo idioma?** En español pasa sola. Mientras no haya fallo, no la propongo.
2. Tras «¿puedo gastar 300?», «¿y la mitad?»: ¿la mitad de 300, o de lo que quedaría? (viene de `../monto-hilo`).

```
for x in examen septima sexta-a sexta-b primera segunda tercera cuarta quinta; do EX=$x $N corre.ts; done; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
