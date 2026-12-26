# `recontraste-1084`: todo, contra la 1.3.1084

La casa publicó la **1.3.1084** (`origin/source`, `9d9eef45`) y **es la base desde hoy**. Cambia `ask2.ts` (113 líneas). No leí las novedades, los cambios ni las pruebas: mido a ciegas.

## Veredicto
**Cambia la conversación del motor, y a mejor: 214 de 3,412 turnos.** En preguntas sueltas no cambia ninguna de 28,459, y con lo mío delante no cambia ningún turno.

| Qué | Filas o turnos | Distintas de la 1.3.1083 |
|---|---|---|
| `../conjunto3`, el motor solo | 14,104 | **0** |
| `../ley-ocho`, `../metas-6`, `../veto-historia-2`, `../oido-chico-2` y los primeros especímenes | 2,638 | **0** |
| `../dictado` y `../monto-4` | 768 | **0** |
| `../espanol-3` (`espanol-3.txt`) | 1,245 | **0** |
| Las vetas nacidas desde la 1.3.1074, hasta `../ciego-8` | 9,704 | **0** |
| Conversaciones, **el motor solo** | 3,412 | **214**, todas del repaso |
| Conversaciones, con todo lo mío (`Charla47`) | 3,412 | **0** |
| Especímenes, de la 3.ª a la 11.ª tanda | todas | **0**: no cura ninguno ni trae otros |

**Lo que cambia:** tras comparar dos gastos, el motor ya contesta «¿cuál es la diferencia?», «¿cuál fue más?» y «¿y entre los dos?».

| El motor solo, en el repaso (2,252 turnos) | bien | falso |
|---|---|---|
| Español, 1.3.1083 → 1.3.1084 | 1,384 → **1,432** | 0 → 0 |
| Inglés, 1.3.1083 → 1.3.1084 | 553 → **651** | 36 → **0** |

## ¿Sobra ya `Hilo`? (pregunta aparcada 16)
**No.** El repaso solo diría que sí en español: el motor acierta 1,432 y `Hilo` los mismos. Pero los exámenes de seguimiento de `../hilo-2` y `../hilo-3` dicen otra cosa (`seguimiento.txt`):

| Turnos de seguimiento bien, de 284 | español | inglés |
|---|---|---|
| El motor solo | 145 | 155 |
| Con `Hilo` | **259** | **257** |
| Con todo lo mío | 246 | 256 |

El motor cura las formas del repaso. En las demás, `Hilo` casi dobla.

## Lo que no cubre
- Con todo lo mío, los números de la 1.3.1083 son de `Charla43` y los de ahora de `Charla47`: entre versión **y** cuatro vetas nuevas, 0 turnos.
- `salida.txt` dice DISTINTA donde compara con la corrida sellada, de una versión más vieja. Contra la 1.3.1083, esas filas son iguales.
- Las 11,528 filas que `../recontraste-1072` compara con la 1.3.1070: 151 distintas, como antes. Solo comparé la **cuenta**.
- Las `../monto-hilo` a `../monto-hilo-8`, que no propongo, siguen distintas de su base, como antes.

## Rehacerlo
Como en `../recontraste-1083`, con `../lineas-2/hook.mjs` para `filas.ts`, `viejos.ts` y `corre-hilo.ts`.
