# `monto-hilo`: seguir la cuenta

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su primer examen, con un pleno que no me creo del todo.** No la propongo todavía: falta el segundo, `../monto-hilo-2`, con frases sucias y sin tocar la pieza.

> «¿Me alcanza para cuatro taburetes de 340?» → «4 por $340 son $1,360. No…»
> «¿Y si son dos?» → **hoy:** «Ese cambio no logro aplicarlo tal como vino.» **Con la pieza:** «2 por $340 son $680. Sí, puedes con ese gasto…»

| De 50 turnos que siguen | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor | 0 | 4 | 0 | 5 |
| Todo junto (`../conjunto4`) | 0 | 8 | 0 | 7 |
| **Y la cuenta sigue** | **50** | 0 | **50** | 0 |

De fuera, 0 de 28. En 3,412 turnos de conversaciones guardadas cambian 4, los cuatro a mejor a mi juicio: tras «puedo gastar 800», «y el doble de eso» daba «el doble de «Cierre con el gasto» — -C$1,840 —», el doble de una deuda que nadie nombró.

## Por qué no me fío del pleno
- `../monto-2` también dio pleno y escondía «la mitad de $1». Esta vez leí una de cada tres conversaciones enteras: las cuentas y los cierres están bien. Dos cosas feas, no falsas: «1 por C$640 son C$640» y «Without discount».
- **Las frases son limpias y de mi mano, y la pieza espera justo esas formas.** Un «¿y si nomás llevo 2 pa probar?» la dejaría callada.
- En las conversaciones viejas la cuenta sigue en 30 turnos y en 26 no cambia nada: ya lo hacía `../hilo-3`.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Aciertos (es · en), de 50 | 43 · 42 | 50 · 50 |
| Falsos en lo que toca | 1 · 1 | 0 · 0 |
| Fuera | 0 | 0 |
| Turnos viejos que cambian | menos de 30 | 4 |

## Pregunta aparcada
Tras «¿puedo gastar 300?», **«¿y la mitad?» ¿es la mitad de 300, o la mitad de lo que quedaría?** El motor da lo segundo y lo dice; yo, lo primero y también lo digo. Mientras no haya fallo, sigo con lo mío, declarado.

```
$N corre.ts; CUENTA=1 $N corre.ts; VIEJAS=1 $N corre.ts; REPITE=1 $N corre.ts; $N --test monto-hilo.test.ts
```
