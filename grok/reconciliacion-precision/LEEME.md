# Banco de precisión de la diferencia sin explicar de la reconciliación · `grok/reconciliacion-precision`

La pieza del territorio que el mapa del universo de consejos guardaba con su hueco nombrado: «una posición cuyo efecto cambiario sale distinto de cero. Hueco: falta la proyección del parque desde la salida de la reconciliación (duet/reconciliacion, cerrada) a la entrada de esta capa; su forma la declara el asiento». La forma aterrizó declarada por el Constructor en la silla de integración (`FORMA-PROYECCION-RECONCILIACION.md`, 2026-12-21): la vista `ReconciliacionVista` viaja como campo opcional de la `EntradaUniverso`, y sobre esa forma este banco fija la precisión de la pieza. El consejo mismo lo construye el Relevo de Duet contra la misma forma.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/` o `duet/`, sin dependencias nuevas. Es un banco: datos puros, su verificación y sus pruebas.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-21. Lo sella el Juez · Círculo ❄️.

## Lo que el banco fija

La entrada de cada fila es la vista tal como la proyección la entrega, y la salida fijada es la de la capa: una **diferencia** por cada posición de la vista, en el orden que el consejo sellado declara (por cuenta y, dentro de la cuenta, por moneda de la posición: la capa declara su orden propio y no hereda el de su entrada, como el Juez · Círculo ❄️ falló al verificar esta v1 sobre las filas RF-03 y RF-13), con su efecto, su saldo nativo y su completitud; y una **falta nombrada** por cada falta de la vista, con su dato (`tasa_cierre` o `tasa_apertura`), su cuenta y su moneda. El universo servido de cada diferencia: su efecto, citado a la posición en su moneda y su periodo; su saldo, citado como saldo en su moneda nativa; y sus tasas aplicadas, cuando la posición las trae.

Las decisiones que el banco declara, todas desde la forma de la proyección:

1. **Cada cifra con su moneda.** El efecto viaja en la moneda de reporte de la vista y el saldo en la nativa de la posición; servir una con la moneda de la otra es otra cifra, y la cita la nombra.
2. **El signo es el de la identidad.** Positivo, la posición ganó valor por el movimiento cambiario; negativo, lo perdió. Servirlo al revés o sin signo es servir otra cosa.
3. **Sin neteo.** La proyección no neta posiciones y esta capa tampoco: dos diferencias que se cancelan en la suma se sirven las dos, y el total de la salida de la reconciliación no entra en ninguna fila.
4. **La posición incompleta sirve su efecto solo con su incompletitud nombrada.** La forma manda que `completa` viaja tal cual y que si el consejo dispara o se abstiene sobre ella es ley del consejo; lo que este banco fija es la precisión de lo servido: la figura del efecto de una posición incompleta lleva su incompletitud en la cita, y servirla como posición entera es una afirmación prohibida en su fila.
5. **La falta se nombra, no se rellena.** La posición de efecto nulo no entra; su falta viaja y se nombra por dato, cuenta y moneda. Ninguna falta trae figuras, y ningún efecto se inventa con la tasa de otra posición.
6. **La ausencia y la vista vacía se leen igual: sin dato.** Ni la vista que no viajó ni la del libro de una sola moneda se leen como efecto cero de una posición que existe.
7. **La diferencia no exige movimientos.** Con cero movimientos en el periodo, el saldo quieto cambia de valor porque la tasa se movió: esa diferencia también se sirve.

## El censo

18 filas con vistas nuevas: **6 de cifra, 3 de cita, 9 de cerca**, en español e inglés.

- **Cifra.** Una posición con su efecto y su saldo en sus dos monedas; el efecto negativo servido con su signo; una cuenta con dos posiciones en dos monedas sin sumar; la posición en la moneda de reporte que nunca entra; el efecto de un centavo, que también es diferencia; y la posición que abrió en cero, sin tasa de apertura que servir.
- **Cita.** Dos cuentas en la misma moneda con los efectos sin cruzar; el saldo citado en su moneda nativa y no en la de reporte; y la falta de cierre nombrada por su cuenta y su moneda en vez de un efecto.
- **Cerca.** La vista ausente y la vista vacía, silencio y no cero; la posición incompleta con su incompletitud en la cita; el neto entre posiciones que no existe; la falta de apertura conviviendo con una diferencia buena; la pérdida servida como pérdida; la diferencia sin un solo movimiento; dos faltas de dos clases viajando con la diferencia que sí entró; y el efecto citado al periodo de su vista, no al del día en que se lee.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/reconciliacion-precision/tipos.ts` | Las formas de la vista según la forma de la proyección, la salida de la capa y las formas del banco. |
| `grok/reconciliacion-precision/banco.ts` | Las 18 filas con su esperado fijado a mano, su universo servido y sus prohibidas. |
| `grok/reconciliacion-precision/verificar.ts` | La recomputación de la salida desde la vista, con la auditoría de la ley del filtro, y la verificación del universo servido. |
| `grok/reconciliacion-precision/banco.test.ts` | La suite de integridad: censo, recomputación, cierre del universo y la cerca de los ceros y las faltas sin figuras. |
| `grok/reconciliacion-precision/index.ts` | Reexporta el banco, la verificación y los tipos. |
| `grok/reconciliacion-precision/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/reconciliacion-precision/*.test.ts"
```

Resultado de la corrida en casa al entregar: **4 pruebas, 4 en verde, 0 fallos**. Tipos en estricto sobre las fuentes: sin errores. El sello corre en la silla del Juez · Círculo ❄️.

## El trabajo que sigue

Con este banco sellado, el territorio de la diferencia sin explicar queda cumplido en mi línea: el consejo de Duet contra la misma forma y este banco son las dos mitades, y su asiento llega cuando el frente de integración lo declare, detrás de la puerta por clase de FAMILIA y de la meta sin movimiento, como la forma asentó.
