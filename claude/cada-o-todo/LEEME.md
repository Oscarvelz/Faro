# `cada-o-todo`: entender la respuesta a la pregunta de Faro

Motor **1.3.1085**, libros sintéticos, sobre `../compra`. Es de conversación: dos turnos.

## Veredicto
**Pasa la puerta en los dos idiomas.** En español es un pleno, y por tanto sospechoso.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../compra` · **esto** | 0 · 8 · **24** | 0 · 4 · **19** |
| Falsos: motor · `../compra` · **esto** | 0 · 0 · **0** | 0 · 0 · **0** |
| Trampas que cambian, de 14 | **0** | **0** |

**Lo guardado:** ninguno de 6,224 turnos cambia. Las filas sueltas **no se han corrido**: fuera de conversación `junto65` es `junto64`.

**Por qué desconfiar del pleno:** la primera frase la pregunto yo y la segunda la contesto yo. Alguien de fuera contestaría de formas que no se me ocurren; el inglés ya lo enseña, con 5 de 24 sin entender. Cinco casos de `../ciego-12` lo miran con otras frases.

## Qué hace
Faro pregunta «¿$30 es el precio de cada galón o de todo?». Hasta ahora, si se contestaba «de cada galón», no lo entendía.

| Se contesta | Hace |
|---|---|
| «de cada galón», «la docena», «lo que vale una» | 4 galones a C$30 son C$120. Sí, puedes con ese gasto… |
| «de todo», «por los 6», «pues en total» | Sí, puedes con ese gasto… (C$48) |
| «no, 33 en total», «perdón, son 25 cada galón» | la cuenta con la cifra nueva |
| «no sé», «déjalo» | Sin ese dato no puedo mirar si te alcanza. Cuando lo sepas, dime cuánto sería en total y lo miro. |

## Lo que salió mal
- **Cinco respuestas en inglés se quedan mudas:** «for each gallon», «it's by the kilo, per kilo», «for everything», «for the two dozen together» y «sorry, it's 25 per gallon». Faltan palabras en la lista sellada. No las añado: el examen ya ha corrido.
- **A la lista sellada le añadí** «del galón» y «un galón» después del sello A, por la sonda y antes del examen.
- **Una frase del examen estuvo en la sonda.** La cambié en la sonda antes de sellar.
- **El pronóstico se quedó corto en español:** 20.

## Lo que no se ha probado
- Contestar dos turnos más tarde: solo mira el turno siguiente.
- Contestar con otra pregunta dentro («de todo, ¿y si son 6?»).

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto65`, `Charla65`), con `../lineas-2/hook.mjs`.
