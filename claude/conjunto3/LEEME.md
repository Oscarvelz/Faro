# `conjunto3`: todo lo propuesto, puesto junto

El orden: remesas y su veto → `../metas-6` → la fila entera → los vetos de `../cede` → el oído de `../oido-chico-2`, con sus cuatro familias → el motor. Es `junto.ts`; no cambia ninguna pieza. Motor **1.3.1072**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

**Encajan.** Ninguna pieza nueva le quita una pregunta buena a otra, salvo cinco filas declaradas abajo. Son 14,104 filas: los 39 exámenes de `../conjunto2` y once más.

| Filas de dentro | bien | falso | otra pregunta | mudo |
|---|---|---|---|---|
| **Español**, 5,155: el motor solo | 939 | 495 | 1,142 | 2,579 |
| la fila | 2,989 | 264 | 626 | 1,276 |
| **todo junto** | **3,426** | **85** | 467 | 1,177 |
| **Inglés**, 3,991: el motor solo | 710 | 337 | 763 | 2,181 |
| la fila | 2,424 | 187 | 368 | 1,012 |
| **todo junto** | **2,794** | **60** | 266 | 871 |

**De fuera:** de 4,958 filas cambian 24 (0.5 %). Seis reciben lo mismo que ya daba el motor.

## No leas esa tabla como lo que Faro entiende
Casi todo lo que sube son frases de exámenes hechos para estas mismas piezas. Donde no se hicieron para ellas, **no suben**: en `../segundos`, las nueve familias viejas, pasan de 309 a 311 en español y de 269 a 268 en inglés, de 468. Lo nuevo contesta sus familias y nada más.

De los falsos que se van, casi todos (302 de 313) son de `../metas-6`: el motor tomaba una meta de ahorro por una cuota.

## Lo que empeora
- **Cinco buenas se estropean:** tres de «dinero libre» en libros en rojo (oído, disponible) y dos veces «whats in the emergency fund» (`cede`). En las dos la cifra es cierta y mi juez no la reconoce dicha así.
- **Seis pasan a falsas:** cuatro son «copia de mis datos» → cómo exportar, donde mis exámenes se contradicen; dos, «la plata de la meta, ¿cuánta es?».
- **De fuera, la peor:** «puedo gastar cincuenta todos los dias» tenía su sí y lo pierde.
- Todas estaban ya declaradas en su carpeta. **Juntarlas no trae ningún fallo nuevo.** Una frase de fuera de `../oido-chico-2` («¿cuánto tendría que apartar cada mes para llegar a diciembre con 2000?») la toma metas, y es suya: contesta bien.

## Corrección
`../recontraste-1072/LEEME.md` dice que la ley 8 se midió en «11 clases de pregunta». **Son 16.** La cuenta de diferencias, 0, no cambia.

`CUENTAS.txt`: por examen e idioma.

```
PARTE=0 PARTES=16 TROZOS=/tmp $N corre.ts   # de 0 a 15; unos tres minutos con cuatro núcleos
REPITE=1 PARTES=16 TROZOS=/tmp $N corre.ts
V=1.3.1072 VER=1 $N corre.ts                # cada fila que empeora o cambia fuera
```
