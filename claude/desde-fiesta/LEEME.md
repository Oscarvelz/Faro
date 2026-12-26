# `desde-fiesta`: «desde Navidad», «la semana de Año Nuevo», «antes de Nochebuena»

Motor **1.3.1085**, libros sintéticos, sobre `../salio-mas`.

## Veredicto
**Inglés: pasa, con pleno: sospechoso. Español: gana de largo, pero no cumple la letra de la puerta,** que pedía 0 falsos: queda uno.

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../salio-mas` · **esto** | 0 · 0 · **21** | 0 · 0 · **22** |
| Falsos: motor · `../salio-mas` · **esto** | 14 · 4 · **1** | 18 · 5 · **0** |
| Trampas que cambian, de 20 | **0** | **0** |

**El falso** es «¿cuánto gasté durante las fiestas navideñas?»: la pieza no conoce «navideñas», calla, y el motor contesta que no hay nada en «Fiestas». Ya estaba antes; la pieza no lo añade ni lo quita. Que la casa decida si cuenta.

**Lo guardado:** no cambia ninguna de las 14,104 filas ni de los 6,224 turnos.

## Qué hace
| Pregunta | Con esto |
|---|---|
| «¿cuánto llevo gastado desde Navidad?» | Del 25 de diciembre de 2026 al 17 de febrero de 2027, hoy, gastaste C$16,203, en 25 gastos. |
| «¿cuánto gasté la semana de Navidad?» | Del 21 al 27 de diciembre, de lunes a domingo. |
| «¿cuánto gasté antes de Nochebuena?» | Del 1 de diciembre hasta la víspera. |
| «¿cuánto gasté en las fiestas de fin de año?» | Del 24 de diciembre al 1 de enero. |

## Lo que hay que saber
- **Los tramos son una elección mía** («las fiestas» acaban el 1 de enero; «antes de Navidad» empieza el 1 de diciembre). Por eso las fechas van siempre dichas.
- Las fiestas que cambian con el país no se adivinan, y los cumpleaños tampoco.
- Tres frases del examen habían salido en la sonda previa; se cambiaron antes de sellarlo.
- La fecha de Pascua está copiada de `../cuando-2`.

## Contra el pronóstico
Dije 18 y 18, con un falso por idioma. Son 21 y 22, con uno y ninguno.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.

Lo propuesto, junto: `junto.ts` (`junto73`, `Charla73`), con `../lineas-2/hook.mjs`.
