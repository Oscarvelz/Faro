# `suma-ciega`: cuando el motor suma lo que no es dinero

Motor **1.3.1085**, libros sintéticos, sobre `../cada-o-todo`.

## Veredicto
**No pasa su puerta en ninguno de los dos idiomas:** pedía 0 falsos y quedan 8 y 6. **La dejo en lo propuesto** porque los falsos que quedan no son suyos, quita 13 en español y no estropea nada. Que siga o no, lo decide la casa.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../cada-o-todo` · **esto** | 0 · 3 · **16** | 0 · 4 · **5** |
| Falsos: motor · `../cada-o-todo` · **esto** | 23 · 21 · **8** | 1 · 7 · **6** |
| Trampas que cambian, de 24 | **0** | **0** |

**Lo guardado:** cambian 23 de 14,104 filas, ninguna a peor, y ninguno de 6,224 turnos.

**En inglés casi no sirve:** el motor solo ya pregunta el importe («need-amount») o calla. Sumar a ciegas es un defecto del español.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿puedo comprar unas botas talla 42 de 60?» | Sí, con un gasto de $102 | En lo que me dices hay varias cifras (42 y 60) y no sé cuál es el precio. ¿Cuánto sería en total? |
| «cumplo 30 y quiero una fiesta de 150, ¿puedo?» | Sí, con $180 | En lo que me dices hay varias cifras (30 y 150)… |

## De quién son los falsos que quedan
- **De `../compra`, mía y recién cerrada con un pleno:** «tengo 3 hijos y quiero unos zapatos de 45» → «3 hijos a C$45 son C$135». «A 3 day trip that costs 200» → $600. «12 eggs for 3 and some oil» → sin contar el aceite. **El pleno de `compra` era sospechoso con razón.**
- **De `../monto`:** «un pastel para 20 personas de 35» → $700; «una laptop de 8 gigas a 350» → $2,800. Y «3 camisas a 20 y un cinturón», «3 entradas de 15 y el parqueo», «12 huevos de 3 y un aceite»: suma lo que tiene precio y no dice que falta otra cosa.
- **De `../kilos`:** «10 libras de papas y una sandía de 4» → mira solo los $4.

## Lo que salió mal
- **La primera medida cambiaba 25 filas, tres a peor:** leía «quinientos cuarenta» como dos números. Se corrigió antes de correr el examen, y se repitieron las filas y las charlas. Queda uno raro: «cuatro mil quinientos» sale entre paréntesis como si fueran varias cifras. La respuesta del motor ahí también era mala.
- **El pronóstico decía 19 y 17:** en inglés me equivoqué de lleno.

## Lo que sigue
`compra-2`: no contar personas, días ni tallas como cosas que se compran, y decir qué queda sin precio.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto66`, `Charla66`), con `../lineas-2/hook.mjs`.
