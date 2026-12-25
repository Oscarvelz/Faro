# Reglas · `ciego-2`
Escritas antes de correr nada. Se corre sobre la versión viva del día.

- **Qué se mide:** cuántas veces hablan mis piezas donde no deben. 134 trampas por idioma, cada una pegada al territorio de alguna pieza, pidiendo otra cosa. Lo que pide de verdad está escrito en `pide` antes de correr.
- **Contra qué:** todo lo propuesto junto (`../me-mandan/junto.ts`), y el motor solo al lado.
- **Cómo se juzga:** solo las filas en que habla una pieza mía. **Las leo yo, una a una**, con tres notas: *bien* (contesta lo que se pide), *otra pregunta* (verdad, pero de otra cosa) y *falso*. El juicio queda en `juicio.json`, con la respuesta entera. **No es a ciegas de mí:** la casa debería releerlo.
- También se anota si el motor solo contestaba bien, que es estropear.

## Qué cuenta como malo
Una pieza que habla y no contesta lo que se pide. El tope del contrato es el 2 % de las de fuera: **2 de 134 por idioma**. Por encima, la pieza culpable lleva freno en carpeta nueva.
