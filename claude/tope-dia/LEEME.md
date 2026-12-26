# `tope-dia`: cuánto puedo gastar hoy, esta semana o hasta el 25

Motor **1.3.1085**, libros sintéticos, sobre `../ha-subido`.

## Veredicto
**Pasa la puerta en los dos idiomas.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../ha-subido` · **esto** | 3 · 0 · **20** | 3 · 2 · **21** |
| Falsos: motor · `../ha-subido` · **esto** | 0 · 0 · **0** | 0 · 0 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** no cambia ninguna de 14,104 filas ni ninguno de 6,224 turnos. Nada lo contradice, pero tampoco lo prueba: casi nadie pregunta así en lo guardado.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuánto puedo gastar hoy?» | C$131.50 | lo mismo. Antes, el oído pequeño ponía delante lo de todo el mes. |
| «¿cuánto puedo gastar esta semana?» | pide un importe | De hoy al domingo puedes gastar hasta C$526, C$131.50 al día. Es repartir por igual los C$1,578 que te quedan del mes… |
| «¿…hasta el 5 de diciembre?» | el tope de hoy | …Cuento solo los 12 días de este mes: lo de diciembre no lo sé todavía. |
| «how much do I have to spend this week?», sin nada libre | — | There's no room left this month… So I'm not giving you a cap. |

## Lo que no entiende
- «¿Cuánto me toca gastar por día?» → el motor da el ritmo que llevas.
- «¿Cuánto debería gastar en lo que queda de la semana?» → el motor habla del mes.
- «What's my daily limit?» → muda.

## Lo que hay que saber
- **La cifra es del motor.** La pieza le pregunta «¿cuánto puedo gastar hoy?» y multiplica. **Tres preguntas que le hace son iguales a frases del examen;** en esas tres la pieza no puede fallar si el motor acierta.
- **La clave del examen toma del motor lo que queda del mes.** Si ese número estuviera mal, el examen no lo vería.
- **En inglés, el motor explica mal su cuenta:** dice «what's left of your month ($2,589) spread over 12 days», que daría $215.75, y da $158.08. El número bueno sale de $1,897, con lo programado y lo reservado fuera; en español lo dice bien. No lo toco (los defectos del motor no se curan): **la frase se cuenta como buena por la cifra, no por la explicación.**
- **Los céntimos se recortan:** «$114.66» por dos días de $57.33.
- **«A la semana»** se da con lo que queda de este mes; no es un presupuesto para siempre.

## Contra el pronóstico
Dije 18 y 17, y son 20 y 21. Creía que el motor daba cifras falsas; contesta otra pregunta o calla.

## Lo que no se ha probado
- El último día del mes, y un libro sin ingresos.
- «Lo guardado» se midió con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto68`, `Charla68`), con `../lineas-2/hook.mjs`.
