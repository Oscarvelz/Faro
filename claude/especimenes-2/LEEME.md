# `especimenes-2`: más defectos del motor solo, medidos

Motor **1.3.1070**, el que vive, y **1.3.1060** al lado; sin ninguna pieza mía delante. Ocho libros sintéticos, los de `../nada`, con cuotas de préstamo, remesas, ahorros y deudas. **No curo nada:** son para los frentes del motor de la casa. No certifico mi trabajo.

Los dos peores van primero.

| Espécimen | Qué rompe | español | inglés |
|---|---|---|---|
| `meta-tomada-por-cuota` | «necesito 95000 en 15 meses, ¿cuánto al mes?» → «tendrías **C$52,323,458** en tus ahorros». Toma la meta por lo que se aparta cada mes, y en un libro en córdobas además la lee en dólares | 8 de 8 | 8 de 8 |
| `plazo-tomado-por-pago` | «sin deudas en 7 meses, ¿cuánto pago al mes?» → «Pagando C$7 al mes… sales en agosto 2051» | 12 de 12 | 9 de 12 |
| `cuota-en-el-cierre` | Ley 8: la cuota del préstamo entra como gasto en «¿cómo terminaré el mes?» | 4 de 4 | 4 de 4 |
| `cuota-a-estas-alturas` | Ley 8, contra el mes pasado a la misma fecha | 4 de 4 | 3 de 4 |
| `cuota-entre-dos-meses` | Ley 8, al comparar diciembre con enero | 2 de 4 | 4 de 4 |
| `cuota-en-el-mes-fuerte` | Ley 8, en «¿en qué mes gasté más?» | 4 de 4 | 4 de 4 |
| `cuota-en-la-categoria` | Ley 8, en el total del que sale la categoría mayor | 4 de 4 | no aplica |
| `desde-se-queda-corto` | «¿cuánto gasté desde enero?» → solo enero | 8 de 8 | 8 de 8 |
| `fuente-que-no-existe` | «¿cuánto me entró por jardinería?», sin jardinería en el libro → todo el ingreso del mes | 8 de 8 | 8 de 8 |
| `lo-que-dejo-una-fuente` | «¿cuánto me dejó clases?» → «gastaste C$0 en Clases» | 7 de 8 | 6 de 8 |
| `ingreso-que-sale-gasto` | «ingresos en diciembre, total» → lo gastado en diciembre | 8 de 8 | 0 de 8 |
| `envio-que-sale-gasto` | «¿cuánto envié el trimestre pasado?» → todo lo gastado | 4 de 4 | 4 de 4 |
| `mas-chico-sin-periodo` | «mi gasto más chico la semana pasada» → el de todo el historial | 8 de 8 | 8 de 8 |
| `siete-es-una-persona` | «reparte 640 entre siete amigos y yo» → «entre 2: siete C$320 · Tú C$320» | 8 de 8 | 8 de 8 |
| `impuestos-que-son-deudas` | «what taxes do I have to pay?» → «here is what you owe» | 0 de 4 | 4 de 4 |
| `mes-sin-nombre` | «Mes a mes: diciembre de 2026 C$13,108 · **de 2027** C$12,757» | 4 de 8 | 4 de 8 |

**Ley 8, la app se contradice.** En el mismo libro, «¿cuánto gasté este mes?» dice $1,576 y aparta la cuota de $24; «¿estoy gastando más rápido que el mes pasado?» dice $1,600. La 1.3.1070 ya corrigió el resumen del mes, la comparación por meses y el ritmo diario; faltan estas cinco.

**`mes-sin-nombre` tiene la causa a la vista.** En `ask2.ts` la tabla `MONTH_LABELS` se busca con el mes en dos cifras («01») y no lo encuentra de enero a septiembre.

**Entre versiones:** las mismas cuentas, salvo `desde-se-queda-corto` en inglés, que en la 1.3.1060 sale 4 de 8. No es que fallara menos: allí la cifra corta llevaba además la cuota dentro y mi comprobación no la reconocía.

**Las preguntas las elegí yo sabiendo que fallaban.** Las cuentas dicen que el defecto se repite en todos los libros, no con qué frecuencia le pasa a una persona. En `mes-sin-nombre` y `siete-es-una-persona` afiné la comprobación después de ver respuestas.

```
REPITE=1 $N especimenes.ts   # repite y compara con la salida de esa versión
VER=1 $N especimenes.ts      # cada respuesta
```
