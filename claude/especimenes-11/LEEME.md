# `especimenes-11`: líneas que el motor dice que no cuentan, y cuenta

Motor **1.3.1082**, libros sintéticos. Son defectos del motor: **aquí se miden, no se curan.** Los encontró `../lineas`, al ensuciar los libros.

El motor declara en `inView` e `isSpendLine` que no cuentan las líneas del Archivo, las quitadas ni las que pasan entre cuentas propias. En unas lecturas lo cumple y en otras no. La prueba: la misma pregunta en el libro de siempre y en una copia con una línea de más por mes, que no debe mover la cifra.

| Fallan, de 4 libros por idioma (español · inglés) | motor | con lo mío delante |
|---|---|---|
| A quién mando más, con envíos en el **Archivo** | **4 · 4** | 4 · 4 |
| Mes más fuerte, con gastos **quitados** | **4 · 4** | 4 · 4 |
| Ritmo al día, con gastos **quitados** | **4 · 4** | 4 · 4 |
| «Desde el 3 hasta el 16», con gastos **quitados** | 1 · 1 | 0 · 0 |
| Cuánto me queda, con un **traspaso** activo | **4 · 4** | 4 · 4 |
| Cuánto gasté en noviembre, con un **traspaso** activo | 0 · 0 | 0 · 0 |
| «¿Cuánto **quiero** ganar en marzo?» → lo gastado en marzo | **4 · 4** | 4 · 4 |
| «¿Cuánto **me gustaría** cobrar en noviembre?» → lo gastado | **4 · 4** | 4 · 4 |

- **A quién mando más** se ve a simple vista: «$2,514 en total, con un ritmo de $139.50 por mes». El ritmo no suma el Archivo; el total, sí.
- **Cuánto me queda:** el mismo traspaso no cuenta en «gasté» y sí baja lo que queda. En N1, de C$7,770 a −C$2,321.
- **Qué puede darse en la app:** el Archivo, a diario. La marca `archived` sola, en libros viejos. Un traspaso activo, según el propio comentario de `engine.ts`, si se importa del banco.
- Los dos últimos no son de líneas: el motor contesta con lo **gastado** a quien pregunta por un deseo. Mis piezas callan ahí, pero no lo tapan.
```
$N especimenes.ts; VER=1 $N especimenes.ts; JUNTO=1 node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings especimenes.ts
```
