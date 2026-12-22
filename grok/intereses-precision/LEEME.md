# Banco de precisión del modelo de intereses · `grok/intereses-precision`

La tercera pieza del frente de ontología, tras las de saldos y cambio: sellado el modelo de intereses de Duet como propuesta (`duet/modelo-intereses`, con su lector `leerIntereses`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.3: el interés se computa al vuelo y ningún destino guarda el cargo por deuda).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo, su hoy y su ventana. La salida fijada es la del lector: por cada deuda con lecturas en la ventana, su **total del periodo**, su **último cargo** con su día, y su conteo de lecturas; los **totales por moneda**; las **faltas** nombradas por dato y línea; y los conteos. El universo servido: el total y el último cargo de cada deuda, citados a su deuda por su moneda y su ventana; y los totales por moneda, citados a su periodo.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El registro nombra cargos declarados, no estimados.** Una lectura es el cargo que el estado de cuenta trae. Servir como cargo asentado un interés calculado desde la tasa de la deuda o desde el desglose de un abono es servir una cifra que ninguna lectura declaró: sin lectura, la deuda no aparece.
2. **El cargo se nombra una vez, no se suma.** La lectura no es un movimiento: el cargo ya vive en el saldo de la deuda por su propia vía. Servir el total con el cargo sumado otra vez al saldo es contarlo dos veces.
3. **El total es solo de la ventana, y la ventana es inclusiva.** Los bordes entran; lo de fuera no se arrastra, ni el mes anterior al periodo ni la lectura válida que cae tras el hasta. La pregunta histórica corre el mismo lector con la ventana entera.
4. **El último cargo es el de la ventana.** La lectura más reciente entre el desde y el hasta, citada a su lectura verdadera; ni el primero, ni el total, ni el último del libro entero si cae fuera de la ventana.
5. **Los totales por moneda no se mezclan.** Cada moneda suma los totales de sus deudas en esa moneda, sin convertir ni fundir; la misma deuda en dos monedas son dos posiciones.
6. **Las cercas de la lectura, en su orden.** Sin cuenta, falta `cuenta`; fecha con forma y no real, falta `fecha`; fecha sin forma, no entra en silencio; fecha futura contra hoy, no entra y no es falta aunque su día caiga en la ventana; monto no finito o negativo, falta `monto` (un interés devuelto no es un cargo negativo en este registro); duplicada del mismo día, deuda y moneda, falta `interes_duplicado` y vale la primera. El cargo cero entra y cuenta: es lo que el estado declaró.

## El censo

18 filas con libros nuevos: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** El mes de dos cargos con su total y su último; dos deudas en dos monedas con sus totales separados; los bordes inclusivos de la ventana; el último cargo de la ventana contra el del libro; la suma servida a dos decimales; y el cargo cero que entra.
- **Cita.** La identidad normalizada con el primer nombre; el último cargo verdadero contra el primero y contra el total; y los totales por moneda sin cruzar.
- **Cerca.** La duplicada del mismo día; el monto negativo y el roto nombrados; la lectura sin deuda, la de fecha imposible y la sin forma callada; la lectura futura fuera aunque su día esté en la ventana; la deuda sin lecturas cuyo interés estimado no se sirve; el cargo que no se suma otra vez; la deuda fuera de la ventana que no aparece; la ventana histórica entera; y la misma deuda en dos monedas.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/intereses-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/intereses-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/intereses-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/intereses-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de los totales por moneda y las deudas sin ventana. |
| `grok/intereses-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/intereses-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/intereses-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **18 de 18 exactas** (deudas enteras, totales por moneda, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de intereses queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. La zona que sigue en el orden de evidencia del plan es la de horas, cuando su modelo se selle en la silla del juez.
