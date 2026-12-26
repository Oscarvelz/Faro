# `mas-que-antes`: si gasto o gano más que antes

Motor **1.3.1085**, libros sintéticos, sobre `../uno-a-uno`.

## Veredicto
**Pasa la puerta en los dos idiomas, con pleno: sospechoso.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../uno-a-uno` · **esto** | 0 · 0 · **22** | 0 · 0 · **22** |
| Falsos: motor · `../uno-a-uno` · **esto** | 0 · 0 · **0** | 0 · 0 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Por qué desconfiar:** examen, vocabulario y pieza son de la misma mano, y las 44 preguntas son pocas ideas con muchas palabras. Los plenos anteriores bajaron a menos de la mitad en las rondas ciegas. `../ciego-13` trae ocho por idioma.

**Lo guardado:** 0 de 14,104 filas y 0 de 6,224 turnos.

## Qué hace
| Pregunta | Motor | Con esto |
|---|---|---|
| «¿han subido mis gastos?» | habla de suscripciones | En octubre gastaste C$11,321, C$6,743 más que en septiembre (C$4,578). Antes, la media era de C$4,909.25 al mes, en 12 meses. Este mes va a medias y no lo comparo. |
| «¿gasto más que hace tres meses?» | calla | …C$6,387 más que en agosto, hace 3 meses (C$4,934). |
| «¿cada vez gasto más?» | calla | agosto C$4,934, septiembre C$4,578, octubre C$11,321. De un mes al siguiente, en uno bajó y en otro subió. |

## Lo que hay que saber
- **No dice «sí» ni «no».** A «¿he reducido mis gastos?» contesta «C$6,743 más que en septiembre», y hay que deducir que no.
- **Sirve igual $3 que $6,000:** «$3 más que en septiembre ($766)» sale como subida. Las cifras están a la vista.
- **«Hace tres meses» se cuenta desde hoy** y se compara con octubre, el último completo: entre los dos meses hay dos pasos, no tres.
- **«¿Gasto más que antes?» compara con un solo mes.** La media de los anteriores se da, pero no decide.
- A «have my expenses gone up?» mi pieza `../historia` contestaba con lo de este mes. Esto lo tapa; `../historia` sigue igual.

## Lo que salió mal
Añadí «is my spending going up» al vocabulario después de la sonda y antes de correr.

## Contra el pronóstico
Dije el 85 y el 80 %, con un falso por idioma. Es el 100 %, sin falsos. Del motor dije que acertaría una y diría tres falsos: ni lo uno ni lo otro.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto70`, `Charla70`), con `../lineas-2/hook.mjs`.
