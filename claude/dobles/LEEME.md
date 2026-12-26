# `dobles`: dos preguntas en una frase

Motor **1.3.1085**, libros sintéticos, sobre `../kilos-4`. A «¿cuánto gasté en enero y cuánto en diciembre?» se contestaba enero, y nadie decía que faltaba diciembre. Aquí se contestan las dos, y si una no se sabe, se nombra.

## Veredicto
**La puerta pasa en los dos idiomas.**

| De 30 por idioma | español | inglés |
|---|---|---|
| Las dos dichas, o la que falta nombrada: motor · `../kilos-4` · **esto** | 10 · 9 · **30** | 10 · 8 · **30** |
| Se calla una mitad sin decirlo | 19 · 20 · **0** | 20 · 21 · **0** |
| Falsos | 1 · 1 · **0** | 0 · 1 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |

- **Lo guardado:** cambian 2 de 14,104 filas y 0 de 6,224 turnos. Las 2 son dobles («¿cuánto envié y cuánto recibí desde agosto?»): antes daban solo lo recibido, y ahora las dos cifras.
- **Una pieza mía lo empeoraba.** En «¿cuánto debo y cuánto tengo?» el motor da las dos cifras y `../llanas` dejaba solo la primera. Se arregla aquí, por fuera; `../llanas` no se toca.

## Qué hace
Parte la frase, le devuelve a cada mitad lo que le falta y pregunta por separado a quien ya contestaba. **No calcula nada.**

| Dicen | Pregunta |
|---|---|
| «¿Cuánto gasté en agua en enero y cuánto en internet?» | las dos, en enero |
| «¿Cuánto gané y cuánto gasté en mayo?» | las dos, en mayo |
| «¿Cuánto gasté en enero y cuánto de eso fue veterinario?» | el total y el veterinario, en enero |
| «¿Cuánto gasté en enero y cuánto gastó mi vecino?» | enero, y «lo otro («cuánto gastó mi vecino») no lo sé contestar con tu libro» |

**Una mitad vale solo si la respuesta habla de lo mismo y nombra lo que la pregunta nombra.** Hace falta: a «¿cuánto gastó mi primo en enero?», sola, **el motor contesta con lo que gastaste tú.** Es un defecto del motor que esta pieza no cura.

## El pleno es muy sospechoso
Pronostiqué 27 y 25. Leí las 60 respuestas y están bien. Pero escribí el examen una hora antes que la pieza y con las formas que tenía en la cabeza, y los plenos de `../kilos-2` y `../kilos-3` cayeron en la ronda ciega siguiente. No vale como medida de lo que dirá la gente. Sigue `../ciego-10`.

## Lo que no cubre
- Tres preguntas o más, condiciones, y «gasté 30 en pan y cuánto me queda»: todo sigue como estaba.
- «En enero gastaste C$12,037. En enero gastaste C$260…» repite el mes: es correcto y suena a lista.
- Una categoría que se llame como una palabra de la lista de verbos y tiempos («Total», «Meses») no se echaría en falta si la respuesta no la nombra.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto50`, `Charla50`), con `../lineas-2/hook.mjs`.
