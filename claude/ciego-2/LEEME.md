# `ciego-2`: ¿hablan mis piezas donde no deben?

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No cumple el tope del 2 %: 4 de 134 en español y 4 de 134 en inglés (3 %).** El tope son 2 por idioma. En las otras trampas en que hablan mis piezas, contestan bien.

| De 134 trampas por idioma | español | inglés |
|---|---|---|
| Habla el motor solo | 124 | 123 |
| Habla una pieza mía | 10 | 11 |
| … y contesta bien | 6 | 7 |
| … y contesta otra pregunta | 2 | 2 |
| … y contesta algo falso | 2 | 2 |
| Estropea lo que el motor hacía bien | 1 | 1 |

## Las ocho
| Pieza | Pregunta | Qué contesta |
|---|---|---|
| `frecuencia` (es, en) | «¿cuántas veces he pagado internet?» | «este mes fueron 0 veces». Son 6; **el motor solo lo daba bien** |
| `historia` (es, en) | «¿cuánto gasté el 29 de febrero?» | habla del 29 de febrero de 2026, que no existe. El motor hace lo mismo |
| `ranking` (es) | «¿debo más de lo que me deben?» | quién le debe más |
| `estacionalidad` (en) | «which season do I spend the most in?» | el mes, no la estación. El motor hace lo mismo |
| oído pequeño (es) | «¿tengo algún pago los domingos?» | lo que queda del mes |
| oído pequeño (en) | «how will I end the year?» | una proyección del ahorro |

Los frenos van en `../frenos`, y se miden con otras frases.

## Cómo se juzgó
Leí yo las 21 respuestas. El juicio, con la respuesta entera y una nota, está en `juicio.json`; la casa debería releerlo. Las trampas y lo que pide cada una se sellaron antes de correr. Las escribí yo, que conozco las piezas: otra mano podría encontrar más.

**No medido:** si las piezas callan de más, ni la calidad del motor donde ellas callan. Al leer la corrida en español vi que ahí falla mucho («¿cuántas categorías de gasto tengo?» recibe «11 gastos anotados»). Va a `../especimenes-4`.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Habla una pieza, por idioma | 45 | 10 y 11 |
| Contesta mal: español · inglés | 9 · 11 | 4 · 4 |
| Estropea, por idioma | 2 | 1 |

Culpé de antemano a `monto-4` y a las llanas: ninguna de las dos falló.

```
$N corre.ts; LEE=1 $N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts
```
