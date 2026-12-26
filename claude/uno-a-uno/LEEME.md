# `uno-a-uno`: cada mes, cada semana y cada día, con su cifra

Motor **1.3.1085**, libros sintéticos, sobre `../tope-dia`.

## Veredicto
**Con el juez que sellé, no pasa: cuenta 3 falsos por idioma. Los seis son un error del juez, y con el juez corregido pasa en los dos.** La corrección está escrita después de correr y a mi favor, así que las dos cuentas van juntas y decide la casa.

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../tope-dia` · esto, **juez sellado** | 0 · 0 · **19** | 0 · 0 · **18** |
| Lo mismo, **juez corregido** | 0 · 0 · **22** | 0 · 0 · **21** |
| Falsos de esto: sellado · corregido | 3 · **0** | 3 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**El error:** a «¿en qué semana de octubre gasté más?» se contesta «La semana en que más gastaste: del 12 al 18 de octubre, con $727», que es lo que dice la clave. El juez buscaba la fecha solo hasta los dos puntos, y va detrás. `juez-2.ts` la busca en la primera frase. Solo cambia esas seis; si se da otra semana, sigue siendo falso (`juez-2.test.ts`).

**Lo guardado:** 0 de 14,104 filas y 0 de 6,224 turnos.

El español, con el juez corregido, es un pleno: **sospechoso.**

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿cuánto gasté cada mes de este año?» | lo de este mes | enero C$4,640, febrero C$4,755… noviembre C$4,583 (a medias). En total, C$59,031. |
| «¿cuánto gasté cada semana de octubre?» | el total de octubre | del 1 al 4 de octubre, C$819; del 5 al 11, C$1,893… |
| «¿cuánto gasté día por día la semana pasada?» | el total | lunes 9, $95; martes 10, $89; jueves 12, $174. Los otros 4 días no hay nada anotado. |
| «¿en qué semana de octubre gasté más?» | el total de octubre | del 12 al 18 de octubre, con $727. Las demás:… |

## Lo que hay que saber
- **Las semanas de un mes se cortan en sus bordes.** Del 1 al 4 son cuatro días y del 26 al 31, seis: no son comparables sin más, y la respuesta no lo avisa.
- **«How much came in each week of October?»** queda para `../cada-semana-2`, que da el promedio.
- «¿Cuánto gasto cada mes?», en presente, sigue dando el promedio (ley 5).

## Lo que salió mal, mío
- **El juez,** aprobado por su prueba sin que la prueba llevara una respuesta con dos puntos.
- **Los sellos E y E2 no tienen el examen:** el armador paró con un empate. Vale el sello E3 (`2de19679`), también anterior a la pieza.
- Cuatro frases de la sonda coincidían con el examen; se cambiaron antes de correr, pero la pieza ya las había visto.
- Añadí «cada mes de los últimos tres» y los posesivos después de la sonda.

## Contra el pronóstico
Dije el 80 % y un falso por idioma: con el juez sellado son el 86 y el 82 % con tres; con el corregido, el 100 y el 95 % sin ninguno.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts; $H --test juez-2.test.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
`CUENTA` usa el juez sellado. Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto69`, `Charla69`), con `../lineas-2/hook.mjs`.
