# `nada`: las 42 familias de «nada», una sola pasada

Medido contra main **1.3.1060**. No certifico mi trabajo: la casa reproduce y adjudica. Es el punto 7 del contrato.

## Veredicto
**12 de las 42 se mueven y pasan a candidatas con examen propio. Las otras 30 quedan confirmadas en nada y no se vuelven a mirar.**

| Se mueve | Idioma | Hoy, de 5 (es / en) | Con la mejor pregunta | Qué pasa |
|---|---|---|---|---|
| acciones | es y en | 0 / 0 | 5 / 4 | calla ante «mándale 50 a mi mamá» |
| archivo | es y en | 0 / 0 | 5 / 5 | no reconoce «quiero guardar mi libro en un archivo» |
| recorte | es y en | 1 / 0 | 5 / 5 | calla ante «¿de dónde puedo recortar?» |
| sintesis | es y en | 1 / 1 | 5 / 5 | «a este ritmo, ¿cuánto habré gastado a fin de mes?» da el gasto por día |
| meta | es y en | 1 / 2 | 5 / 5 | toma la meta por lo que se aparta cada mes: **inventa ahorros de millones** |
| deriva | es y en | 2 / 1 | 5 / 5 | casi todo es silencio |
| disponible | es y en | 2 / 2 | 5 / 5 | contesta con lo ahorrado, que es justo lo que se pidió dejar fuera |
| ingreso | es | 2 / 5 | 5 / 5 | «lo mínimo que suelo ganar» da lo típico |
| persona | es | 2 / 3 | 5 / 5 | casi todo es silencio |
| calculadora | en | 3 / 1 | 5 / 5 | «720 over 12», «take 180 away from 640» |
| futuro | en | 3 / 1 | 5 / 5 | «how much saved do I reach December with?» |
| ya-pague | en | 3 / 2 | 5 / 5 | «am I done with the rent?» habla de deudas |

«Hoy» es el motor, y la grande detrás donde el motor calla. Los números son de la segunda cuenta (abajo).

**En las 34 familias con pregunta en el banco** (170 filas por idioma):

| | español | inglés |
|---|---|---|
| El motor contesta bien | 78 | 63 |
| El motor contesta mal | 30 | 22 |
| Hoy, con la grande detrás | 104 | 100 |
| Techo: la mejor pregunta | 166 | 164 |

## Confirmadas en nada (30)
- **La app ya las sirve bastante bien (21):** gustos, ausencia, comparar, confirmacion, conteo, cuenta-origen, precio-tiempo, proyeccion, recencia, regla, relator, tasa, aprendizaje, capacidades, limites, respaldo, falta, total, porque, presupuesto y series.
- **El motor no tiene la respuesta (1):** cambio-deuda. «¿Bajó mi deuda?» no se contesta de ninguna forma que yo conozca, así que no hay manos que valgan.
- **Sin pregunta en el banco (4):** anotar, frontera, fuera y no-pregunta. El motor no soltó cifras del libro en 3 de 5 filas de ningún idioma.
- **No son algo que se pregunte (4):** ninguna, la clase vacía, hueco y verificacion. Confirmadas por definición, sin filas.

## Lo que salió mal
- **Mi mapa se equivocó en 12 de 42.** Miraba sobre todo las filas que el motor calla. En estas familias el motor también falla hablando: 52 filas de 340.
- **Dos cuentas.** Leí a mano las 61 respuestas que el juez dio por malas, y 9 eran buenas. La primera cuenta movía 14 familias; la segunda, 12: series y cuenta-origen se quedan. Las nueve están nombradas en `segunda.ts`, y el juez sellado no se tocó. Solo releí las malas, no las buenas.
- **`fuera` del medidor común** cuenta como «contesta algo» cualquier respuesta, aunque sea un «eso no lo fallo yo». Por eso uso la cuenta de cifras.

## Defectos del motor, vistos aquí
- «Necesito 95000 en 15 meses, ¿cuánto al mes?» → «tendrías $1,426,248 en tus ahorros». Son 95,000 **al mes**; nadie dijo eso. Cuatro filas así, dos por idioma. Es el peor.
- «80 al mes por 8 meses, ¿cuánto ahorro?» → aparta C$8 cada mes.
- «What taxes do I have to pay?» → la lista de deudas.
- «¿Qué fue lo último que compré?» → un envío de remesa.
- «¿Gasté más en diciembre o en enero?» → en unos libros los dos meses enteros, en otros solo «Gastos hormiga».

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| El motor solo, es / en | 45 / 38 % | 42 / 35 % |
| Con la grande detrás | 60 / 55 % | 58 / 57 % |
| El motor habla mal | 20 % | 18 % |
| Se mueven, con banco | 9 | 14, y 12 tras releer |
| Cuáles | 9 nombradas | acerté 5: meta, archivo, acciones, ingreso, ya-pague |

(Porcentajes de la primera cuenta, la del juez.)

## No probado
- **La verdad es lo que el motor contesta a la mejor forma**, no una cuenta aparte. Aquí se mide si la pregunta llega. En los exámenes de las candidatas la verdad saldrá de los libros.
- Cinco filas por idioma son pocas. Sirven para decidir dónde poner un examen, no para decir cuánto se gana.
- Tarjetas de crédito: los libros no traen ninguna.

## Aparcado para la casa
Nada que me frene.

## Trabajo que sigue
Examen y manos para las 12, con libros propios y filas de fuera. Primero las que se mueven en los dos idiomas.

## Sellos y reproducción
Sello A: 15:27:52Z, confirmado en el remoto. Sello B: 15:28:02Z. Una corrida.
```
$R mapa2.ts              # REPITE=1 compara; LEE=meta enseña sus filas
REPITE=1 $R segunda.ts   # la segunda cuenta
```
Lo demás, en [`../taller/repro.md`](../taller/repro.md).
