# `kilos-4`: compras con cantidad, dichas como salgan

Motor **1.3.1085**, libros sintéticos. Hace falta `../lineas-2/hook.mjs`. Sale de lo que `../ciego-9` enseñó: `../kilos-3` tomaba el precio de una unidad por todo el gasto.

## Veredicto
**Inglés pasa la puerta. Español, con el juez sellado, no pasa: marca 2 falsos. Los dos son error del juez, y corregido, pasa.** Decide la casa.

| De 43 por idioma, con el juez corregido | español | inglés |
|---|---|---|
| Bien: motor · `../kilos-3` · **`kilos-4`** | 0 · 6 · **43** | 1 · 5 · **42** |
| Falsos: motor · `../kilos-3` · **`kilos-4`** | 30 · 28 · **0** | 5 · 20 · **0** |
| Trampas que cambian, de 20 | **0** | **0** |

- **El error del juez:** toma por un «no» cualquier respuesta que empiece por «No», y la pieza pregunta «No logro emparejar esa cantidad con ese precio. ¿Cuánto sería en total?». `juez.ts` no se toca; `juez-b.ts` lo corrige y está **escrito después de la corrida**. Solo cambia esas 2 notas de `kilos-4`.
- **Lo guardado:** 0 de 14,104 filas y 0 de 6,224 turnos cambian respecto de `../kilos-3`.
- **Los exámenes de antes** dan las mismas buenas. **Cambia una trampa por idioma de `../kilos-3`:** «2 kilos de papa y 3 litros de leche a 6 el kilo» ahora pregunta el total.

## Qué hace
| Dicen | Contesta |
|---|---|
| «La botella está a 13 y quiero llevar 6» | «6 a $13 la botella son $78» y si puede |
| «3 kilos a 6 el kilo y 2 litros a 5 el litro» | suma los dos: $28 |
| «750 gramos a 16 el kilo» | $12 |
| «5 galones a 260», sin decir de qué | **pregunta** si es cada galón o todo; «por galón» o «por todo» lo contesta |
| «3 libras a 20 el kilo» | **pregunta** cuánto sería en total |
| «¿Cuántas cajas compro con 100 a 30 la caja?» | «son 3 cajas y sobran $10» |
| «¿Y a 90?», «¿y una menos?», «¿y el 24?» | la misma compra, con eso cambiado |

## El pleno es muy sospechoso
Leí las 86 respuestas y las cuentas están bien. Pero **es el tercer casi pleno seguido de esta familia**, y los dos anteriores cayeron en la ronda ciega siguiente. Escribí el examen a partir de los fallos de `../ciego-9`, así que mide si los arreglé, no si entiende otras frases. Yo pronostiqué 28 y 27 de 31 compras, un falso por idioma y que no pasaba.

## Lo que salió mal
- «Three quarters of a pound of coffee at 16 a pound» se queda sin leer: toma «a pound of coffee at 16» por el precio y pierde la cantidad.
- «Dos kilos y medio **kilos** a $18 son $45»: la cuenta está bien, el texto no.

## Lo que no cubre
- Precios en letra («a dos dólares cada lata»), ventas dichas de paso («they're selling 5 gallons at 23 ea») y «compré 3 libras a 20, ¿cuánto gasté?».
- «¿Y de pollo?» tras la compra: repite la cuenta de la res, aunque el precio del pollo no se sabe.
- Hay una incoherencia: «3 entradas a 40» se multiplica sin preguntar (`../monto`), y «3 galones a 40» se pregunta.

**Pregunta aparcada (21):** «5 galones a 260», sin más, ¿se pregunta, o se toma por el precio de cada uno, como hace `../monto` con las cosas que se cuentan?

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VIEJOS=1 $H corre.ts; CHARLAS=1 $H corre.ts; $N juez-b.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto49`, `Charla49`), con `../lineas-2/hook.mjs`.
