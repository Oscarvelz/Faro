# `extremos`: «¿cuál fue mi gasto más grande?»

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se proponen las manos** (`manos.ts`, sin pesos, 0 MB de base), y su sitio es **delante** del motor.

| Dentro, 136 filas | bien | falso | otra pregunta | sin cifra |
|---|---|---|---|---|
| El motor solo | 19 | 2 | 76 | 39 |
| **Manos delante** | **89** | 0 | 37 | 10 |

| Por idioma | motor solo, bien | manos delante, bien | se meten |
|---|---|---|---|
| Español | 11 de 68 | **44 de 68** | 0 de 56 |
| Inglés | 8 de 68 | **45 de 68** | 0 de 56 |

- **No estropean** ninguna respuesta que ya estaba bien.
- **Detrás del motor** el hueco es chico: calla 29 de 136. Ahí las manos dan 21 bien, la grande 2 y la fija 2. Por idioma, las manos dan 9 de 10 en español y 12 de 19 en inglés.
- **La grande** abre siempre el gasto más grande de la historia: pierde lo chico, los ingresos, el concepto y el periodo.

La colocación delante queda **propuesta, no medida**, hasta la corrida contra el banco de la casa.

## Terreno: qué hace el motor solo
Sabe contestar, pero solo con sus palabras: «¿Cuál fue mi gasto más grande en luz en agosto?». Con las de la persona contesta otra cosa: a «¿cuánto fue lo más que pagué por luz?» da el total de luz.

Además **pierde el periodo en silencio**, aun con sus propias palabras:

| Periodo pedido | Lo que mira |
|---|---|
| «desde agosto», «entre agosto y octubre» | solo agosto |
| «ayer», «hoy», «el año pasado», «el trimestre pasado» | toda la historia |
| «esta semana» o «la semana pasada», en ingresos o en lo más chico | toda la historia |
| «la semana pasada», con un concepto | la semana, pero pierde el concepto |

La respuesta dice qué ventana miró, así que no es falsa: es otra pregunta. **Las manos callan en esos periodos.** De ahí salen 45 de las 47 que no quedan bien.

Y dos palabras: «gasto más chico en *gasoline*» da el de otro concepto, porque el libro dice «Fuel». Las manos escriben el nombre del libro.

## Pronóstico contra resultado
| | dicho (es / en) | salió (es / en) |
|---|---|---|
| Motor solo, bien | 18 / 20 | 11 / 8 |
| El motor calla | 28 / 24 | 10 / 19 |
| Manos delante, bien | 40 / 42 | 44 / 45 |
| Manos detrás, bien | 14 / 13 | 9 / 12 |
| Se meten | 1 / 2 | 0 / 0 |

Creí que el motor callaría el doble. No calla: contesta otra cosa.

## Lo que salió mal o no se probó
- Las manos no conocen «when» («when did I spend the most on school at once?»): 2 filas, sin corregir.
- «¿Cuál fue mi segundo gasto más grande?» y «mis tres gastos más grandes» quedan fuera: el motor no tiene forma para eso.
- **Un solo autor** escribió las frases y, minutos después, las manos. El orden es real, la ceguera no es completa.
- 136 filas salen de 68 formas, dos libros cada una.
- Sin probar: app viva, teléfono, voz real, frases de personas reales, dos movimientos con el mismo monto, y monedas mezcladas.

## Aparcado para la casa
> **Pregunta 1.** Cuando la persona pide un periodo que el motor pierde («mi mayor gasto desde agosto»), ¿quiere la casa que las manos callen y conteste el motor con otra ventana, como hoy, o que en ese caso no se conteste nada hasta que el motor lea el periodo?

## Trabajo que sigue
La corrida contra el banco de la casa. Del lado del Constructor, los periodos de la tabla: con ellos, las mismas manos ganarían hasta 45 filas más.

## Sellos y reproducción
- Sello A (reglas, examen, piloto y juez): 09:13:42Z. Sello B (manos, material y pronóstico): 09:14:49Z. Una sola corrida, después.
- El juez repite mi juicio a mano 34 de 34. Ocho filas son respuestas que alteré yo, porque el piloto no dio ningún falso.
```
R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"
$R --test extremos.test.ts
VETA=. REJUICIO=1 $R ../taller/medir.ts
python3 ../taller/restos.py extremos        # fila por fila, lo que no quedó bien
SOLO=extremos $R ../taller/choque.ts        # ninguna otra veta choca; 4 frases propias en el mapa
```
