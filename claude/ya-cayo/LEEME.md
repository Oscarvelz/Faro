# `ya-cayo`: «¿ya me pagaron?», «¿ya me cayó el sueldo?»

Motor **1.3.1085**, libros sintéticos, sobre `../mi-libro`. El motor decía «no veo ninguna entrada con ese nombre» con cinco ingresos en el mes. La pieza dice sí o no, cuántas veces, cuánto y cuál fue lo último.

## Veredicto
**Español pasa. Inglés no, por mi juez.** La puerta pedía 24 y el juez sellado da 22. Es PROPUESTA solo si la casa acepta la lectura de abajo; **mientras, el orden vigente se queda en `../mi-libro/junto.ts`.**

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 30 con clave | 24 | 8 | 12 | **30** |
| Inglés, 30 con clave | 24 | 1 | 5 | **22** |
| Falsos | 0 | 3 y 2 | 3 y 2 | **0 y 0** |
| Trampas que cambian, de 22 | 0 | | | **0 y 0** |
| Filas y turnos guardados | 0 a peor | | | **0 y 0** |
| Cruce, 12,950 preguntas | 0 a peor | | | 3 cambian, sin clave, leídas |

**Treinta de treinta en español es sospechoso:** frases, palabras y reglas son de la misma mano.

## Las ocho del inglés
- **Cuatro son ciertas y el juez no las reconoce:** «I have no income recorded today. The latest was "Salary", $1,590, on February 15». El juez busca «I don't have» o «there is no», y no «I have no». Contándolas serían 26. No toco el juez después de correr.
- **Tres quedan mudas:** «has any money come in this week?», «did any honey sales come in this week?», «did I collect any sewing money last week?».
- «Hey, did anything come in this week?» recibe un aviso de gastos, del motor.

## Lo que salió mal
- **El error del juez se podía ver antes:** su prueba no llevaba ninguna frase con «I have no».
- Al probar la pieza, «did I pay?» recibía «sí, te entró». Lo corregí antes de sellar.
- Dice «el 16 de febrero, ayer» también cuando se pregunta por ayer: sobra.

## Sigue
Un examen nuevo en inglés con el juez corregido, y esas tres maneras de preguntar.


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
