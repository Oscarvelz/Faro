# `vuelta`: revisar lo que rehicieron mis piezas

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa en los dos idiomas y la propongo, detrás de todas las mías. Repara un daño que hacía `historia`, ya propuesta.**

> «How much did I pay for rent last year?»
> **Motor solo:** «In last year you spent $3,450 on Rent». **Con mis piezas, hasta hoy:** «No, with what's recorded you can't take that expense on…». **Con la revisión:** «In last year you spent $3,450 on Rent».

| De 48 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 32 | 4 | 24 | 12 |
| Todo lo mío, hasta hoy | 43 | 5 | 32 | 1 |
| **Con la revisión** | **46** | 2 | **44** | 0 |

De lo que cambia, 15 de 15 pasan a bien. De fuera, 0 cambios en 32. En las 14,104 filas de `../conjunto3` mira 3: arregla una («total for bus fare this year») y deja dos como estaban.

## Qué pasaba
`historia` rehace la pregunta a la forma que mejor entiende el motor. Con conceptos que suenan a otra cosa, esa forma es la peor:
- «How much did I spend on **rent** in December?» → el motor habla de precios de la calle. «How much did I **pay for** rent…», no.
- «…on rent **in 2026**» → lee 2026 como un gasto que se quiere hacer. «…**last year**», no.

**Por qué no lo vi antes:** en los libros de todos mis exámenes no hay alquiler. Mis cuentas de `historia` valen para los conceptos de esos libros, y ninguno sonaba a precio.

## La pieza
Mira qué contesta el motor a la pregunta rehecha. Si habla de precios, de permisos de gasto o de un pago por venir, prueba otras cinco maneras; si ninguna sirve y la original sí, se queda la original. Cuesta una consulta más al motor, y hasta seis cuando falla.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con revisión | 28 · 40 · 45 | 32 · 43 · 46 |
| Inglés: motor · todo · con revisión | 14 · 24 · 42 | 24 · 32 · 44 |
| ¿Pasa el inglés? | no | sí |
| Falsos en lo que cambia | 1 | 0 |
| Filas viejas que mira | 2 o 3 | 3 |

## Reservas
- **La propongo con un solo examen**, y es una excepción a mi regla, escrita antes de medir: no lee frases nuevas, y sin ella lo que ya está propuesto da respuestas falsas.
- Conocía el defecto al escribir el examen: dice que se arregla, no cuánto pasa.
- **Quedan dos falsos que no caza:** «¿cuánto gasté en **mensualidad** en diciembre?» → «tendrías C$25,958 en tus ahorros». Son de antes. La lista de respuestas ajenas es cerrada; lo justo es al revés, pedir que la respuesta hable de lo gastado.
- En inglés, «bus fare» y «tuition» con «last month» o «the last three months» no tienen salida: el motor habla de precios se diga como se diga.
- No la he medido dentro de una conversación.

## Lo que sigue: `../vuelta-2`
Pedir una respuesta de gasto en vez de prohibir tres, y treinta conceptos corrientes por idioma.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 $N corre.ts
```
