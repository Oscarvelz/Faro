# `porvenir`: qué hay que pagar en un período que aún no llega

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto19`, `Charla19`).

| De 35 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1 | 18 | 0 | 18 |
| Todo lo mío junto (`../ventana-3/junto.ts`) | 1 | 18 | 0 | 17 |
| **Con `porvenir`** | **33** | 2 | **30** | 5 |

- Donde habla, 63 de 63. **Un pleno es sospechoso**: el vocabulario se selló antes que las frases y ninguna pasó por la pieza, pero la mano es la misma. Falta repetirlo con frases más sueltas.
- De las 18 que no deben cambiar, 0 cambios por idioma.
- Dos de los falsos no lo son. A «¿cuánto voy a gastar en marzo?» contesta el motor con una estimación por el ritmo del mes, que es mejor que lo mío; mi clave pedía otra cosa.

## Qué contesta (en mis libros de prueba; hoy es 17 de febrero de 2027)
| Pregunta | Ahora |
|---|---|
| «¿qué me toca pagar del 19 al 27 de febrero?» | «…te tocan 2 pagos, $292 en total: «Internet», $32, el 20 de febrero de 2027; «Alquiler», $260, el 23 de febrero de 2027.» |
| «¿cuánto debo pagar antes del 23 de febrero?» | «Del 17 de febrero de 2027, hoy, al 22 de febrero de 2027 te toca 1 pago: «Internet», $32…» |
| «gastos del 20 al 25 de febrero» | «Ese período aún no llega. … te tocan 2 pagos, $292 en total… En esos mismos días de 2026 no hay gastos anotados.» |

El motor, a «¿cuánto tengo que pagar del 18 al 28 de febrero?» en otro libro, contesta: «Sí… pagando C$28 te quedan C$13,262».

## Lo que la casa tiene que mirar
- **Repito los pagos mensuales en los meses que vienen.** El motor dice que esa cuenta no se puede hacer desde el libro. `../preguntas` ya la hacía para «el mes que viene». Cuando la uso, la respuesta lo dice: «Cuento con que los pagos de cada mes sigan igual».
- **Arregla el defecto de `../tramos-3`** con los días que aún no llegan («total de gastos del 18 al 28 de febrero»). «Gastos de marzo», sin días, sigue como estaba.

## Lo guardado
De 14,104 filas cambian 5. Tres pasan de «bien» a «otra pregunta»: antes se daba solo el primer pago de los próximos 10 días y ahora todos, con el total. Ese juez no reconoce la forma nueva. De 6,224 turnos cambian 2, los dos a mejor.

## Lo que no hace
- Calla si hay tarjetas, si se nombra un pago («¿cuánto pago de alquiler en marzo?») y con los cobros.
- No menciona lo vencido sin pagar.
- No entiende «what needs to be paid», «add up to», «leaves my account», «the first thing I have to pay», «¿cuánto suman los pagos de marzo a mayo?».

## Pronóstico contra resultado
Dije 28 y 27 con la pieza; salió 33 y 30. Dije 3 y 3 el motor; salió 1 y 0. Lo de los 2 turnos lo escribí antes de que acabara esa cuenta; acabó después de la corrida y son 2.

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
