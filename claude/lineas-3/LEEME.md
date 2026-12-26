# `lineas-3`: decir que algo está en el Archivo

Motor **1.3.1083**, libros sintéticos. `../lineas-2` limpió el libro y dejó un fallo: de un mes apartado, una pieza decía «no hay ninguna línea con ese nombre», y las hay. Ahora, si una pieza mía escribe lo gastado o lo que entró y en esos días hay líneas en el Archivo, añade cuántas son: «Aparte, hay 3 gastos de esos días en el Archivo, y no los cuento». Ninguna cifra cambia.

## Veredicto
**La puerta pasa en los dos idiomas.**

| | español | inglés |
|---|---|---|
| Con líneas en el Archivo: sale la nota, con el número exacto | **14 de 14** | **14 de 14** |
| Sin ellas: no sale | **14 de 14** | **14 de 14** |

- **Todas las preguntas de mis exámenes** (5,897), con el libro sucio: la nota sale en 580 y, quitada, **0** respuestas mías cambian. En el libro de siempre no sale nunca.
- **Lo guardado:** 1 de 14,104 filas y 2 de 6,224 turnos cambian respecto de `../entro-2`. Son los de `../lineas-2`; los dos turnos ya no niegan nada: «no cuento nada en Despensa: lo que hay con ese nombre está en el Archivo».

## El pleno es sospechoso
Pronostiqué 12 y 11 y salieron 14 y 14. Lo miré por tres lados:
- **La clave es independiente:** sale de los hechos con que se armó el libro, no de la pieza. Sin la pieza, el mismo juez da 0 de 14.
- **El examen es blando.** Lo escribí sabiendo qué preguntas leen mis piezas, y casi todas las toma una de ellas. No dice cuántas preguntas de la gente llevarían la nota.
- **Lo que no prueba:** ningún libro tiene en el Archivo cuotas, préstamos ni dinero guardado en ahorros. Que esas líneas no se cuenten lo dicen las reglas de la pieza, no el examen.

## Lo que sigue mal
- **Cuando contesta el motor, no hay nota.** Con el mes en el Archivo, «¿cuánto gasté en octubre?» da «$0 (0 gastos)» sin más, y es la forma más corriente de preguntarlo.
- **El motor contesta por otro mes:** con octubre apartado, «¿en qué gasté más en octubre?» da el mayor gasto de *este* mes. Es defecto suyo, y mis piezas no lo tapan.
- Los envíos se cuentan como «gastos» en la nota, igual que en el resto de mis piezas.
- Si el lector de períodos no entiende el período, no hay nota.

**Pregunta aparcada (20):** con un mes en el Archivo, ¿se da la cuenta y se avisa, como aquí, o basta con decir que está apartado? ¿Quiere la casa el aviso también en lo que contesta el motor?

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; for p in 0 1 2 3: TODO=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; TODO=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto46`, `detras46`, `Charla46`), cargado con `../lineas-2/hook.mjs`.
