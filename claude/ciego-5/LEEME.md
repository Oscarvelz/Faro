# `ciego-5`: 100 trampas por idioma contra las piezas nuevas

Motor **1.3.1077**, libros y frases sintéticos. Las respuestas las leí yo (`juicio.json`): **es mi juicio, y soy quien hizo las piezas.** La casa reproduce y adjudica.

## Veredicto
**Todo lo mío junto (`../porvenir-3/junto.ts`) no cumple el tope del 2 %.** Contesta mal 7 de 100 en español y 4 de 100 en inglés; el tope son 2.

| Trampas, de 100 | español | inglés |
|---|---|---|
| Habla una pieza mía | 11 | 6 |
| Bien | 4 | 2 |
| Contesta otra pregunta | 5 | 4 |
| Falso | 2 | 0 |
| Estropea una buena del motor | 0 | 0 |

**Es peor que `../ciego-4`** (3 y 5 de 112) en español. Las trampas iban contra lo recién hecho, y **`porvenir-3`, que acababa de dar 24 y 23 de 24 en su examen, trae 6 de las 11 malas**. Aquel pleno no medía dónde sobra.

En ninguna el motor contestaba bien.

## Las malas
| Pregunta | Pieza | Qué pasa |
|---|---|---|
| «si pago 80 el 25 y 60 el 27, ¿cuánto me queda?» | `hipotetico` | **Falso.** Suma los días a las cantidades: C$192. El motor hace igual |
| «si compro 3 cosas de 80 el 25…» | `hipotetico` | **Falso.** 3 × 80 + 25 = $265 |
| «si gasto 80 más que en enero…» | `hipotetico` | Cuenta solo los 80 |
| «¿puedo pagar un alquiler de 600?», en los dos idiomas | `factibilidad` | Lo trata como un gasto de una vez |
| «¿cuánto me falta para pagar el alquiler?» | `porvenir-3` | Dice lo que queda por pagar, no si alcanza |
| «¿cuánto me falta para el alquiler de abril?» | `porvenir-3` | Lo mismo, con abril |
| «¿cuánto suman mis deudas para marzo?» | `porvenir-3` | Da los pagos de cada mes, no las deudas |
| «can I pay the rent with what I'm owed?» | `porvenir-3` | Da lo que falta por pagar |
| «how much will the rent go up in March?» | `porvenir-3` | Da el alquiler de marzo, no la subida |
| «can I pay everything next week?» | `porvenir-3` | Da la lista, no si alcanza |

## Lo que no se probó
Donde solo habla el motor no juzgué nada: 89 y 94 trampas. Tampoco conversaciones.

## Pronóstico contra resultado
Dije que hablarían en 22, con 5 malas por idioma y sin cumplir. Hablan en 11 y 6, con 7 y 4 malas. Temía a `dejar-2`, que no falló ninguna.

## Lo que sigue
`../frenos-3`: estas once, con examen nuevo. Mientras tanto, `porvenir-3` sigue propuesta, pero con este fallo a la vista.
```
$N corre.ts; LEE=1 $N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
```
