# `recontraste-1071`: todo, contra la 1.3.1071

La casa publicó la **1.3.1071** (`origin/source`, `bff8dc37`). Es la base desde hoy.

**Nada cambia.** De la 1.3.1070 a la 1.3.1071 cambian cuatro archivos: el número de versión, el del sitio, los estilos y las novedades, que no abrí. Ninguno decide respuestas. Aun así lo corrí entero:

| Qué | Filas | Distintas de la 1.3.1070 |
|---|---|---|
| Los 39 exámenes de `../conjunto2`, con motor, piezas, fila y lo de detrás | 11,528 | **0** |
| Los 16 especímenes de `../especimenes-2` | 16 | 0 |
| El examen de `../candidatas-2` | 360 | 0 |
| El examen de `../metas` y las filas viejas que toma | 175 | 0 |

Valen entonces las cuentas de `../conjunto2/LEEME.md` por familia y por idioma. El orden y los cruces de `../conjunto` no los repetí aquí: las respuestas del motor y las tomas de la fila son idénticas en las 11,528 filas, y con eso no espero diferencia, pero no está medido.

Para repetirlo, en un árbol con la 1.3.1071 y esta carpeta `claude/`:

```
cd ../conjunto2; PARTE=0 PARTES=16 TROZOS=/tmp $N corre.ts   # de 0 a 15
cd ../recontraste-1071; PARTES=16 TROZOS=/tmp $N compara.ts
```
