# `vuelta-2`: treinta nombres corrientes por idioma

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa: 103 y 105 de 120, y pedía 114.** No estropea nada y mejora un poco a `../vuelta`, pero lo importante es lo que midió: **el nombre que alguien le pone a un gasto confunde al motor más de lo que creía.**

| De 120 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 96 | 19 | 91 | 16 |
| Todo lo mío | 100 | 15 | 103 | 12 |
| Con `../vuelta` (propuesta) | 101 | 14 | 103 | 12 |
| **Con `vuelta-2`** | **103** | 12 | **105** | 10 |

De lo que cambia, 5 de 5 a bien. Fuera, 0 de 60. En las 14,104 filas cambia una, a bien.

## Los nombres que confunden
| Nombre | Qué contesta el motor a «¿cuánto gasté en…?» |
|---|---|
| guardería | lo que tienes en ahorros: le suena a «guardar» |
| ahorro navideño, christmas savings | lo mismo |
| lotería, lottery | «un premio que todavía no cayó no es una cifra de tu libro» |
| suscripción, subscription | la suma de todas las suscripciones, no la línea que se llama así |
| car loan | «no tienes un préstamo así» |

Son 4 de 30 nombres en cada idioma. Los demás salen bien en los cuatro periodos.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · `vuelta` · esta | 105 · 108 · 111 · 114 | 96 · 100 · 101 · 103 |
| Inglés: motor · todo · `vuelta` · esta | 85 · 104 · 106 · 110 | 91 · 103 · 103 · 105 |
| Falsos en lo que cambia | 0 | 0 |
| Fuera | 0 | 0 |

## Lo que salió mal
- **Dos claves están mal, y son mías:** en los libros ya había un ingreso llamado «Propinas» y «Tips», y mi suma lo juntó con el gasto. «En diciembre gastaste $280 en Propinas» es correcto y el juez lo da por falso. La cuenta justa sería 104 y 106. No la cambio: tampoco pasaría.

## Lo que sigue: `../vuelta-3`
Cuando ninguna manera de decirlo sirve y el concepto está en el libro con ese nombre exacto, **sumar sus líneas** y contestar con eso. Se puede comprobar contra el propio motor en todos los nombres que sí entiende.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 $N corre.ts
```
