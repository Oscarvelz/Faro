# `monto-hilo-3`: seguir la cuenta, buscando el cambio

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**En español pasa; en inglés no, por dos falsos.** Gobierna la peor, así que no la propongo. La manera de leer sí es la buena: en frases nuevas acierta 50 y 46 de 50, y en las sucias sube de 12 a 42 de 48.

| Turnos que siguen | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Todo junto, sin seguir la cuenta | 0 de 50 | 0 | 0 de 50 | 2 |
| **Con `monto-hilo-3`** | **50** | 0 | **46** | **2** |
| En `../monto-hilo`, visto | 50 de 50 | 0 | 50 de 50 | 0 |
| En `../monto-hilo-2`, visto, sucio | 42 de 48 | 0 | 42 de 48 | 0 |

De fuera, **0 de 48**, y 0 de 56 en los vistos.

**Los dos falsos:** «can I pay half of $3000?» → «what if I pay the full amount at **once**?» → «Half of $**11** is $5.50.» La lista de números en letras mezcla los dos idiomas, y «once» en español es 11. La mezcla viene de `../mina-factibilidad`. En `../monto-4` la misma mezcla hace callar, no mentir: ve dos números.

**En los turnos guardados** cambian 8 de 3,412, los ocho como en `../monto-hilo`: «y el doble de eso» es el doble del gasto, no del cierre.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos (es · en), de 50 | 36 · 35 | 50 · 46 |
| Falsos en lo que toca | 1 | 2 |
| Fuera | 1 · 2 | 0 · 0 |
| Turnos viejos que cambian | menos de 15, alguno a peor | 8, ninguno a peor a mi juicio |

## Reservas
- **50 de 50 y 0 de 48 son plenos, y sospechosos:** la mano es la misma. El de antes cayó a la cuarta parte con otra manera de escribir.
- En las reglas puse «48 turnos por idioma»: son 50.
- Seis de los fallos en lo sucio vienen de la primera pregunta: `../monto-4` calla con «regalos», porque «regal…» suena a dinero que entra.

## Lo que sigue: `../monto-hilo-4`
Números de un solo idioma, y otro examen.

```
$N corre.ts; EX=primera $N corre.ts; EX=segunda $N corre.ts; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts
```
