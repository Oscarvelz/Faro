# Pronóstico del módulo de liquidación (forma P1)

Registrado el 2026-12-19, con el código y las pruebas escritos y **antes de correr nada** (ni pruebas, ni ensayos, ni compilación). Rama duet/liquidacion-v1 sobre main (b7cd262). Libro: `libro-prueba.ts`, hoy = 2026-12-19, ventana del ritmo de abonos 2026-09-01 al 2026-11-30 (los tres meses completos antes del mes de hoy, la ventana por omisión de la D1).

## Conteos

| | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `liquidacion.test.ts` | 32 | 32 | 0 | 0 |
| `formas.test.ts` | 20 | 20 | 0 | 0 |
| `cercas.test.ts` | 12 | 12 | 0 | 0 |
| `frontera.test.ts`, en la rama | 36 | 20 | 16 | 0 |
| `cifras.test.ts` (copia del reparto) | 13 | 13 | 0 | 0 |
| **Total en la rama** | **113** | **97** | **16** | **0** |
| Total con `duet/horizonte/` (v1) y `duet/derivadas/` (v2) presentes | 113 | 113 | 0 | 0 |

Las 16 que saltan en la rama son la mitad de la frontera que corre dentro del horizonte (6) y de las derivadas (10); no están en main.

## Cifras pronosticadas (hechas a mano)

- **Visa** (USD): registrado 5,337 − abonado 150 × 4 = **4,737.00**, 5 líneas (la del 2027-03-01 queda fuera, 1 línea futura declarada).
  - Con **200 al mes** (frase): 4,737 ÷ 200 = 23.685 → **24 pagos: 23 de 200.00 y un último de 137.00**; primer pago **2027-01-19**; último **2028-12-19**.
  - **Sin abono** (ritmo del libro): ventana 2026-09-01…2026-11-30, 3 abonos = 450.00 ÷ 3 = **150.00 al mes**; 4,737 ÷ 150 = 31.58 → **32 pagos: 31 de 150.00 y un último de 87.00**; último **2029-08-19**. Igual con «a este ritmo» / «at this rate».
  - En córdobas → falta `tasa` USD→NIO.
- **Carlos** (USD): registrado 1,800 − abonado 150 (su cuenta) − 150 (Efectivo, nota «abono a Carlos») = **1,500.00**, 3 líneas.
  - Con **150 al mes**: **10 pagos exactos de 150.00**; último **2027-10-19**.
  - **Sin abono**: 2 abonos en la ventana = 300.00 ÷ 3 = **100.00 al mes**; **15 pagos exactos**; último **2028-03-19**.
  - Con hoy = **2027-01-31** y 150 al mes: 10 pagos; primer pago **2027-02-28**; último **2027-11-30** (el mes sin día 31 toma su último día, declarado).
- **Mastercard Black**: 500.00 a 200 → **3 pagos: 2 de 200.00 y un último de 100.00**, **2027-03-19**. «Mastercard» sola → falta `entidad` con Mastercard Clásica y Mastercard Black.
- **Claro**: 120.00 a 200 → **1 pago de 120.00**, **2027-01-19**, declarado «basta un solo pago».
- **Marta**: 600 − 100 = **500.00**. A 100 → **5 pagos exactos**, **2027-05-19**. Sin abono → falta `abono` (ningún abono en la ventana).
- **Banpro** (NIO, con un abono en USD): sin tasa, o con NIO→USD sola → falta `tasa` **USD→NIO**. Con USD→NIO 36.6: 20,000 − 2,000 − 3,660 = **14,340.00 NIO**; a 3,000 córdobas → **5 pagos: 4 de 3,000.00 y un último de 2,340.00**, **2027-05-19**; a 100 dólares → abono **3,660.00 NIO**, **4 pagos: 3 de 3,660.00 y un último de 3,360.00**, **2027-04-19**.
- **Luis**: 400 − 400 = **0.00** → `ya_en_cero`, sin pagos (también con un abono en la frase).
- **Ana**: 300 − 350 = **−50.00** → `a_favor`, exceso **50.00**, sin pagos.
- **Pedro** (solo un préstamo dado) → falta `deuda`. **Roberto** (no está) → falta `entidad`. **Sofía** (un gasto en su cuenta) → falta `deuda`.
- «mi deuda» en el libro de prueba → falta `entidad`, **10 deudas**. En `LIBRO_UNA` → **Lafise**, declarada, 750.00 a 100 → **8 pagos: 7 de 100.00 y un último de 50.00**, **2027-08-19**; sin abono → falta `abono` (el libro empieza el 2026-11-01, no cubre la ventana).
- Abono «1,500» en español → falta `abono` (ambigua); «50 a la semana» → falta `abono` (no es al mes); «200» sin frecuencia → falta `abono`.
- «two hundred a month» se lee 200 (la lectura de palabras del reparto).

## Las cercas y las fronteras en este módulo

- Interés (las 4 frases, con y sin signos) → `no_reconocida`, razón `interes`.
- Los 2 contrafactuales → `supuesto`. «¿Cuánto le debo a Carlos?», «How much do I owe on the Visa?» → `sin_marca`.
- Las 4 frases del horizonte → `horizonte`. Las 4 de la D4 → `proyeccion_d4`.

## La otra mitad (con `duet/horizonte/` y `duet/derivadas/` presentes)

| Frase | Horizonte | Derivadas |
|---|---|---|
| Si abono 200 al mes a la Visa, ¿cuándo termino de pagarla? | no reconocida, `supuesto` | no reconocida, `supuesto` |
| Abonándole 150 mensuales a lo de Carlos, ¿en cuántos meses salgo? | no reconocida, `sin_marca` | **falta_dato, forma `ritmo`** (la D1 la toma por «mensuales») |
| If I pay 200 a month on the Visa, when will it be paid off? | no reconocida, `supuesto` | no reconocida, `supuesto` |
| Paying 150 a month, how long until I clear what I owe Carlos? | no reconocida, `sin_marca` | **falta_dato, forma `ritmo`** (la D1 la toma por «a month») |
| ¿Cuándo termino de pagar la Visa? | no reconocida, `sin_marca` | no reconocida, `sin_forma` |
| When will the Visa be paid off? | no reconocida, `sin_marca` | no reconocida, `sin_forma` |

La deuda a una fecha en las derivadas: «¿Cuánto deberé en la Visa en marzo?» y «How much will I owe on the Visa in March?» → **no reconocida, `sin_forma`** (la D4 no las toma: hueco que reportaré); «A este ritmo, ¿cuánto le deberé a Carlos en marzo?» y «At this rate, how much will I still owe Carlos by March?» → **falta_dato, forma `proyeccion`**.

## Dónde puedo fallar

Las marcas inglesas de la liquidación («pay … off», «clear what I owe») contra frases con la cuenta en medio; la lectura de «two hundred a month»; el idioma en las frases cortas; la resolución de la entidad por palabras contra nombres cortos («Ana», «Luis»); y la mitad de la frontera en las derivadas, que pronostico leyendo su código sin correrlo.
