# Pronóstico del toque de signos (ley de la casa del 19 dic)

Registrado el 2026-12-19 a las 20:09 UTC, con el código y las pruebas del toque escritos y **antes de correr nada**. Misma rama duet/horizonte-v1, sobre 65f3a99. Libro del toque: `libro-toque.ts` (aparte, para no mover las cuentas del libro principal); hoy = 2026-12-19, ventana 2026-11-20 al 2026-12-19.

## Conteos

| | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `horizonte.test.ts` | 28 | 28 | 0 | 0 |
| `formas.test.ts` | 20 | 20 | 0 | 0 |
| `frontera.test.ts`, en la rama | 24 | 16 | 8 | 0 |
| `toque.test.ts` (nuevo) | 13 | 13 | 0 | 0 |
| **Total en la rama** | **85** | **77** | **8** | **0** |
| Total con `duet/derivadas/` (v2) presente | 85 | 85 | 0 | 0 |

- **Expectativas movidas: 1**, marcada en la prueba y en el LEEME: Tienda. Antes falta `signo` (la venta no tenía signo dicho); con la ley 1 la venta suma: saldo 200 + 300 = **500.00**, en la ventana solo entra la venta (neto **−300.00**) → **no se acaba**.
- Las otras 71 pruebas de la entrega siguen con lo mismo que esperaban. La remesa de Chase lleva la nota «remesa enviada», así que con la ley 2 sigue restando y Chase sigue en 1,450.00 y 2027-02-05.

## Cifras pronosticadas del toque (hechas a mano)

| Cuenta | Caso | Saldo | Neto | Al día | Días | Fecha |
|---|---|---|---|---|---|---|
| Puesto | venta suma (entradas 150, salidas 600) | 550.00 | 450.00 | 15.00 | 36.67 → 36 | 2027-01-24 |
| Kora | préstamo recibido «me prestaron» | 600.00 | 300.00 | 10.00 | 60 | 2027-02-17 |
| Lumo | préstamo recibido «a loan I took» | 500.00 | 250.00 | 8.33 | 60 | 2027-02-17 |
| Nexa | préstamo dado «le presté a» | 700.00 | 300.00 | 10.00 | 70 | 2027-02-27 |
| Orba | préstamo dado «I lent» | 400.00 | 100.00 | 3.33 | 120 | 2027-04-18 |
| Quen | remesa enviada «mandé» (nota) | 600.00 | 300.00 | 10.00 | 60 | 2027-02-17 |
| Wira | remesa enviada (tipo) | 300.00 | 100.00 | 3.33 | 90 | 2027-03-19 |
| Rilo | remesa recibida «received» (nota) | 600.00 | 200.00 | 6.67 | 90 | 2027-03-19 |
| Vela | mover sin «hacia», marca «salida» | 300.00 | 200.00 | 6.67 | 45 | 2027-02-02 |

Pira (préstamo sin dirección), Sumo (remesa sin dirección) y Tavo (mover sin «hacia» ni marca) → falta `signo`, con la ley citada.

## Dónde puedo fallar

Las palabras de dirección sobre el texto normalizado (sin tildes): «presté» queda «preste» y «me prestó» queda «me presto»; si una lista choca con la otra, la línea sale sin dirección.
