# `de-otros`: el dinero de otra persona no se contesta con el propio

Motor **1.3.1085**, libros sintéticos, sobre `../dobles-2`. A «¿cuánto gastó mi esposo en octubre?» el motor contesta lo que gastaste tú.

## Veredicto
**Pasa la puerta en los dos idiomas. Es un pleno, y muy sospechoso:** las frases, las reglas y la pieza son mías.

| De 26 por idioma | español | inglés |
|---|---|---|
| Bien: motor · **esto** | 7 · **26** | 6 · **26** |
| Falsos: motor · **esto** | 6 · **0** | 6 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |

**Lo guardado:** cambian 75 de 14,104 filas y 15 de 6,224 turnos.
- Las 75 preguntan por el dinero de otra persona y estaban marcadas como fuera de territorio. En 41 el motor callaba y en 34 contestaba otra cosa: «¿cuánto ha ahorrado mi hermano?» daba tus ahorros.
- De los 15 turnos, 3 son «entre los dos»: misma cifra, más el aviso.

## Qué hace
| Dicen | Contesta |
|---|---|
| «¿Cuánto gastó mi marido en octubre?» | «Eso es dinero de tu marido, y tu libro guarda solo lo tuyo: no lo sé.» |
| «¿Gasto más que mi hermano?» | que lo de tu hermano no está, y no se puede comparar |
| «¿Cuánto gastamos mi mujer y yo en octubre?» | la cifra del libro, y que no separa lo de cada quien |
| «¿Cuánto me debe mi hermano?», «¿cuánto le mandé a mi mamá?» | no se toca |

**No calcula nada.** Si el motor ya dice «es dinero de otra persona», se deja lo suyo.

## Lo que salió mal, mío
- La primera pasada por lo guardado cambiaba 89 filas y **estropeaba 4 buenas de metas**: «mi hija entra a la universidad… ¿cuánto separo por mes?» acababa en «eso es dinero de tu hija», y «mi esposo y yo queremos dar 91000…» en una cifra falsa. Lo arreglé antes del sello B; esas filas son material de construcción.
- También negaba «do I send Grandma more than others?», que el libro sabe. Ahora calla.

## No está probado
- Falta ronda ciega. Lo más frágil son las frases con dos personas y las que cuentan algo antes de preguntar.
- «¿Cuánto gasté **en** mi hijo?» sigue mal en el motor (da todo lo gastado). No es de esta pieza.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto52`, `Charla52`), con `../lineas-2/hook.mjs`.
