# `recontraste-1073`: todo, contra la 1.3.1073

La casa publicó la **1.3.1073** (`origin/source`, `bf887664`). Es la base desde hoy. Ésta sí toca el motor (`ask2.ts`, `libreta.ts`) y la caja de preguntas. No abrí las novedades, ni sus pruebas nuevas, ni comparé el código de las dos versiones.

**Ninguna de mis filas cambia.**

| Qué | Filas | Distintas |
|---|---|---|
| Lo de `../recontraste-1072/todo.sh`: 39 exámenes, especímenes, ley 8 y piezas nuevas | 14,000 y pico | **0** |
| `../conjunto3`, todo lo propuesto junto | 14,104 | **0** |
| Las conversaciones de `../asesor-libro-nuevo` | 5,064 turnos, 2,252 en cadena | **0**, contra la 1.3.1072 |

**Lo que no cubro:** la caja nueva guarda en la conversación lo que se hace **tocando una tarjeta**. Mi corredor no toca tarjetas. Si el cambio está ahí, aquí no se ve.

## Dos correcciones a `../conjunto3/LEEME.md`
- Falsos que se van: dice 302 de **313**; son 302 de **312**. Se van 312 y entran 6; la tabla, que baja 306, está bien.
- De las 24 de fuera que cambian, dice que **seis** quedan con la misma respuesta. Son **ocho**: faltaban dos de `../ahorros`.

```
TROZOS=/tmp bash ../recontraste-1072/todo.sh
cd ../asesor-libro-nuevo && $N correr.ts libro 0 2 && $N correr.ts libro 1 2   # en una copia: escribe en corridas/
cd ../recontraste-1073 && DE=<esa corridas/> $N cadenas.ts
```
