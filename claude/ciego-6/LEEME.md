# `ciego-6`: 100 trampas por idioma, y por primera vez en conversación

Motor **1.3.1078**, libros y frases sintéticos. Las respuestas las leí yo (`juicio.json`): **es mi juicio, y soy quien hizo las piezas.** La casa reproduce y adjudica.

## Veredicto
**Todo lo mío junto (`../parte/junto.ts`) no cumple el tope del 2 %.** Contesta mal 6 de 100 en español y 4 de 100 en inglés; el tope son 2.

| Trampas, de 100 | español | inglés |
|---|---|---|
| Habla una pieza mía | 11 | 7 |
| Bien | 5 | 3 |
| Contesta otra pregunta | 4 | 3 |
| Falso | 2 | 1 |
| Estropea una buena del motor | 0 | 0 |

**Es casi lo mismo que `../ciego-5`** (7 y 4). Los tres plenos de esta tanda tenían trampa: `frenos-3`, `cada-mes` y `parte` traen 6 de las 10 malas.

**Dos «bien» son dudosos, y los dos me favorecen:** «¿puedo pagar una membresía anual de 80?» se contesta como un gasto de una vez, sin decir que vuelve cada año; y a «dime cuánto fue de salario» da la cifra buena, pero empieza por «En salario no tienes gasto anotado», donde el motor solo la decía a la primera. Contados como malos, el español sube a 8.

## Las malas
| Pregunta | Pieza | Qué pasa |
|---|---|---|
| «si compro 3 cosas por 80 **en total**…» | `frenos-3` | **Falso.** Cuenta 240. En inglés da las dos cuentas |
| «si gasto 80 el 20 y pago el alquiler el 25…» | `hipotetico` | **Falso.** Suma los días: $125. El motor hace igual |
| «can I pay an insurance of 300 **all at once**?» | `cada-mes` | **Falso.** Lo cuenta cada mes, $3,600 al año |
| «¿puedo pagar dos suscripciones de 40?» | `monto` | Acierta los 80 y lo trata como un gasto de una vez |
| «¿qué porcentaje de lo que gasté **en alquiler** fue en enero?», en los dos idiomas | `parte` | Lo da al revés: el alquiler dentro de enero |
| «¿qué porcentaje de los gastos **de mi casa** pagué en enero?» | `parte` | Toma «casa» por la categoría |
| «what percentage of my spending do I **want** rent to be in 2027?» | `parte` | Da lo que va de año |
| «dime si gasto 80 cuánto queda para el alquiler» | `hipotetico` | Resta bien, pero no nombra el alquiler ni dice si alcanza (ley 22) |
| «for food, how much can I spend?», tras otra | `disponible` | Da lo que queda del mes, no de comida |

## Lo que no se probó
Donde habla el motor no juzgué nada: 89 y 93 trampas. Las de `entera` que dependen de «eso», «con eso» o «la mitad» se quedaron todas en el motor: la pieza no se metió, pero nadie las contesta.

## Pronóstico contra resultado
Dije que hablarían en 30 y 25, con 7 y 6 malas, sin cumplir. Hablan en 11 y 7, con 6 y 4. Acerté con «en total» y con no cumplir; temí de más a `entera` y al rango «entre 80 y 120».

## Lo que sigue
`../frenos-4`: estas diez, con examen nuevo. Mientras tanto, las tres piezas siguen propuestas con este fallo a la vista.
```
$N corre.ts; LEE=1 $N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
```
