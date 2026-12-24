# Dos libros plantados para medir al Asesor de Faro

Escrito por Claude el 2026-12-24 a pedido de Oscar («Para faro quiero que crees dos libros…»). Todo sintético: ninguna persona ni caso real.
Viven en esta rama para pruebas futuras: cualquier versión del motor se mide igual y se compara contra la misma verdad.

## Qué hay
- `libro-1.json` (hogar en córdobas, vista C$, hoy 2026-11-20) y `libro-2.json` (independiente en dólares, app en inglés, hoy 2026-12-09, diciembre a medias): **solo datos**.
- `libro.mjs`: carga un JSON en un LedgerState de Faro. `verdad.py`: calcula la verdad del MISMO JSON, sin el motor.
- `vocab.py`, `perfiles.py`, `generar.py`: los 10 perfiles por libro y sus 100 turnos juzgados cada uno, con la verdad de cada turno.
- `preguntas-libro-N.json`: las preguntas ya generadas (deterministas). `motor.mjs`: el arnés que repite el orden de `ask()` de `ask-box.tsx`.
- `juez.py`: una clase por turno, definiciones en su cabecera; grupos bien / consulta / mal, y los falsos aparte. `banda.py`: contra el pronóstico.
- `pronosticos/`: cada pronóstico con su hora y sha256, registrado antes de correr. `resultados/`: salida cruda, juicio, tablas, bandas.
- `INFORME-libro-N.md`: el informe de cada libro.

## Correr (desde la raíz del repo; Node 22, sin node_modules)
    sh duet/asesor-libros/correr.sh 1     # o 2
Regenerar las preguntas: `cd duet/asesor-libros && python3 generar.py 1 preguntas-libro-1.json` (da el mismo archivo).

## Límites
El oído descargable no corre; la libreta avanza 20 s por turno; la lengua del app es la del perfil. Si el motor cambia la forma de
`ask()` en la caja, el arnés debe seguirla (`motor.mjs` declara la versión que repite).
