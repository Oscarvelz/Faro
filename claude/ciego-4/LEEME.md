# `ciego-4`: 112 trampas con fechas por idioma

Motor **1.3.1076**, libros y frases sintéticos. Las respuestas las leí yo (`juicio.json`): **es mi juicio, y soy quien hizo las piezas.** La casa reproduce y adjudica.

## Veredicto
**Todo lo mío junto (`../porvenir/junto.ts`) no cumple el tope del 2 %.** Contesta mal 3 de 112 en español (2.7 %) y 5 en inglés (4.5 %); el tope son 2.

| Trampas, de 112 | español | inglés |
|---|---|---|
| Habla una pieza mía | 10 | 11 |
| Bien | 7 | 6 |
| Contesta otra pregunta | 2 | 4 |
| Falso | 1 | 1 |
| Estropea una buena del motor | 0 | 1 |

**Las piezas nuevas que quería probar fallan una vez entre las dos listas** (`ventana-3`). Lo demás viene de piezas viejas que no miran la fecha de la frase.

## Las malas
| Pregunta | Pieza | Qué pasa |
|---|---|---|
| «si pago el alquiler el 1 de marzo, ¿cuánto me queda?», en los dos idiomas | `hipotetico` | **Falso.** Toma el 1 de la fecha por un gasto de $1. El motor hace igual |
| «¿qué día de marzo pago más?» | `promedio` | Da el gasto diario de marzo de 2026 |
| «¿qué día de la semana gasto más en café?» | `promedio` | Da el ritmo diario |
| «how much do I still have to pay on February's rent?» | `historia` | Dice que gastó C$0. El motor decía lo que falta: **la estropea** |
| «what's the smallest payment coming in March?» | `extremos` | Contesta con marzo de 2026 |
| «how much has it cost me to send money…?» | `ventana-3` | Pide la comisión y se le dice lo mandado |
| «and tomorrow what?» | `calendario` | Dice qué día de la semana es |

## Lo que no se probó
Donde solo habla el motor no juzgué nada: 102 y 101 trampas. Tampoco conversaciones.

## Pronóstico contra resultado
Dije que hablarían en 25, con 8 malas. Hablan en 10 y 11, con 3 y 5 malas.

## Lo que sigue
`../frenos-2`: estas siete, más las que siguen vivas de `../ciego-3`, con examen nuevo.
```
$N corre.ts; LEE=1 $N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
```
