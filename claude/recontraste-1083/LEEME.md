# `recontraste-1083`: todo, contra la 1.3.1083

La casa publicó la **1.3.1083** (`origin/source`, `bd989b2b`) y **es la base desde hoy**. Cambia `ask2.ts` (21 líneas). No leí las novedades, los cambios ni las pruebas: mido a ciegas.

## Veredicto
**Casi nada se mueve en mis preguntas: 2 filas de 27,979 y 0 turnos de 3,412.**

| Qué | Filas o turnos | Distintas de la 1.3.1082 |
|---|---|---|
| `../conjunto3`, el motor solo, preguntas sueltas | 14,104 | **0** |
| `../ley-ocho`, `../metas-6`, `../veto-historia-2`, `../oido-chico-2` y los primeros especímenes | 2,638 | **0** |
| `../dictado` y `../monto-4` | 768 | **0** |
| `../espanol-3` (`espanol-3.txt`) | 1,245 | **0** |
| Las vetas nacidas desde la 1.3.1074 | 9,224 | **2**, de `../ciego-6` |
| Conversaciones, el motor solo | 3,412 | **0** |
| **Conversaciones, con todo lo mío (`Charla43`)** | 3,412 | **0** |
| Especímenes, de la 3.ª a la 11.ª tanda | todas | **0**: no cura ninguno ni trae otros |

**Lo que cambia:** «what share of my spending was rent before January?». El motor sigue contestando por otra cosa (los gastos hormiga de este mes), pero el porcentaje ya **deja fuera el pago del préstamo** y lo nombra aparte: de 6% a 6.3%, «this month's loan payments total C$280: they are debt payments, not spending». Es la **ley 8**, ahora también en los porcentajes.

## Dos cosas que conviene saber
- Con lo mío se midió `Charla43` (`../entro-2`) contra `Charla41` en la versión anterior: entre las dos versiones **y** las dos piezas nuevas, 0 turnos.
- Se corrió con el cargador de siempre, sin la cura de `../lineas`. En estos libros la cura no cambia ningún turno (`../lineas/salida-1.3.1082-viejo.txt`).

## Lo que no cubre
- `salida.txt` dice DISTINTA donde compara con la corrida sellada, que es de una versión más vieja. Contra la 1.3.1082, esas filas son iguales.
- Las 11,528 filas que `../recontraste-1072` compara con la 1.3.1070: 151 distintas, las mismas que en la 1.3.1082. Aquí solo comparé la **cuenta**, no fila a fila.
- Las `../monto-hilo` a `../monto-hilo-8`, que no propongo, siguen distintas de su base, como en la 1.3.1081.

## Rehacerlo
```
cp -r claude/. <árbol>/claude/ && cd <árbol>/claude/recontraste-1083 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos.ts; JUNTA=1 …; EX=a|b $N corre-hilo.ts; python3 juicio.py 1.3.1083
```
