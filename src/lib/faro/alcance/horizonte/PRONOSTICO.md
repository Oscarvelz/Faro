# Pronóstico del módulo de horizonte (forma H1)

Registrado el 2026-12-19 a las 20:00 UTC, con el código y las pruebas escritos y **antes de correr nada** (ni pruebas, ni ensayos, ni compilación). Rama duet/horizonte-v1 sobre main (c9f830e). Libro: `libro-prueba.ts`, hoy = 2026-12-19, ventana del ritmo 2026-11-20 al 2026-12-19 (30 días, hoy dentro).

## Conteos

| | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `horizonte.test.ts` | 28 | 28 | 0 | 0 |
| `formas.test.ts` | 20 | 20 | 0 | 0 |
| `frontera.test.ts`, en la rama | 24 | 16 | 8 | 0 |
| **Total en la rama** | **72** | **64** | **8** | **0** |
| Total con `duet/derivadas/` (v2) presente | 72 | 72 | 0 | 0 |

Las 8 que saltan en la rama son la mitad de la frontera que corre dentro de las derivadas (no están en main).

## Cifras pronosticadas (hechas a mano)

- **Chase** (USD): saldo 3,000 − 400 − 200 − 50 − 1,400 + 500 = **1,450.00**, 12 líneas. Ventana: 8 líneas; salidas 300 + 150 + 250 + 200 (remesa) + 100 (abono) + 300 (mover de salida) + 100 = **1,400.00**; entradas **500.00**; neto **900.00**; **30.00** al día; 1,450 ÷ 30 = **48.33** → **48** días; 2026-12-19 + 48 = **2027-02-05**. La línea del 2026-11-19 queda fuera de la ventana; la del 2026-12-25 fuera de todo (1 línea futura declarada).
- **Banpro** (NIO): saldo 20,350 − 4,000 − 3,000 − 2,500 + 1,000 − 1,500 = **10,350.00**, 6 líneas (la deuda de 800 no entra, declarada). Ventana: 4 líneas, neto 7,000 − 1,000 = **6,000.00**, **200.00** al día, **51.75** → **51** días, **2027-02-08**.
- **BDF**: remesa recibida 600 − gasto 60 = **540.00**; **2.00** al día; **270** días; **2027-09-15**.
- **Avanz** con NIO→USD 0.027: 1,850 NIO = 49.95 USD; saldo 1,000 − 100 − 49.95 = **850.05**; salidas **149.95**; **5.00** al día (4.998); 850.05 × 30 ÷ 149.95 = **170.07** → **170** días; **2027-06-07**.
- **Chase con hoy = 2026-11-30** (ventana 2026-11-01 al 2026-11-30, mes completo): saldo **1,900.00**; neto **700.00**; **23.33** al día; **81.43** → **81** días; **2027-02-19**; se declara que la ventana coincide con un mes y el ritmo va igual por días.
- **Mini**: saldo **5.00**; **10.00** al día; **0.50** → **0** días; la fecha es hoy, **2026-12-19**.
- **Ahorro BAC**: saldo **1,300.00**; entradas 300 (mover de entrada), salidas 0, neto **−300.00**, **−10.00** al día → **no se acaba**, «gana 10.00 USD al día», sin fecha.
- **Neutra**: neto **0.00** → no se acaba, sin fecha.
- **Lafise**: saldo **0.00** → ya en cero. **Efectivo**: saldo **−30.00** → ya bajo cero, sin ritmo.
- Faltas: Citi → `cuenta`; Ficohsa → `ritmo`; Avanz sin tasa o con la tasa USD→NIO sola → `tasa` (NIO→USD); Chase en córdobas → `tasa` (USD→NIO); «BAC» → `cuenta` (Ahorro BAC y BAC Credomatic); Tienda → `signo` (venta); «el sueldo» → `cuenta` (12 cuentas de dinero); en un libro de una sola cuenta → Banpro, declarado, 2027-02-08.
- Visa, «credit card» y Siman → fuera por tarjeta. Los tres supuestos → fuera por supuesto.

## La otra mitad de la frontera (con `duet/derivadas/` presente)

- Las cinco frases dictadas de la nota → las derivadas las devuelven **no reconocidas (sin forma)**.
- «A este ritmo, ¿cuándo se me acaba lo de la Chase?» → las derivadas **sí la toman** por su marca «a este ritmo»: pronostico **falta_dato en la forma proyección, con `horizonte` entre los faltantes**. No sale calculada, así que la prueba pasa; el solape queda reportado en el LEEME para el asiento.
- Las dos frases de la D4 → forma proyección (falta_dato `gasto`: el libro de prueba no trae comida).

## Dónde puedo fallar

La detección del idioma en las frases cortas, la marca inglesa «how long will … last» cuando la cuenta va en medio, y la cuenta de «BAC» contra «Ahorro BAC».
