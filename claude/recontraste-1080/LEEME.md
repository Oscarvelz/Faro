# `recontraste-1080`: todo, contra la 1.3.1080

La casa publicó la **1.3.1080** (`origin/source`, `730ba41e`) y **es la base desde hoy**. Cambian `ask.ts` (51 líneas) y `lexicon.ts` (25). No leí las novedades, los cambios ni las pruebas nuevas: mido a ciegas.

## Veredicto
**El motor cura el defecto de `../fallo-programado`: a «¿puedo gastar X?» ya le resta lo programado.** De las 91 filas de territorio que cambian, 90 se pueden comparar con la cuenta de mis piezas: **antes no cuadraba ninguna y ahora cuadran las 90** (`cuadra.ts`: la cifra y el sí o el no).

**Falta la otra mitad de la ley 22: no lo nombra.** «Sí. Después de ese gasto te quedan C$1,183 del mes», sin decir que ya van fuera C$5,840 por salir. Por eso mis jueces siguen sin darlas por buenas, y por eso las piezas de factibilidad siguen aportando: dicen las dos cifras.

| Qué | Filas o turnos | Distintas de la 1.3.1079 |
|---|---|---|
| `../conjunto3`, el motor solo | 14,104 | **129**, todas «¿puedo gastar X?»: 91 de territorio y 38 de fuera |
| Las vetas nacidas de la 1.3.1074 a la 1.3.1079 | 8,736 | **93**: la misma respuesta, menos las 2 de «se reparten», que se comparan con la 1.3.1078 |
| Conversaciones, el motor solo | 3,412 | 54 |
| **Conversaciones, con todo lo mío (`Charla38`)** | 3,412 | **0** |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | cambian las 38, en turnos con esa pregunta |
| `../dictado` | 224 | 0 |
| Los especímenes, de la 3.ª a la 7.ª tanda | 82 | **1 curado**: «can I afford 60 a month?», en inglés (4 fallos → 0). «¿Cómo se reparten…?» sigue igual |

Ninguna fila de territorio pasa a peor en `../conjunto3`: 17 dejan de ser falsas (9 y 8). En las otras vetas, una callada pasa a falsa: «¿puedo gastar 900 el 22?» dice «te quedan C$11,670 del mes», y son C$6,870. Está medido en `../especimenes-8`.

## Lo que enseña
- **Donde callo, manda el motor, y el motor ha mejorado:** mis cuentas viejas de «¿puedo gastar X?» medían contra uno que restaba de menos. La ventaja de `factibilidad` en cifras ya no existe en esas formas; queda nombrar lo programado, el margen y las formas que el motor no entiende.
- Lo que hace bien en total no lo hace en todas: «¿me alcanza para cuatro cojines de 360?» sigue contando uno, y «¿puedo gastar entre 180 y 250?» toma una sola cifra.

## Lo que no cubre
- El orden vigente (`../en-que-3/junto.ts`) sobre las 14,104 filas en esta versión; sí lo está sobre las 129 que cambian y en conversación.
- Los «DISTINTA» de `ley-ocho`, `oido-chico-2`, `espanol-3` y `monto-4` están comparados con bases más viejas; en `monto-4` la causa es la misma respuesta.
- En la fila de «se puede comparar» falta 1: mis piezas no dicen ahí con cuánto cierra el mes.

## Rehacerlo
```
cp -r claude/. <árbol>/claude/ && cd <árbol>/claude/recontraste-1080 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts; VER=1 $N cuadra.ts
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos38.ts; JUNTA=1 …; EX=a|b $N corre38.ts; python3 juicio38.py 1.3.1080
```
