# Pronóstico de la reconciliación bimoneda (duet/reconciliacion-v1)

Registrado el 2026-12-20 a las 13:54 UTC (la hora del commit que lo registra), con el código y las pruebas escritos y **antes de correr nada** (ni pruebas, ni ensayos, ni el verificador de tipos). Rama duet/reconciliacion-v1 sobre main en **4a76082** («RELEASES 1.3.961», 20 dic): main ya no está en b7cd262, la base de los módulos anteriores. El conteo de pruebas sale de leer los archivos de prueba, no de correrlos.

Orden de las corridas que siguen a este registro:
1. `node --test duet/reconciliacion/*.test.ts` en la rama (Node 22.24, que quita los tipos de TypeScript por sí solo: sin tsx, sin dependencias).
2. `tsc --noEmit --strict --module esnext --moduleResolution bundler --target es2022 --allowImportingTsExtensions --types node` sobre las fuentes y pruebas del módulo (tsc 6.0.2 global de la máquina, no del repositorio).

## Conteos

| Archivo | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `reconciliacion.test.ts` (el caso a mano y el redondeo) | 12 | 12 | 0 | 0 |
| `cercas.test.ts` (una moneda, ninguna tasa de afuera, sin estado, validación, autocontenido) | 18 | 18 | 0 | 0 |
| `faltas.test.ts` (falta de tasa por movimiento, apertura y cierre, signo, cuenta, ilegibles) | 13 | 13 | 0 | 0 |
| `traspaso.test.ts` (el traspaso entre monedas cuenta una vez) | 8 | 8 | 0 | 0 |
| **Total** | **51** | **51** | **0** | **0** |

- `tsc --strict`: 0 errores.

## Cifras pronosticadas (las del cálculo a mano escrito en las pruebas)

- Caso a mano, reporte NIO, noviembre 2026, apertura 36,50 y cierre 36,80: Cuenta Garza neto real **5.552,34 NIO**, efecto **275,02 NIO**, saldo 1.000,00 → 1.150,20 USD (valor 36.500,00 → 42.327,36 NIO); Billetera Lirio neto **1.609,50 NIO**, efecto **0**; total neto **7.161,84 NIO**, efecto **275,02 NIO**, traspasos **0**, valor **41.500,00 → 48.936,86 NIO**.
- Redondeo: 0,15 USD a 36,70 = **5,51 NIO**, efecto **0,01**; 1.234,56 USD a 36,6243 = **45.214,90 NIO**.
- Una moneda: neto **8.659,25 NIO** (1.859,25 y 6.800,00), efecto **0**, sin faltas.
- Faltas: dos gastos sin tasa → **2 faltas** (líneas 8 y 9, par USD→NIO), el resto da las cifras del caso a mano.
- Traspaso solo: efecto **−20,00 NIO**; en USD, efecto de la billetera **−0,45 USD**; en EUR, neto de la billetera **92,00 EUR**; anterior al período, efecto **−30,00 NIO**.

## Dónde puedo fallar

El texto exacto de los detalles y declaraciones que las pruebas comparan; el redondeo de la conversión en enteros grandes con signo; el orden de las cuentas y de las faltas; la lectura de la dirección de la remesa (copiada de horizonte); y el verificador de tipos estricto, que nunca corrí sobre este código (en especial las aserciones `!` y los `as unknown as`).
