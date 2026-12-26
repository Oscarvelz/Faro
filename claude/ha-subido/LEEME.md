# `ha-subido`: si algo ha subido o ha bajado

Motor **1.3.1085**, libros sintéticos, sobre `../suma-ciega`.

## Veredicto
**Pasa la puerta en los dos idiomas.** En español es un pleno, y por tanto sospechoso.

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../suma-ciega` · **esto** | 0 · 0 · **22** | 0 · 0 · **21** |
| Falsos: motor · `../suma-ciega` · **esto** | 0 · 2 · **0** | 0 · 2 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 9 de 14,104 filas, ninguna a peor, y ninguno de 6,224 turnos.

**Por qué desconfiar del pleno:** el examen y la pieza son de la misma mano y casi todas las frases son «¿ha subido X?» con otra palabra. `../ciego-12` trae siete por idioma escritas sin mirar las reglas.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿ha subido la luz?» | lo gastado este mes, sin comparar | «Luz» subió: el último pago fue de C$1,034, C$159 más que el anterior. El primero de tu libro fue de C$836. |
| «¿gasto más en pan que antes?» | lo mismo | En octubre gastaste $566 en «Pan», $40 más que en septiembre… Son tus compras: no dice si ha cambiado el precio. |
| «¿ha subido el agua?», con un solo pago | — | Solo hay un pago de «Agua» anotado… No hay con qué comparar. |
| «¿ha subido el gas?», sin gas en el libro | — | No tengo nada anotado como «gas», así que no puedo decirte si ha subido. |

## Lo que salió mal
- **Antes de medir, la criba enseñó una grieta gorda:** tomaba «este mes», «finde», «alguna suscripción» o «comida» por el nombre de un gasto que no está, y decía «no tengo nada anotado». Se corrigió antes de correr el examen, viendo filas guardadas: por eso lo guardado ya no es una medida a ciegas.
- **«Has what I pay for school gone down?»** se queda muda.
- **Dice «subió» por poco que sea:** $11 de $143 en el gimnasio. No hay umbral; se dan las cifras.
- **El pronóstico se quedó corto:** 18 y 17, y creía que el motor acertaría alguna y diría algún falso. No compara nunca: contesta sin comparar o calla.

## Cómo se ha medido lo guardado
Las filas, con el método de siempre. Después cambié `corre.ts` para saltarse las filas en que la pieza no contesta (ahí lo nuevo es lo de antes, letra por letra) y repetí: **sale el mismo archivo.** Desde aquí uso el atajo.

## Lo que no se ha probado
- Un gasto que cambia de nombre a mitad del libro.
- Pagos en dos monedas: se comparan ya convertidos, y una subida puede ser de la tasa.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto67`, `Charla67`), con `../lineas-2/hook.mjs`.
