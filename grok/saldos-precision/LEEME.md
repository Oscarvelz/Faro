# Banco de precisión del modelo de saldos · `grok/saldos-precision`

La pieza que el disparador del frente de ontología nombró: sellado el modelo de saldos de Duet como propuesta (`duet/modelo-saldos`, con su lector `leerSaldos`), este banco fija la precisión de lo que ese lector sirve, contra el lector sellado y contra el mapa sellado de la ontología (su hueco 2.1: la cuenta es nombre e icono, y la única lectura de saldo guardada es la de las tarjetas).

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas. La suerte del modelo la decide el censo del paso 2 del plan, no este banco: si el censo no le da sus 10 filas, el modelo se archiva y este banco muere en papel con él, que es un resultado del frente.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, el 2026-12-21. Lo sella el Juez · Círculo ❄️ contra el lector sellado.

## Lo que el banco fija

La entrada de cada fila es un libro nuevo en la forma plana del modelo y su hoy. La salida fijada es la del lector: por cada cuenta y moneda con lectura, su **posición** (el declarado de la lectura vigente, su fecha, la diferencia en la lectura y el saldo anclado), las **faltas** nombradas por dato y línea, y los conteos. El universo servido de cada posición: su declarado y su fecha, citados a la lectura por su cuenta, su moneda y su día; su diferencia, citada a la lectura en que nació; y su saldo, citado como anclado al día de hoy.

Las decisiones que el banco declara, todas desde la especificación del modelo sellado:

1. **El declarado es el de la lectura, no el de la suma.** Una cuenta sin lectura no aparece, y servir lo que sus movimientos suman como «saldo declarado» es otra cifra: la suma responde otra pregunta.
2. **La diferencia se dice, no se corrige.** Es lo que los movimientos suman hasta el día de la lectura menos el declarado, con su signo; el saldo anclado sigue al declarado aunque la diferencia no sea cero, y taparla (servir el anclado como la suma, o la diferencia como cero) es servir otra cosa.
3. **El día de la lectura no se cuenta dos veces.** Los movimientos de ese día ya están dentro de la lectura: viven en la suma hasta ella, nunca en la de después. Y entre dos lecturas, lo posterior a la primera ya vive en la segunda.
4. **La vigente es la última en o antes de hoy.** La lectura futura no entra y no es falta; la cuenta que solo tiene una futura queda sin posición. Lo futuro tampoco entra en las sumas del anclado.
5. **Las cercas de la lectura, en su orden.** Sin cuenta, falta `cuenta`; fecha con forma y no real, falta `fecha`; fecha sin forma, no entra en silencio (la cerca de la casa); monto no finito, falta `monto`; duplicada del mismo día, cuenta y moneda, falta `saldo_duplicado` y vale la primera. Los movimientos ilegibles no suman y no son faltas de este lector.
6. **La identidad manda sobre la escritura.** La cuenta es su identidad normalizada y el nombre que se muestra es el de su primera escritura en el libro entero; dos escrituras de la misma cuenta son una posición.
7. **El origen de la lectura no viaja en la forma plana.** La especificación del modelo declara que la lectura guarda su origen (foto o manual, como en las tarjetas) en la forma real del libro; el modelo ejecutable en papel no trae ese campo en sus líneas, así que las citas de este banco fijan la cuenta, la moneda y el día de la lectura, y el origen queda nombrado aquí como el único elemento de la cita que la forma plana no puede fijar. Cuando la casa construya la forma real, la cita lo lleva.

## El censo

19 filas con libros nuevos: **6 de cifra, 3 de cita, 10 de cerca**, en español e inglés.

- **Cifra.** La lectura que cuadra; la diferencia positiva dicha con su signo; el movimiento del día de la lectura contado una sola vez; el declarado negativo servido negativo; dos lecturas con la vigente mandando; y una cuenta en dos monedas con dos anclas sin convertir.
- **Cita.** La identidad normalizada con el primer nombre; el traspaso que mueve el ancla entre cuentas sin crear dinero; y la diferencia citada a su lectura y no a hoy.
- **Cerca.** La lectura futura que no entra ni es falta; la duplicada del mismo día; la fecha imposible nombrada y la sin forma callada; la lectura sin cuenta y la de monto roto; la cuenta sin lectura cuya suma no es un declarado; la diferencia que no se corrige en silencio; lo futuro fuera del anclado; los movimientos ilegibles que no suman ni se nombran; la ley de signos por dirección; y el tramo entre dos lecturas sin doble cuenta.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/saldos-precision/tipos.ts` | Las formas del libro plano y de la salida del lector según el modelo sellado, y las formas del banco. |
| `grok/saldos-precision/banco.ts` | Las 19 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/saldos-precision/verificar.ts` | La recomputación de la salida desde la especificación, sin leer el código del lector, y la verificación del universo servido. |
| `grok/saldos-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de las cuentas sin lectura y las faltas sin figuras. |
| `grok/saldos-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/saldos-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/saldos-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. Y el cruce en casa contra el lector sellado, con su copia de referencia: **19 de 19 exactas** (posiciones enteras, faltas por dato y línea, conteos). El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el modelo de saldos queda como propuesta verificada y sellada con su banco, pendiente de sus puertas: el censo del paso 2 decide si tiene las 10 filas que su criterio de muerte pide, y la casa lo revisa antes de construir. La zona que sigue en el orden de evidencia del plan es el cambio, cuando su modelo se selle en la silla del juez.
