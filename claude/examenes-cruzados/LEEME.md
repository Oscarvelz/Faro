# `examenes-cruzados`: todos los exámenes viejos, con lo último encima

Motor **1.3.1085**. **No es una pieza ni un examen nuevo: es una prueba de que lo nuevo no estropea lo viejo.** Vuelve a pasar cada examen ya corrido por todo el conjunto y compara con lo que contestó su pieza el día que se cerró, usando el juez de cada carpeta.

## Resultado, con `../regresos-2` (`Charla81`)
65 exámenes. Los siete `huecos` van aparte: sus piezas nunca pasaron y no están en el conjunto.

| | con clave | bien al cerrar | bien ahora | se pierden | se ganan | falsos |
|---|---|---|---|---|---|---|
| 58 exámenes sin `huecos` | 5,052 | 2,915 | **2,987** | **6** | **78** | 193 → **148** |
| 7 `huecos` | 1,696 | 709 | 202 | 524 | 17 | 227 → 617 |

- **Las 6 que se pierden:** cuatro de compras, que ahora contesta `../compra-2` con una cuenta o pidiendo el precio que falta; «¿cuál fue el mes que más gasté y en qué?», que tapa `../dobles-2`; y «it'd be 18 in total», que ahora calla.
- **Lo de los `huecos` no es un retroceso del conjunto, es un hueco:** el motor falla 617 de 1,696. Lo que más falla: cuánto había ahorrado en una fecha pasada, cuál fue el último ingreso, y ahorrar tanto al mes durante «año y medio».

## Lo que hay que saber
- **No todo está cruzado.** El guion busca los libros de cada examen comprobando que el motor conteste lo mismo que entonces. En nueve carpetas no lo consigue del todo: `con-quien` (14 de 24 comprobaciones), `dobles-2` (22 de 27), `pague` (21 de 26), `pague-2` (20 de 24), `vuelta` (17 de 26), `vuelta-2` (9 de 25), `vuelta-3` (5 de 24), `vuelta-4` (2 de 24) y `vuelta-5` (6 de 24). Las cinco `vuelta` son charlas de varios turnos. **En esas nueve la cuenta vale poco.**
- Usa el juez de cada carpeta, con sus defectos: si un juez tapaba un falso, aquí también lo tapa.
- «Bien al cerrar» mira la corrida guardada, a veces de una versión anterior del motor.
- Los exámenes ya estaban corridos: **esto no certifica nada nuevo.**

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
for p in 0 1 2 3: CAPA=regresos-2 N=81 PARTE=$p TROZOS=<carpeta> $H cruza.ts; TROZOS=<carpeta> $H suma.ts
```
