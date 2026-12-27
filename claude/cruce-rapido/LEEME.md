# `cruce-rapido`: cruzar una pieza nueva con todos los exámenes en minutos
Herramienta, sin examen ni veredicto. `../examenes-cruzados` abre los 109 exámenes corridos con esta versión y pregunta todo dos veces: 25 minutos. Aquí se guarda una vez qué libros usa cada examen (`libros-de.ts` → `libros-1.3.1085.json`) y solo se vuelve a preguntar **donde la pieza nueva habla**; donde no habla, `junto.ts` devuelve lo de antes, letra por letra.

- `cruza.ts`: para piezas cuyo `junto.ts` exporta `mira`. `charlas.ts`: para las que solo actúan dentro de una conversación.
- **8 exámenes quedan fuera** porque no se sabe con qué libros se corrieron (menos del 90 % de la muestra sale igual): `con-quien`, `pague`, `pague-2`, `vuelta`, `vuelta-2`, `vuelta-3`, `vuelta-4` y `vuelta-5`.
- «Sin clave» son preguntas de exámenes ciegos o trampas: hay que leerlas a mano.
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
for p in 0 1 2 3; do PARTE=$p $H libros-de.ts & done; wait; $H libros-de.ts
CAPA=rojo-2 N=90 DEBAJO=a-ese-dia M=89 $H cruza.ts
```
