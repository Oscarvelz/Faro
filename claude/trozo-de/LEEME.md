# `trozo-de`: la mitad de, un tercio de, el 10% de

Motor **1.3.1085**, libros sintéticos, sobre `../ultimos`.

## Veredicto
**En inglés pasa la puerta, con un pleno: sospechoso. En español no, por 1 falso de 22, que es del motor y la pieza no recoge.**

| De 22 por idioma | español | inglés |
|---|---|---|
| Bien: motor · `../ultimos` · **esto** | 1 · 1 · **21** | 0 · 0 · **22** |
| Da el todo, sin decir que no es la parte: motor · **esto** | 9 · **0** | 8 · **0** |
| Falsos: motor · **esto** | 4 · **1** | 3 · **0** |
| Trampas que cambian, de 22 | **0** | **0** |

**Lo guardado:** cambian 6 de 14,104 filas, todas fuera de territorio. Cuatro daban el total o callaban ante «la mitad de…», y dos callaban ante «el 10% de lo que gano». No cambia ninguno de 6,224 turnos.

## Qué hace
A «¿cuánto es la mitad de lo que gasté en enero?» el motor da el total. La pieza da la parte y el todo:

> En 2027, hasta hoy, gastaste C$12,863; la mitad son C$6,431.50.

- **En presente** («el 10% de lo que gano») usa el promedio mensual de la ley 5, y lo dice.
- **«Mi sueldo»** es el último anotado con ese nombre, con su fecha. Si no hay, lo dice y no usa otro ingreso.

## Lo que falla
«¿Cuánto es el 20% de mi **ingreso mensual**?» → el motor da lo que entró este mes. La pieza conoce «lo que gano al mes», y no «ingreso mensual».

## Por qué fiarse menos
Tres de las 88 frases estaban en mi sonda: «how much is a third of my salary?», que cuenta como buena, y dos trampas. Las cambié antes del sello B, pero ya las había visto contestar en otro libro. Sin la primera, el inglés queda en 21 de 21.

## No está probado
Examen y reglas son míos. Falta ronda ciega.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto56`, `Charla56`), con `../lineas-2/hook.mjs`.
