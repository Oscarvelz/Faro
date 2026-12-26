# `con-quien`: lo gastado en alguien o con alguien

Motor **1.3.1085**, libros sintéticos, sobre `../trozo-de`.

## Veredicto
**Pasa la puerta en los dos idiomas con un pleno, 24 y 24 de 24: sospechoso.** Solo una ronda ciega puede decir cuánto vale.

| De 24 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../trozo-de` · **esto** | 0 · 0 · **24** | 1 · 1 · **24** |
| Falsos: motor · **esto** | 14 · **0** | 10 · **0** |
| Da lo de la cosa, sin avisar de que no es solo con esa persona: motor · **esto** | 8 · **0** | 7 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 2 de 14,104 filas, las dos fuera de territorio. No cambia ninguno de 6,224 turnos.

## Qué hace
A «¿cuánto gasté en mi hijo?» el motor da **todo lo gastado**. La pieza:

| En el libro | Contesta |
|---|---|
| Nadie lo nombra | que el libro no guarda en quién se gasta, y que no da el total como si fuera eso |
| Hay gastos que lo nombran, en el concepto o en la nota | esos, cuántos son y cuánto suman, y que puede haber más sin nombrar |
| Se pregunta por una cosa con alguien («café con Ana») | lo de la cosa, avisando de que no separa con quién |
| Es un animal, y hay categoría Mascotas | lo de Mascotas, avisando de que no separa por animal |

## Por qué fiarse menos
- **Tres frases con clave y una trampa estaban en mi sonda.** Las cambié antes del sello B, pero las había visto contestar en otro libro. Sin ellas quedan 22 de 22 y 23 de 23.
- **Cuatro libros llevan líneas que puse yo** para el examen (`examen/libros.ts`), escritas como la pieza espera leerlas.

## Lo que no hace
- «En mi carro», «en mi negocio»: es de `../lo-mio`.
- «En febrero», cuando es el mes en curso, no se lee como período.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto57`, `Charla57`), con `../lineas-2/hook.mjs`.
