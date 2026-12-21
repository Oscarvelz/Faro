# El mapa del universo restante de consejos · duet/consejos-universo

El parque de consejos sube con cinco consejos nombrados y validados. Este mapa declara el resto del universo que la casa puede dar desde lo que sus piezas cerradas ya calculan, y separa lo que esta entrega construye de lo que queda mapeado con su hueco nombrado. Ningún consejo entra al mapa por ocurrencia: cada uno nace de una salida que una pieza cerrada ya produce, y su cerca se escribe antes que su frase.

## Construidos en esta entrega (banco, módulo y voz)

- **Categoría cerca del tope** (`categoria_cerca_del_tope`), del presupuesto: el aviso que los cinco excluyeron por nombre. Dispara en los estados `cerca_del_tope` y `en_el_tope`, con lo que queda.
- **Gasto sin presupuesto** (`gasto_sin_presupuesto`), del presupuesto: la categoría que gasta sin tope declarado, que el módulo reporta aparte.
- **Programa vencido** (`programa_vencido`), de la liquidez: el pago programado cuya fecha ya pasó y sigue comprometiendo el saldo.
- **Entrada programada** (`entrada_programada`), de la liquidez: el dinero programado para entrar, dicho como lo que es, sin subir ningún libre.
- **Integridad del libro** (`integridad_del_libro`), del auditor que ya vive en la app: las seis clases de hallazgo que los cinco no usan (fecha inválida, fecha futura, monto roto, remesa sin dirección, cuenta en dos monedas, préstamo sin nombre), cada una con la certeza del auditor.
- **Meta cumplida** (`meta_cumplida`), del lector de metas: el espejo de la meta atrasada, con las mismas cifras.
- **Tarjeta con saldo a favor** (`tarjeta_con_saldo_a_favor`), del lector de corte: el abono que pasó a la deuda, dicho como saldo a favor.

## Mapeados, con su hueco nombrado (no construidos)

- **El ritmo de gasto de una categoría**: aplicar el ritmo recto de las metas al gasto contra su tope, según el día del periodo. Hueco: falta la ley del umbral (a qué distancia del ritmo dispara) firmada por el comandante; sin esa firma, cualquier umbral es inventado, y esta capa no inventa leyes.
- **La meta sin movimiento**: una meta abierta sin apartados en un tramo largo. Hueco: la salida del lector de metas no trae la fecha del último apartado; cuando la traiga, la cerca se escribe contra ese dato.
- **La diferencia sin explicar de la reconciliación**: una posición cuyo efecto cambiario sale distinto de cero. Hueco: falta la proyección del parque desde la salida de la reconciliación (`duet/reconciliacion`, cerrada) a la entrada de esta capa; su forma la declara el asiento, no esta entrega.
- **El programa que viene sin saldo que lo cubra**: un compromiso futuro mayor que el libre de hoy. Hueco: es una proyección, y esta capa no proyecta; el día que una pieza cerrada la calcule, el consejo se escribe contra su salida.

## Fuera del universo, declarado

- **Las sumas entre familias** (la deuda total, el gasto total del mes): ninguna pieza cerrada las suma, y esta capa no suma lo que otra pieza no sumó. Si la casa las quiere, nacen como cálculo de una pieza, no como frase de esta.
- **Lo que no nace del libro** (recordatorios de fechas fuera del libro, consejos de conducta): no son consejos de este parque, que solo dice lo que el libro da.
