# `recontraste-1081`: todo, contra la 1.3.1081

La casa publicó la **1.3.1081** (`origin/source`, `fa6c3208`) y **es la base desde hoy**. Cambia `ask2.ts` (61 líneas). No leí las novedades, los cambios ni las pruebas: mido a ciegas.

## Veredicto
**El motor aprende a seguir el hilo en español, y con ello se pasa de largo.**
- **Lo bueno:** en las conversaciones guardadas, en español, pasa de 1,222 a **1,384** turnos buenos y de 21 falsos a **0**.
- **Lo malo:** ahora toma por continuación preguntas **enteras y nuevas**. Tras «¿cuánto me entró este mes?», a «¿cuánto **gasté** en octubre?» contesta «en octubre **entraron** C$17,640». Está medido en `../especimenes-9`: en español, 64 de 160 dan otra cifra; antes, 16.
- **Con todo lo mío delante no cambia ni un turno, y ese fallo no aparece** (0 de 320).

| Qué | Filas o turnos | Distintas de la 1.3.1080 |
|---|---|---|
| `../conjunto3`, el motor solo, preguntas sueltas | 14,104 | **0** |
| Las vetas nacidas desde la 1.3.1074 | 8,816 | 32, todas en un segundo turno |
| Conversaciones, el motor solo | 3,412 | **775** |
| **Conversaciones, con todo lo mío (`Charla39`)** | 3,412 | **0** |
| `../monto-hilo` a `../monto-hilo-8`, que no propongo | 38 corridas | cambian las 38 |
| `../dictado`, `../monto-4` | 4 y 1 corridas | 0 |
| Los especímenes, de la 3.ª a la 8.ª tanda | 95 | 0: no cura ninguno |

## Conversación: qué queda por ganar
| Turnos buenos | motor 1080 | **motor 1081** | con lo mío |
|---|---|---|---|
| Español | 1,222 | **1,384** | 1,432 |
| Inglés | 520 (36 falsos) | **553 (36 falsos)** | 708 (0 falsos) |

`Hilo` ganaba 210 turnos en español; ahora gana 48. En inglés gana 155. La pregunta aparcada 16 (¿conviene mantener `Hilo`?) tiene ya media respuesta: **en inglés sí; en español, por el fallo de arriba más que por lo que gana.**

## Lo que no cubre
- Las conversaciones guardadas no vieron lo malo: sus segundos turnos son casi todos trozos («¿y en café?»), no preguntas enteras. Lo vieron **dos filas** de `../entera` y dos de `../ciego-6`.
- `Charla41` (`../suelto-3`) sobre esas conversaciones: dio 0 de 6,224 cambios al cerrar su carpeta, en esta misma versión.
- Las otras «DISTINTA» de `salida.txt` son contra bases más viejas.

## Rehacerlo
```
cp -r claude/. <árbol>/claude/ && cd <árbol>/claude/recontraste-1081 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos.ts; JUNTA=1 …; EX=a|b $N corre-hilo.ts; python3 juicio.py 1.3.1081
```
