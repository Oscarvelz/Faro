# `ciego`: todo lo propuesto junto, ante frases escritas después

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Resultado
**Lo propuesto aguanta.** En preguntas corrientes que no conocía, sube de 65 a **117** de 170 en español y de 62 a **111** en inglés. Habla en 209 de 340 y contesta mal de verdad en **una**.

| De 170 por idioma | español | | inglés | |
|---|---|---|---|---|
| | motor | junto | motor | junto |
| Bien | 65 | **117** | 62 | **111** |
| Falso | 7 | 3 | 9 | 4 |
| Otra pregunta | 43 | 17 | 28 | 19 |
| Mudo | 55 | 33 | 71 | 36 |

En las 36 frases que ya estaban en algún examen viejo acierta 27; en las 304 nuevas, 201. Conocerlas no la ayudó mucho.

## Las 16 en que habla una pieza y el juez no da «bien»
Las leí una a una. **Es lectura mía, después de ver las respuestas**; por eso la tabla de arriba no la cuenta.

| | cuántas | qué pasa |
|---|---|---|
| **Error de verdad** | 1 | «monthly cost of my life insurance»: `promedio` da la media de los cargos ($38) y no la prima |
| Clave mal elegida por mí | 6 | Cogí filas que preguntaban por un concepto o por una deuda concreta («pan», «Dagoberto») y escribí la frase sin nombrarlo |
| El juez de la veta no conoce el formato de otra pieza | 9 | Tres de la agenda y seis de ingreso medio. El dato es el de la clave. Entre ellas, **las dos «estropeadas»** que salen en la cuenta |

## Lo que nadie contesta bien, y sigue
- **«¿Cuánto gasto al mes?»**: el motor da lo de este mes. La ley 5 pide el promedio mensual. También en inglés, y «¿como cuánto gasto cada mes?».
- **Recortar**: 0 de 10. «¿En qué puedo recortar?», «help me spend less».
- **Mandar dinero a mi mamá**: 3 de 10. **¿Algo raro?**: 3 de 10.
- **¿A quién le mando más?**: 3 de 10. **Mi gasto principal**: 5 de 10.
- **Si no pago…**: 4 de 10, casi todo por decirlo de otra forma: «si me salto…», «si no alcanzo a pagar…».

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · junto | 110 · 128 | 65 · 117 |
| Inglés: motor · junto | 100 · 118 | 62 · 111 |
| Estropeadas | 3 | 2, por el juez |
| Falsos con una pieza hablando | 8 | 0 «falso» y 16 «otra pregunta» |
| Ya vistas, de 36 | 33 | 27 |

## Límites
- Son preguntas simples y mías. No mide trampas de fuera, y ahí es donde `../huecos-6` y `../huecos-7` cayeron.
- `corre.ts` se rompe con `CUENTA=1`, `VER=1` y `REPITE=1`, porque `../conjunto3/corre.ts` también las obedece. Está sellado: la cuenta va en `cuenta.ts`, que solo lee la corrida, y se repite con `V=otra`, que escribe otro fichero. Repetida: igual.

```
V=otra $N corre.ts; cmp corrida/otra.jsonl corrida/1.3.1074.jsonl
$N cuenta.ts; VER=1 $N cuenta.ts
```
