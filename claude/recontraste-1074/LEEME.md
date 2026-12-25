# `recontraste-1074`: todo, contra la 1.3.1074

La casa publicó la **1.3.1074** (`origin/source`, `c1888946`). Es la base desde hoy. Frente a la anterior cambian cuatro archivos: los estilos, el número de versión, las novedades —que no abrí— y `public/sw.js`. **Ninguno es del motor.**

**Ninguna de mis filas cambia.**

TABLA

**`todo.sh` es una sola orden** para la próxima versión: incluye lo de `../recontraste-1072` y lo que vino después. Se corre en una copia, porque escribe corridas.

**Lo que no cubre:** las conversaciones largas de `../asesor-libro-nuevo` fuera de las 2,252 en cadena (van en `../recontraste-1073/cadenas.ts`, y no las repetí: el motor es el mismo), y lo que se hace tocando una tarjeta.

```
cp -r claude/. <árbol de la versión>/claude/ && cd <árbol>/claude/recontraste-1074 && TROZOS=/tmp bash todo.sh
```
