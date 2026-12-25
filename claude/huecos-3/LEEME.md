# `huecos-3`: los cuatro huecos, con más palabras

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa la puerta: 64 y 62 de 64, sin un falso en lo que toca. No la propongo aún:** el número es demasiado bueno y sé por qué. La misma pieza, sin tocarla, va a `../huecos-4`.

| De 64 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 14 | 44 | 6 | 44 |
| Todo lo mío junto | 16 | 42 | 9 | 41 |
| **Con `huecos-3`** | **64** | 0 | **62** | 2 |

De fuera, 0 cambios en 96.

## Por qué no me fío
Escribí el examen y, media hora después, la lista de palabras. En ella hay palabras que solo salen de aquí: «propuse», «gusto», «acuérdame», «dip», «sitting». La cuenta de aciertos **no mide** cuánto entenderá de otra persona. Lo que sí mide algo es que no se equivoque.

## Qué cambió frente a `../huecos`
- **rojo** ya no lleva frases hechas: un solo monto, la idea de quedar en rojo, y como mucho dos palabras desconocidas, detrás de un artículo o del monto: la cosa que se compra. Con familia, meses, cuotas, «por persona» o «%», calla.
- **plazo, ingreso y antes**: las mismas, con más palabras.

## Lo guardado, mirado antes de sellar
- Exámenes de `../huecos` y `../huecos-2`: 56 y 56 de 56; 64 y 62 de 64. Son material: no miden.
- 14,104 filas: habla en 79 y cambia 22, ninguna a peor. La primera versión estropeaba tres.
- 6,224 turnos de charla: no habla.

## Lo que falla
«Let's say I put 80 a month in savings. **Where will I be** in six and a half years?» (2): el motor lo toma por consejo de inversión.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 10 · 13 · 46 | 14 · 16 · 64 |
| Inglés: motor · todo · con pieza | 9 · 11 · 42 | 6 · 9 · 62 |
| Falsos en lo que toca · fuera | 1 · 1 | 0 · 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=huecos-2 CUENTA=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts
```
