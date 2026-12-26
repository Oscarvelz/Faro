# `menos-eso`: lo gastado, quitando una cosa o varias

Motor **1.3.1085**, libros sintéticos, sobre `../lo-mio`.

## Veredicto
**Pasa la puerta en los dos idiomas con un pleno, 22 y 22 de 22: sospechoso.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../lo-mio` · **esto** | 1 · 1 · **22** | 1 · 1 · **22** |
| **Al revés,** da solo lo que había que quitar: motor · **esto** | **15** · **0** | **12** · **0** |
| Otros falsos: motor · **esto** | 4 · **0** | 6 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** no cambia ninguna de 14,104 filas ni de 6,224 turnos.

## Qué hace
El motor entiende «sin contar el alquiler». Con otras palabras, o con dos cosas, contesta justo lo que se pedía quitar. A «¿cuánto gasté en enero **descontando** el alquiler?» responde lo que costó el alquiler.

| Pregunta | Contesta |
|---|---|
| «…en octubre sin contar el alquiler ni la luz?» | En octubre de 2026 gastaste C$5,246 (10 gastos). Sin contar «Alquiler» (C$5,200) ni «Luz» (C$875). |
| «¿cuánto gasto al mes sin el alquiler?» | Al mes gastas en promedio C$4,946.20, medido sobre 15 meses de tu libro, con este a medias. Sin contar «Alquiler» (C$346.67 al mes). |
| «…quitando el helado?», y no hay | da el total, y añade: No tengo nada anotado como «helado», así que de eso no hay qué quitar. |

## Por qué fiarse menos
- **Una frase con clave y una trampa estaban en mi sonda:** «¿cuánto gasto al mes sin el alquiler?» y «¿cuánto me queda sin contar el alquiler?». Las cambié antes del sello B, pero ya las había visto contestar en otro libro. Sin la primera, el español queda en 21 de 21.
- Antes de sellar el examen cambié de libro las preguntas de «en casa sin…». Los que tenían puestos llevan dos categorías «Casa», y ahí la pieza calla por la ley 16.

## Lo que no hace
- **Las remesas no se quitan:** «¿cuánto gasté sin el alquiler ni las remesas?» sigue mal, y es del motor.
- Con «quitando pan y sin cerveza» repite la frase: «Sin contar «Pan» ($526). Sin contar «Cerveza» ($277).» La cuenta está bien.

## Pregunta aparcada
Si algo que se pide quitar no está en el libro, ¿se da el total avisando, como aquí, o no se da?

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto60`, `Charla60`), con `../lineas-2/hook.mjs`.
