# Banco de precisión del modelo de frecuencias · `grok/frecuencias-precision`

La pieza del modelo que el plan nombra como el que no existe: sellado el modelo de frecuencias de Duet como propuesta (`duet/modelo-frecuencias`, con su lector `leerFrecuencias`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.7: la cadencia vive como palabra por línea y no hay entidad de cadencia con intervalo que un lector recorra).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo, su hoy y su ventana. La salida fijada es la del lector: por cada cosa con frecuencia declarada, su **patrón** (el intervalo y la unidad), sus **ocurrencias en la ventana**, la **próxima** y las **veces**; las **faltas** nombradas por dato y línea; y los conteos. El universo servido: el intervalo, citado a su patrón; cada ocurrencia, citada a su patrón en la ventana; la próxima, citada a su patrón calculado a hoy; y las veces, citadas a la ventana. Ninguna ocurrencia se cita a una fecha guardada: el patrón es la única fuente, y eso es lo que el banco protege.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El patrón es la única fuente.** Ninguna ocurrencia sale de una fecha guardada por separado: la foto del próximo vencimiento que una línea vieja guarde no es una fuente de este lector, y la próxima se calcula del patrón aunque la foto diga otro día.
2. **El patrón cuenta desde su ancla, hacia adelante.** No se alinea al calendario (la quincena del ancla 21 cae el 6 y el 21, no el 15 y el 30) y no retrocede antes del ancla para llenar una ventana: la ventana anterior al ancla trae cero veces, y la próxima es el ancla misma.
3. **El mes corto ajusta, no salta ni inventa.** En meses y años el patrón cae en el día del ancla ajustado al último día del mes corto, y cada paso se calcula desde el ancla, así que tras el 28 de febrero vuelve el 31 de marzo, y el ancla del 29 de febrero cae el 28 en los años cortos y el 29 en los bisiestos.
4. **La próxima no trae ventana.** Es la primera ocurrencia en o después de hoy (la de hoy cuenta), y se sirve aunque caiga fuera de la ventana pedida; las veces, en cambio, son solo las de la ventana.
5. **La línea sin patrón declarado no entra, como ausencia.** La que trae su cadencia como palabra o su foto de vencimiento no es una declaración de este modelo: no aparece, y no se le inventa una cadencia desde su palabra.
6. **Las cercas de la declaración, en su orden.** Sin cosa, falta `cuenta`; ancla con forma y no real, falta `fecha`, y sin forma no entra en silencio; intervalo que no es entero positivo o unidad fuera de días, semanas, meses y años, falta `frecuencia`; duplicada de la misma cosa, vale la primera y la segunda sale por su falta `frecuencia_duplicada`.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** Lo mensual, lo semanal con la próxima hoy, la quincena contada del ancla, el bimestral desde el 31, lo anual, y el de cada diez días con sus cuatro veces.
- **Cita.** El ajuste del mes corto con la vuelta al 31; la próxima calculada del patrón contra la foto guardada; y la primera escritura del libro mandando el nombre.
- **Cerca.** La línea sin patrón como ausencia; el intervalo cero, el roto y la unidad ajena, por su falta; el ancla imposible nombrada y la sin forma callada; la duplicada que vale la primera; el patrón sin cosa; la ventana antes del ancla en cero; el ancla en 29 de febrero entre años; las dos cosas sin total entre ellas; y la próxima servida fuera de la ventana corta.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/frecuencias-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/frecuencias-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/frecuencias-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/frecuencias-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de las veces y la próxima. |
| `grok/frecuencias-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/frecuencias-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/frecuencias-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (cosas enteras, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de frecuencias queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. Queda en el mapa la zona de estado de sesión, cuando su modelo se selle en la silla del juez.
