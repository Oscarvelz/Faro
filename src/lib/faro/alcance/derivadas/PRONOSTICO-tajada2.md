# Pronóstico de la tajada 2 (D4 proyección, D5 meta)

Registrado el 2026-12-19 a las 19:09 UTC, con el código y las pruebas escritos y **antes de correr nada** (ni pruebas ni ensayos). Rama duet/derivadas-v2 sobre 6742472. Libro: `libro-proyeccion.ts` (el de la tajada 1 más transporte), hoy = 2026-12-19, ventana por omisión 2026-09-01 … 2026-11-30 (91 días, 3 meses completos).

## Conteos

| | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| Tajada 1 con sus dos toques (sin cambios) | 185 | 163 | 22 | 0 |
| `tajada2.test.ts` (nuevo) | 58 | 58 | 0 | 0 |
| `frontera2.test.ts` (nuevo), en la rama | 26 | 14 | 12 | 0 |
| **Total en la rama** | **269** | **235** | **34** | **0** |
| Total con `duet/contrafactual/` presente | 269 | 269 | 0 | 0 |

- Expectativas de la tajada 1 movidas: **0**. Las 163 verdes siguen verdes con lo mismo que esperaban.
- Las 133 pruebas de los contrafactuales siguen 133 de 133 (esa carpeta no se toca).

## Cifras pronosticadas

D4 (ritmo de la ley de la D1, ventana de meses completos → ÷ 3):
- Comida en un año: 300 ÷ 3 = 100 por mes × 12 = **1,200.00 USD** (es y en).
- Transporte al mes: 180 ÷ 3 = **60.00 USD** (es y en).
- Café en 6 meses: 40 × 6 = **240.00**. Hasta marzo: 102 días × 120/91 = **134.51**. En 4 semanas: 28 × 120/91 = **36.92**. Para fin de año: 12 × 120/91 = **15.82**.
- Café en un año medido en noviembre: 45 ÷ 1 × 12 = **540.00**. Gasolina al mes medido este mes: 100 ÷ 19 × 365/12 = **160.09** (división por días).
- Ahorro en un año: **1,200.00**. Café en un año con 370 NIO y tasa NIO→USD 0.027: 129.99 ÷ 3 × 12 = **519.96**.
- Faltas: sushi → `gasto`; libro corto → `historial`; «en las vacaciones» / «over the holidays» / sin horizonte / «hasta noviembre de 2026» → `horizonte`; sushi + libro corto + sin horizonte → `gasto, historial, horizonte`; NIO sin tasa o con la tasa invertida → `tasa`.

D5 (acumulado 300; ritmo diario 300/91):
- Mil dólares para marzo (2027-03-31, 102 días): 300 + 336.26 = **636.26**, no llega, faltan **363.74** (es y en).
- Los 2.000 para diciembre (2026-12-31, 12 días): **339.56**, no llega, faltan **1,660.44**.
- $600 para marzo: llega, margen **36.26**. 500 para marzo: llega, margen **136.26**. 200 para marzo: llega, margen **436.26**, ya alcanzada hoy.
- Mil para el 10 de diciembre (2027-12-10, 356 días): **1,473.63**, llega.
- Faltas: marzo de 2026 → `fecha` (pasada); sin fecha → `fecha`; «para navidad» → `fecha`; sin cifra → `meta`; sin cifra ni fecha → `meta, fecha`; libro corto → `historial`; «fondo de viaje» → `ahorro`; mil córdobas con solo la tasa NIO→USD → `tasa` (USD→NIO).

## Dónde puedo fallar

Las lecturas de fechas en inglés con día y año («by March 15, 2027»), la cifra «mil» suelta, y la detección del idioma en las frases dictadas cortas.
