# `vuelta-4`: revisar lo gastado en un concepto

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa en los dos idiomas: 90 y 89 de 96. La propongo en el sitio de `../vuelta`, detrás de todas las mías.**

> «¿Cuánto gasté en guardería el mes pasado?»
> **Motor solo:** «En ahorros tienes C$29,622». **Con la pieza:** «El mes pasado gastaste C$3,900 en Guardería (1 gasto).»

| De 96 por idioma, nombres corrientes | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 71 | 25 | 62 | 30 |
| Todo lo mío | 71 | 25 | 65 | 27 |
| Con `../vuelta` | 71 | 25 | 68 | 27 |
| Con `../vuelta-3` | 72 | 24 | 71 | 24 |
| **Con `vuelta-4`** | **90** | 6 | **89** | 6 |

- De lo que cambia, 43 de 43 a bien. De fuera, 0 cambios en 96.
- Exámenes ya vistos: ninguna perdida (48 y 48; 119 y 119; 96 y 96).
- En las 14,104 filas viejas cambia una, a bien.

## Qué hace, en orden
1. Si la respuesta ya habla de lo gastado y nombra el concepto, no toca nada.
2. Si no, prueba otras maneras de preguntarlo al motor.
3. Si ninguna sirve, y el nombre está **exacto** en el libro y el periodo es claro, suma las líneas.
4. «Desde octubre»: el motor contesta solo octubre; la pieza suma hasta hoy.

Calla ante cuotas de préstamo y ahorro (leyes 8 y 10), dos monedas o un periodo que no entiende.

## Lo que queda mal: 13 de 192
- **Once son «desde» con algo delante:** «desde noviembre, ¿cuánto gasté en medicinas?», «oye, ¿cuánto gasté en… desde octubre?». La pieza no lee esas frases, y el motor contesta un solo mes.
- «since November, how much did I spend on gym membership?»: el motor habla de precios de la calle.
- «how much have I spent on parking this year?»: el motor dice $709 y mi clave $637. La diferencia son dos «Payment · Rupert» de $36: abonos de un préstamo que en ese libro llevan la subcategoría de estacionamiento. El motor suma por subcategoría y yo por nombre.

## De dónde sale la mejora
Casi toda viene de «desde»: puse una de cada cuatro preguntas así, y nadie sabe si la gente pregunta tanto de esa manera. **Sin «desde», mis piezas ya acertaban 136 de 144, y con la revisión son 143.** Lo que arregla ahí son dos nombres: «gym membership» y «hardware store» (y «cuota del gimnasio» una vez). Donde pesa es en nombres como los de `../vuelta-3`.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · `vuelta-3` · esta | 62 · 70 · 72 · 93 | 71 · 71 · 72 · 90 |
| Inglés: motor · todo · `vuelta-3` · esta | 60 · 70 · 72 · 92 | 62 · 65 · 71 · 89 |
| Falsos en lo que cambia | 0 | 0 |
| De fuera | 1 vuelve al motor | 0 |

## Reservas
- La clave y la pieza hacen la misma suma, las dos mías. La comprobación de fuera es el motor: 183 de 184 iguales.
- El nombre tiene que estar escrito como en el libro, salvo tildes y mayúsculas.
- Una frase de fuera («when did I last pay for movies?») ya estaba en `../frecuencia`; no toca la pieza.
- No la he medido dentro de una conversación.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=vuelta-3 CUENTA=1 $N corre.ts; FILAS=1 $N corre.ts
```
