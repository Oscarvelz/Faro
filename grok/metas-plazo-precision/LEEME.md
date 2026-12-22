# Banco de precisión del modelo de metas con plazo · `grok/metas-plazo-precision`

La pieza de la zona débil que el plan nombra tras los cinco destinos ausentes: sellado el modelo de metas con plazo de Duet como propuesta (`duet/modelo-metas-plazo`, con su lector `leerMetasConPlazo`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.6: la meta trae su blanco y ningún plazo en campo alguno).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo y su hoy. La salida fijada es la del lector: por cada meta con plazo declarado, su **blanco**, su **apartado**, lo que le **falta**, los **días que quedan**, el **ritmo diario que necesita** y su **estado**; las **faltas** nombradas por dato y línea; y los conteos. El universo servido: el plazo, citado a su declaración; el apartado, el restante y los días, citados a la línea de la meta por su inicio, su plazo y su moneda; y el ritmo, solo cuando el esperado lo trae, citado a hoy. Cuando el ritmo es nulo no hay figura que servir: el nulo es la respuesta.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El ritmo es lo que falta entre los días que quedan.** No entre los días del tramo, ni guardado por separado: sale de las dos cifras y los dos días que la línea declara, para que nunca haya una cifra del ritmo que pelee con las que la componen.
2. **La vencida no deriva ritmo.** Si el plazo pasó sin cumplir, el ritmo es nulo y se lee su estado: inventarlo dividiendo entre los días que no quedan, o entre los del tramo como si aún corriera, es servir una cifra que el libro no sostiene. La cumplida, en cambio, sirve su ritmo en cero, con su restante en cero.
3. **La meta sin plazo no entra, como ausencia.** En esta lectura no aparece y no se le sirve un ritmo en cero: su ritmo sigue sin existir, declarado, y la meta sigue siendo meta del libro para todo lo demás.
4. **El plazo debe ser posterior al inicio, la ley de la cadena de metas.** El igual o anterior sale por su falta `plazo`; el plazo con forma y no real, por su falta `fecha`; el plazo sin forma, no entra en silencio.
5. **El apartado llega hasta hoy y con su tope en el restante.** Los apartados futuros no cuentan; el de fecha imposible se nombra por su falta y no suma; el que nombra una meta no declarada no entra en silencio. El apartado se sirve entero aunque pase el blanco, y el restante tiene su tope en cero.
6. **Dos puntos de la forma plana, nombrados y no absorbidos.** En el papel, el apartado nombra su meta por el nombre exacto recortado de la declaración, sin la normalización de identidad de las otras piezas de esta línea: el apartado que lo trae con otra escritura no entra en silencio. Y el apartado en otra moneda suma su cifra tal cual, sin tasa: la conversión con la tasa de la línea es la ley del lector de metas cerrado de la casa, y la forma real de este modelo la lleva; el papel la declara aquí para que nadie lea el banco como si convirtiera.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** La meta en curso con sus cuatro cifras; la cumplida antes de su plazo; la vencida sin ritmo; el apartado que pasa el blanco; el ritmo a dos decimales; y el día del plazo sin cumplir, ya vencida.
- **Cita.** El apartado de otro nombre que no entra; el apartado en otra moneda sumado tal cual; y el apartado como suma contra el último apartado y contra el restante.
- **Cerca.** La meta sin plazo como ausencia; el plazo igual y el anterior, por su falta; el plazo imposible nombrado y el sin forma callado; la duplicada que vale la primera; el apartado fantasma que no entra en silencio; el apartado futuro fuera; el apartado de fecha imposible nombrado; la vencida sin ritmo inventado; y la declaración sin nombre o sin blanco que se nombra y no entra.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/metas-plazo-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/metas-plazo-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/metas-plazo-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/metas-plazo-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca del ritmo nulo y el restante. |
| `grok/metas-plazo-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/metas-plazo-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/metas-plazo-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (metas enteras, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de metas con plazo queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. Quedan en el mapa las zonas de frecuencias y de estado de sesión, cuando sus modelos se sellen en la silla del juez.
