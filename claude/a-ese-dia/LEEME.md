# `a-ese-dia`: cuánto llevaba a una fecha, y en qué quincena se fue más

Motor **1.3.1085**, libros sintéticos, sobre `../cada-o-todo-2`. «¿Cuánto llevaba gastado para el 10 de enero?» es lo del 1 al 10. El motor daba lo de ese solo día, o enero entero.

## Veredicto
**Pasa su examen, pero la puerta no se cumple entera a la letra:** en el cruce queda un falso nuevo, contra una clave mía que contradice esta. La casa decide (abajo).

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 30 | 24 | 1 (2 falsos) | 1 (2 falsos) | **28** |
| Inglés, 30 | 24 | 0 (10 falsos) | 0 (6 falsos) | **30** |
| Falsos | 0 | | | **0 y 0** |
| Trampas que cambian, de 22 | 0 | | | **0 y 0** |
| Filas guardadas que cambian, de 14,104 | 0 a peor | | | **0** |
| Turnos guardados que cambian, de 6,224 | 0 a peor | | | **0** |
| Cruce: falsos nuevos, de 12,950 | 0 | | | **1** |

**El pleno en inglés y las 44 trampas son sospechosos:** el examen es mío, como la pieza. Pronosticaba 26 y 25.

| Se pregunta | Contesta |
|---|---|
| ¿cuánto llevaba gastado a mitad de diciembre? | Del 1 al 15 de diciembre de 2026 llevabas gastados C$5,697, en 10 gastos. |
| ¿en qué quincena de noviembre gasté menos? | …en la primera quincena de noviembre de 2026, del 1 al 15: C$3,781. En la segunda, del 16 al 30, C$4,650. |
| how much had I been paid by January 8? | From January 1 to 8, 2027 $1,588 had come in, over 2 incomes. |

## El falso nuevo
«¿Cuánto llevaba gastado **a mediados** de enero?», de `../cuando-2`. Aquella clave cuenta del 11 al 20, porque lee «a mediados» como un tramo; esta, del 1 al 15, porque «llevaba» pregunta lo acumulado. Las dos claves son mías y no pueden valer las dos. Sin «llevaba» («¿cuánto gasté a mediados de enero?») la pieza calla y sigue valiendo la otra. **No la he hecho callar para que cuadre;** la dejo en el orden y lo aparco.

## Lo que falla
- «¿Cuánto tenía gastado el 18 de noviembre, **contando desde el primero**?»: «desde» está vetado, y en español esa coletilla no se quita antes. En inglés sí.
- «¿Cuánto llevaba ganado **con** la miel al 9 de diciembre?»: «con» está vetado salvo «con la», y aquí el nombre ya se ha cambiado por una marca. Contesta el motor con diciembre entero, igual que antes.

## Lo que salió mal
- La primera versión vetaba «noviembre» creyendo que era «novio». Lo vi con los pilotos.
- Una fecha de este mes que aún no ha llegado recibía la del mes pasado; ahora calla.

## Lo no probado
- **Lo guardado no la pone a prueba:** ninguna de las 14,104 filas pregunta esto. El 0 dice que no estorba, no que acierte.
- 29 de febrero, y libros que empiezan a mitad del tramo: el aviso está escrito, pero ningún caso del examen lo usa.

## Pregunta aparcada
«¿Cuánto llevaba gastado a mediados de enero?»: ¿del 1 al 15, o del 11 al 20?

## Sigue
«Contando desde el primero» en español y «con la miel».


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
