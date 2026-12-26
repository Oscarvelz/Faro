# `recontraste-1082`: todo, contra la 1.3.1082

La casa publicó la **1.3.1082** (`origin/source`, `9b6621e8`) y **es la base desde hoy**. Cambian `ask2.ts` (41 líneas), `textparse.ts` y `relato.ts`. No leí las novedades, los cambios ni las pruebas: mido a ciegas.

## Veredicto
**El motor aprende que «5k» son 5,000, y de paso lee «2 kilos» como 2,000.**
- **Lo bueno:** cura el espécimen `mil-que-se-pierde` («ahorrar 240k»), 16 de 16; y en inglés, «can I spend 90 on the 26th?», 4 de 4. Once filas guardadas pasan a bien, todas de metas en inglés.
- **Lo malo, nuevo:** «¿puedo gastar 30 en **2 kilos** de carne?» → un gasto de $2,030. Medido en `../especimenes-10`; con lo mío delante **también** falla.
- La conversación no cambia: 0 de 3,412 turnos, ni el motor solo ni con lo mío.

| Qué | Filas o turnos | Distintas de la 1.3.1081 |
|---|---|---|
| `../conjunto3`, el motor solo, preguntas sueltas | 14,104 | **59**: 50 de metas en inglés y 9 más |
| Las vetas nacidas desde la 1.3.1074 | 9,024 | 41 |
| Conversaciones, el motor solo | 3,412 | **0** |
| **Conversaciones, con todo lo mío (`Charla41`)** | 3,412 | **0** |
| `../dictado`, `../monto-4` | 4 y 1 corridas | 2, de `monto-4` |
| Especímenes, de la 3.ª a la 9.ª tanda | 115 | cura 2 (uno, solo en inglés); en 2 más, en inglés pasa de fallar a callar |

## Las 59 filas
| El motor | Filas | Con lo mío delante |
|---|---|---|
| otra pregunta → **bien** | 11 | bien las 11 |
| falso → falso | 26 | bien 25, falso 1 |
| otra pregunta → falso | 1 | bien |
| sigue sin contestar lo que se pide (mudo u otra pregunta) | 7 | bien las 7 |
| de fuera | 14 | sin juicio |

Los que siguen falsos leen «210k en 12 meses» como 210,000 **cada mes**; en los libros en córdobas, algunos además como dólares. Mis piezas de metas los contestan bien, menos «I want it in four years, what monthly savings do I need?».

## Lo que no cubre
- `../entro` nació sobre esta versión: no hay con qué compararla.
- Las `../monto-hilo` a `../monto-hilo-8`, que no propongo, siguen distintas de su base, como en la 1.3.1081.

## Rehacerlo
```
cp -r claude/. <árbol>/claude/ && cd <árbol>/claude/recontraste-1082 && TROZOS=<carpeta> bash todo.sh; bash nuevas.sh; bash hilos.sh; VER=1 $N filas.ts
EX=repaso|nuevo PARTES=16 PARTE=0…15 TROZOS=<carpeta> $N viejos.ts; JUNTA=1 …; EX=a|b $N corre-hilo.ts; python3 juicio.py 1.3.1082
```
