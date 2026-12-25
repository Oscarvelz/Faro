# Inventario de los libros

Cifras leídas de `libros/` hoy, de los seis mundos.

## Mundos

| Mundo | Hoy | Vista | Movimientos | Meses | Tarjetas | Turnos | Inglés | Preguntas | Órdenes |
|---|---|---|---:|---|---:|---:|---:|---:|---:|
| M1 | 2026-11-18 | NIO | 250 | jul–nov | 3 | 200 | 31 | 133 | 67 |
| M2 | 2026-11-21 | USD | 460 | jul–nov | 3 | 200 | 34 | 132 | 68 |
| M3 | 2026-11-19 | USD | 263 | jul–nov | 1 | 200 | 61 | 141 | 59 |
| M4 | 2026-11-24 | NIO | 331 | jul–nov | 3 | 200 | 20 | 136 | 64 |
| M5 | 2026-11-20 | USD | 393 | jul–nov | 3 | 200 | 109 | 133 | 67 |
| M6 | 2026-11-22 | NIO | 289 | jul–nov | 0 | 200 | 25 | 140 | 60 |

## Turnos por sección

| Mundo | A | B | C | D | E | F | G | H | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| M1 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |
| M2 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |
| M3 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |
| M4 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |
| M5 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |
| M6 | 45 | 45 | 25 | 25 | 30 | 12 | 13 | 5 | 200 |

## Hilos y toques

| Mundo | Hilos | Turnos en hilo | Toques de confirmar | tocaCrear | Claves con si_fallo |
|---|---:|---:|---:|---:|---:|
| M1 | 30 | 109 | 37 | 0 | 20 |
| M2 | 35 | 110 | 38 | 0 | 19 |
| M3 | 31 | 112 | 37 | 1 | 37 |
| M4 | 25 | 108 | 36 | 20 | 36 |
| M5 | 31 | 109 | 38 | 0 | 20 |
| M6 | 18 | 102 | 30 | 15 | 36 |

Turnos en hilo, por sección: B tiene los 45 en todos. A no tiene hilo. H no tiene hilo.

| Mundo | B | C | D | E | F | G |
|---|---:|---:|---:|---:|---:|---:|
| M1 | 45 | 20 | 16 | 20 | 6 | 2 |
| M2 | 45 | 20 | 16 | 21 | 6 | 2 |
| M3 | 45 | 19 | 19 | 21 | 8 | 0 |
| M4 | 45 | 17 | 16 | 22 | 8 | 0 |
| M5 | 45 | 19 | 16 | 21 | 6 | 2 |
| M6 | 45 | 16 | 16 | 17 | 8 | 0 |

## Archivos de cada mundo

Los seis mundos tienen `construir.py`, `libro.json`, `mundo.json`, `turnos.fuente.json`, `claves.json`, `recuento.py`, `REVISION.md` y `PRONOSTICO.md`. M1 tiene además `claves_m1.py` y `revision_m1.py`. M2 tiene además `claves_base.py`, `claves_ordenes.py`, `claves_tarjetas.py` y `revision_m2.py`. M5 tiene además `claves_m5.py` y `revision_m5.py`.

## Versión

Faro 1.3.1059. Fuente `c2dac758e6f452373afb351daded2cc270150c5a`. `main` `1356e74830209b2fd178f6cc1c9c2e1cb7faf250`. Tasa del libro: 36.6243 córdobas por dólar. Las tarjetas de fábrica están apagadas en los seis mundos.

El sello se escribe antes de correr. No hay respuestas contadas.
