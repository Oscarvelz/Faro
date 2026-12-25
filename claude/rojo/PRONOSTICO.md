# Pronóstico de `rojo`
Escrito antes de correr, sin haber pasado ninguna frase del examen por la mano ni por el motor. Dentro: 36 filas por idioma. Fuera: 36 por idioma.

| | español | inglés |
|---|---|---|
| Motor solo, bien | 1 | 1 |
| La fila de hoy, bien | 6 | 4 |
| Rojo delante de la fila, bien | 28 | 26 |
| La fila con `ley-uno`, bien | 14 | 14 |
| Falsos del motor solo | 12 | 10 |
| Falsos de la fila de hoy | 11 | 10 |
| Falsos con rojo delante | 3 | 3 |
| Rojo se mete en lo de fuera | 0 | 0 |
| `ley-uno` se mete en lo de fuera | 5 | 6 |

- Rojo perderá formas enteras por ser cerrada: cada forma son 3 filas.
- `ley-uno` acertará la cifra, pero en las de «¿quedo en rojo?» arrancará al revés.
- La tercera regla ya está comprobada antes de correr: `vecinas.ts` da 0 de 321.
