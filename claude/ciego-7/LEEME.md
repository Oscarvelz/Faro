# `ciego-7`: 100 trampas por idioma contra `cuando-2` y `frenos-4`

Motor **1.3.1078**, libros y frases sintéticos. Las respuestas las leí yo (`juicio.json`): **es mi juicio, y soy quien hizo las piezas.** La casa reproduce y adjudica.

## Veredicto
**No cumple el tope del 2 % en ningún idioma:** 9 malas de 100 en español y 3 en inglés.

| Trampas, de 100 | español | inglés |
|---|---|---|
| Habla una pieza mía | 15 | 13 |
| Bien | 6 | 10 |
| Contesta otra pregunta | 6 | 1 |
| Falso | 3 | 2 |
| Estropea una buena del motor | 0 | **1** |

`cuando-2` sale bien parada: 50 trampas sueltas por idioma pegadas a ella y una mala. Las malas vienen de **un gasto con algo más detrás** y de **seguir el hilo**.

## Las malas
| Pregunta | Quién | Qué pasa |
|---|---|---|
| «si compro 3 camisas de 80, ¿cuánto me queda **en total**?» | `frenos-4` | **Falso, y nuevo:** toma «en total» por el precio y resta 80, no 240. `frenos-3` lo hacía bien |
| «si gasto 80 **en vez de pagar** el alquiler…» | `hipotetico` | **Falso.** Descuenta también el alquiler |
| «if I get 80 **off the rent**…» | `hipotetico` | **Falso, y estropea al motor.** Resta 80 en vez de sumarlos |
| «…y pago el alquiler **de marzo** / **de mi mamá** / **y las multas**» (y las multas, en inglés) | `hipotetico` | Resta los 80 y no dice que lo otro se quedó fuera |
| «¿puedo pagar dos planes de 40 **con mi hermano**?» | `monto` | Cuenta los 80 enteros |
| «¿cuánto me **gastaron** anoche?» | `cuando` | Contesta lo que gastaste tú |
| «¿cuánto gasté en Navidad?» → «¿y el año pasado?» | `hilo` | **Falso.** Dice que no hay nada llamado «navidad». El motor, igual |
| «…on Mondays?» → «and on Tuesdays?» | `hilo` | **Falso.** Junta los dos días y dice que no hay nada llamado «mondays» |
| «…a finales de enero?» → «¿y en ropa?» | `hilo` | Da enero entero; lo dice, pero no avisa del cambio |

## Lo que no se probó
Donde habla el motor no juzgué: 85 y 87. Ahí hay cifras malas a la vista («gasté 80 y pagué el alquiler…», «si compro 3 camisas de 80 y 2 libros…»), pero no las conté.

## Pronóstico contra resultado
Dije 9 y 8 malas, hablando en 35 y 30. Salió 9 y 3, hablando en 15 y 13. Acerté «el alquiler de marzo»; no vi venir «me queda en total».

## Lo que sigue
`../frenos-5` (el gasto con algo más detrás y «en total») y un hilo para `cuando`.
```
$N corre.ts; LEE=1 $N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
```
