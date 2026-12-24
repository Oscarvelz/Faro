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

Notas (2026-12-24, libro 4):

- Las claves llevan nueve leyes: las ocho de la casa de las 15:57 (L8 con las precisiones de las 16:16) y el fallo 9 de las 16:49 («gasté» no cuenta las cuotas; si hay cuotas en el periodo, se nombran aparte). En la clave, `falsos` guarda la cifra con cuotas: el juez la cuenta FALSO.
- `SIN_CUOTAS=1` antes del corredor saca del catálogo de cifras verdaderas el total con cuotas. Sirve solo para medir la sensibilidad que declaran los reportes; las cuentas oficiales corren sin esa variable.
- `resultados/libro4-corrida1-…` y `libro4-corrida2-…` guardan las corridas anteriores a las correcciones que declara `REPORTE-libro4.md`.
- Fallos 10 a 12 y convenciones 1 y 2 de la casa (17:20) dentro de las claves y del juez; ver la última sección de cada reporte.
- Fallos 13 a 16 y la convención 1 ampliada (17:35) dentro de las claves donde tocan; ver la última sección de cada reporte.
- Fallos 17 a 19 (17:41): el 18 cierra H23 en `resta`; el 19 trae `promedioSemanal` (domingo a sábado, semanas a medias nombradas).
- Fallos 21 a 33 (18:40): claves `fuera` (antes del inicio), `todos` (dos órdenes) y `primera` (cifra de cabeza, ley 2 con el fallo 32). No queda hueco de ley abierto de los míos.
