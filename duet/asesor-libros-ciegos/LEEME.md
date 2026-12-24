# Libros ciegos 3 y 4 para el Asesor de Faro (2026-12-24)

Material de tester. Escrito sin abrir los libros 1 y 2 ni las curas del Asesor. Datos sintéticos.

- `lib/hechos.ts`: un libro como lista de hechos llanos. El estado se arma con las recetas de la casa (settleRelatoDrafts, addLoan, payLoan, addLent, payLent, payCard).
- `lib/oraculo.ts`: las claves, calculadas sobre los hechos (nunca sobre el motor), con las ocho leyes y los huecos nombrados.
- `lib/juez.ts`: las clases (FALSO, OTRA, MARCA, ACIERTO, CONSULTA, SILENCIO, HUECO, DUDOSA, NO_PUNTUADA) y cómo se cuentan.
- `correr.ts`: el corredor. Llama al Asesor desde el código por el orden de puertas de la caja.
- `libroN/libro.ts`: los hechos del libro. `libroN/perfiles/`: los 10 perfiles con sus 100 turnos.
- `PRONOSTICO-libroN.md`: registrado con su hora antes de medir.
- `REPORTE-libroN.md`: el reporte. `resultados/`: el CSV de cada corrida y sus tablas.

Correr (desde la raíz del árbol `source`):

    node --import ./tools/ts-hook.mjs --experimental-strip-types duet/asesor-libros-ciegos/correr.ts libro3
    python3 duet/asesor-libros-ciegos/reporte.py libro3   # desde duet/asesor-libros-ciegos
