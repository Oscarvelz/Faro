# Banco de precisión del modelo de cambio · `grok/cambio-precision`

La segunda pieza del frente de ontología, tras la de saldos: sellado el modelo de cambio de Duet como propuesta (`duet/modelo-cambio`, con su lector `leerTasas`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.2: una sola tasa vigente en los ajustes, sin historia).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo, su hoy y el par que se pide. La salida fijada es la del lector: la **vigente** del par (su tasa, su día y su origen), la **serie** de una lectura por día hasta hoy, la **variación** cuando la serie tiene dos o más días, las **faltas** nombradas por dato y línea, y los conteos. El universo servido: la tasa vigente y su fecha, citadas a su lectura por el par, el día y el origen; y las tres cifras de la variación, citadas a la serie del par.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El par se sirve tal como se declaró.** El lector no invierte tasas ni las encadena: el par inverso y el par fabricado por cadena no tienen lecturas, y su salida vacía se lee como ausencia, nunca como una tasa derivada.
2. **El día lo manda la precedencia de origen.** Manual, operación, pública: la tasa de la persona manda sobre la de su operación, y la de su operación sobre la de la fuente, como la manual manda hoy en el ajuste. Dos orígenes el mismo día no son duplicado: son precedencia. La duplicada es del mismo día y el mismo origen, y vale la primera.
3. **La tasa de un día es la última en o antes de él.** Así se lee el pasado, corriendo el mismo lector con ese día por hoy. El día sin lectura propia lo sostiene la anterior, citada con su fecha verdadera; y antes de la primera lectura no hay tasa que servir: la abstención es la respuesta.
4. **La variación es de la serie, a seis decimales.** La última menos la primera de la serie hasta hoy, con su signo; con menos de dos días no se compone y sale en nulo, sin inventarla contra otro par ni contra un día fabricado.
5. **Una lectura no es una historia.** La tasa corriente sola (una sola lectura en el registro) sirve su vigente y nada más: servirla como historia es servir lo que el libro todavía no guarda, que es justo el hueco que el modelo llena al llegar la segunda lectura.
6. **Las cercas corren sobre el par pedido.** Sin par entero, falta `par`, y corre antes que el par se compare; fecha con forma y no real, falta `fecha`; fecha sin forma, no entra en silencio; tasa no finita o no positiva, falta `tasa`. Lo de otro par no entra ni se nombra en esta lectura, ni siquiera su fecha imposible.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** La serie de dos lecturas con su variación; el día con dos orígenes leído por la manual; la operación mandando sobre la pública; la variación negativa con su signo; la lectura única sin variación; y la variación compuesta a seis decimales.
- **Cita.** El par inverso que no se deriva; el par encadenado que no se fabrica; y la tasa de un día pasado citada a su lectura verdadera y no a la corriente.
- **Cerca.** La abstención antes de la primera lectura; el día sostenido por la anterior con su fecha; la duplicada del mismo origen; la precedencia que no es duplicado; la tasa cero y la rota nombradas; el par incompleto que no se completa; la fecha imposible nombrada y la sin forma callada; la lectura única que no es historia; y el otro par que no contamina.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/cambio-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/cambio-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/cambio-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/cambio-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de la vigente y la variación. |
| `grok/cambio-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/cambio-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/cambio-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (vigente, serie, variación, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de cambio queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. La zona que sigue en el orden de evidencia del plan es la de intereses, cuando su modelo se selle en la silla del juez.
