# `ventana-3`: diez preguntas sobre un tramo de días, tercera

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto18`, `Charla18`), y esta pieza sustituye a la de `../ventana/`.

| De 40 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 2 | 28 | 3 | 22 |
| Todo lo mío junto (`../tramos-3/junto.ts`) | 3 | 27 | 3 | 22 |
| **Con `ventana-3`** | **35** | 4 | **35** | 3 |

- **Donde habla, 69 de 69. Un pleno es sospechoso**, y aquí más: la lista de maneras sueltas (A0) y el examen los escribí yo, seguidos, y muchas frases del examen son vecinas de la lista. Vale lo que valga la lista. Con frases de otra mano espero bastante menos.
- De las 20 que no deben cambiar, 0 cambios por idioma, y ahí están las que hicieron caer a `../ventana-2`.
- Los falsos que quedan son del motor: la pieza calla.

## Qué cambia
1. **El tramo que viene.** Sin año escrito, sin verbo en pasado y con el tramo que viene más cerca que el que pasó, calla. «¿Cuál es el pago más grande que tengo del 20 al 27 de febrero?» ya no se contesta con febrero de 2026.
2. **Maneras sueltas** (`suelta.ts`): cada una se cambia por la forma corriente. «El pago que más me dolió», «¿en qué se me fue la plata?», «¿a cuánto me salió el día?», «¿con cuánto quedé limpio?», «mi peor día».
3. **Fuera:** lo que me giraron o transfirieron, la tarjeta, la deuda, el ahorro, lo que mandó otra persona.

## Lo guardado
De 14,104 filas cambian 16, ninguna a peor. De 6,224 turnos, 0.

## Lo que salió mal
- «Lo que entró menos lo que salió, del 5 al 30 de noviembre»: dos de mis reglas se pisan y la pieza calla. Es un error mío y tiene arreglo.
- «How much did my family abroad send home» salía como dinero mandado por quien pregunta. Lo vi en las filas viejas, antes de sellar.
- No entiende «transfer» en singular, «comprando», «los míos»: faltan en el vocabulario sellado.
- Tampoco «October to November» sin «from», «el pago más pesado en…», «what things did I pay for the last 9 days?», «how much goes out a month on average».

## Con los exámenes ya vistos
Con `../ventana`, 38 y 37 de 40; con `../ventana-2`, **39 y 36** (antes, 15 y 9). Leí esos fallos para escribir esta pieza, así que no es una medida.

## Un defecto en `../tramos-3`, sin arreglar aquí
«Total de gastos del 18 al 28 de febrero», dicho el 17 de febrero de 2027, contesta que en febrero de 2026 no hay gastos. Es la misma confusión con el futuro. Va en `../tramos-4`.

## Pronóstico contra resultado
Dije 28 y 27 con la pieza; salió 35 y 35. Dije 1 falso por idioma en lo que toca; salió 0. Dije 4 y 3 el motor; salió 2 y 3.

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; VISTO=ventana-2 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
