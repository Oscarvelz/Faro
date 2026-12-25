# `conjunto2`: todo lo entregado, contra la versión que vive

Base vieja: main **1.3.1060**. Base nueva: **1.3.1070**, rama `source`, commit `4e44826a`, la última que la rama declaraba el 2026-12-25 a las 16:00Z. No certifico mi trabajo: la casa reproduce y adjudica. No abrí las notas de versión ni comparé el código de una versión con otra; leí el de la nueva.

## Veredicto
**Nada de lo entregado se rompe con la 1.3.1070.** En las 11,528 filas de los 39 exámenes, ningún veredicto cambia: ni del motor, ni de cada pieza, ni de la fila, en ningún idioma. Las piezas toman exactamente las mismas frases, y el orden y los cruces de `../conjunto` salen iguales.

**La cabeza grande del oído ya no está en la app.** Su código no aparece desde la 1.3.1063. Donde mis LEEME dicen «le gana a la grande», hoy el rival es el silencio.

## Filas de dentro
Igual en las dos versiones.

| | español, 4,323 filas | inglés, 3,159 filas |
|---|---|---|
| | bien · falso · otra pregunta · mudo | bien · falso · otra pregunta · mudo |
| El motor solo | 763 · 304 · 932 · 2,324 | 535 · 191 · 609 · 1,824 |
| La pieza de cada veta | 2,710 · 46 · 296 · 1,271 | 2,078 · 29 · 223 · 829 |
| La fila entera | 2,829 · 74 · 390 · 1,030 | 2,252 · 37 · 205 · 665 |
| Fila, `bocas2` y `candidatas` | 3,211 · 45 · 265 · 802 | 2,352 · 32 · 183 · 592 |

**Estas sumas no dicen cuánto entiende Faro.** Todos los exámenes los escribió la misma mano que las piezas, varios se armaron solo con frases que el motor callaba, y las piezas de abajo ya fallaron su segundo examen. Sirven para comparar dos versiones. Por examen e idioma: `CUENTAS.txt`.

## Lo que sí cambió
34 respuestas del motor cambian de texto, sin cambiar de veredicto (`CAMBIOS.txt`). Son casi todas de dos clases:
- el resumen del mes, la comparación de meses y el ritmo ya no cuentan las cuotas de préstamo como gasto (ley 8);
- «gastaste X» nombra aparte lo apartado (ley 10).

## Un hueco mío: la ley 8
**La 1.3.1070 aún cuenta las cuotas como gasto en cinco respuestas, y mi juez de `../candidatas` lo daba por bueno.** En un mismo libro, «¿cuánto gasté este mes?» dice $1,576 y «¿estoy gastando más rápido que el mes pasado?» dice $1,600. Pasa en el cierre del mes, en la comparación a estas alturas, entre dos meses, en la categoría que más se llevó y en el mes más fuerte. Está medido en `../especimenes-2`.

Rejuzgado con la ley (`ley8.ts`, `LEY8.txt`), el primer examen de `../candidatas` pierde 22 aciertos: los 16 de `sintesis` y 6 de los 16 de `recorte`. En el segundo caen 5 en español y 2 en inglés del conjunto ya retirado.

**Las demás vetas nunca lo probaron.** Solo los libros de `simulador`, `segundos`, `nada` y `candidatas` tienen cuotas. `estacionalidad` y `ranking` mandan a dos de esas cinco respuestas, así que en un libro con préstamos dirían una cifra que la ley no quiere.

## Lo que la fila completa hace mal
`MALAS.txt` trae las 36 filas. No todas son errores de la pieza:

| | filas | qué es |
|---|---|---|
| Estropea una buena del motor | 17 | 12 de verdad; 4 son respuestas ciertas que el juez de `agenda` no sabe leer; 1 depende de cómo se lea «¿o no?» |
| Falso puesto por una pieza | 19 | 3 de verdad; 8 dan la mediana donde el examen de `frecuencia` pedía la media; 8 dan el total de los pagos en una forma que el juez de `agenda` no lee |

De las 12: `historia` contesta cuánto se gastó cuando se pregunta si algo ya se pagó (5), o cuando se pregunta por un bolsillo de ahorro (2). Las otras 5 son sueltas. **Falta un veto delante de `historia`.**

## Lo que salió mal
- El guion viejo `../conjunto/conjunto.ts` se cae hoy, porque recorre todas las carpetas con `pieza.ts` y no conoce las nuevas. Lo corrí con solo sus vetas. No lo toco: está sellado.
- «Se mete» en las filas de fuera no es comparable entre exámenes: lo que es de fuera para una veta puede ser de otra. En `CUENTAS.txt` sale crudo.

## Lo no probado
- La pantalla. Leí la función de preguntar de la 1.3.1070 y sigue los mismos pasos que mi corredor, pero no corrí la app.
- La grande, que ya no está.
- El mapa de `../mina-oido` y el libro ×12, que no traen clave de este formato.

## Preguntas aparcadas
1. La puerta del contrato pide «ganar a la grande y al silencio». Sin grande en la app, ¿la puerta queda solo contra el silencio y el motor?
2. «¿Cada cuánto me entra X?»: ¿mediana o media? `../preguntas` sirve la mediana y la nombra; el examen de `../frecuencia` esperaba la media.

## Lo que sigue
El veto delante de `historia`, y una respuesta para la meta, que es lo peor que hace el motor.

## Reproducir
Para medir otra versión: `git worktree add <árbol> origin/source`, copiar allí `claude/` y correr dentro. Son 16 trozos de unos 40 s, cuatro a la vez.
```
seq 0 15 | xargs -P 4 -I{} env PARTE={} PARTES=16 $N corre.ts
PARTES=16 REPITE=1 $N corre.ts; $N cuenta.ts; $N mira.ts; $N ley8.ts
```
