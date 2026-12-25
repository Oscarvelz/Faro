# Repaso de mis jueces: dónde fui injusto con el motor

Al cerrar `faro-mismo` vi que mi juez llamaba falso a una respuesta buena del motor. Miré a mano lo que mis 15 jueces de familia le quitaron al motor solo. **Encontré 42 filas claras y 19 dudosas. En esas filas, la ventaja de mis piezas que publiqué estaba inflada.** No toco lo sellado: esto lo corrige.

## Lo que cambia
| Veta | dentro | motor, publicado | motor, justo | manos delante, publicado | manos delante, justo |
|---|---|---|---|---|---|
| extremos | 136 | 19 (es 11, en 8) | 23 (es 14, en 9) | 89 (es 44, en 45) | 93 (es 47, en 46) |
| frecuencia | 136 | 55 (es 30, en 25) | 55 (es 30, en 25) | 120 (es 60, en 60) | 120 (es 60, en 60) |
| promedio | 160 | 47 (es 28, en 19) | 51 (es 30, en 21) | 145 (es 72, en 73) | 145 (es 72, en 73) |
| estacionalidad | 152 | 38 (es 20, en 18) | 38 (es 20, en 18) | 126 (es 64, en 62) | 126 (es 64, en 62) |
| ranking | 132 | 41 (es 12, en 29) | 47 (es 15, en 32) | 118 (es 56, en 62) | 118 (es 56, en 62) |
| contrafactual | 112 | 36 (es 18, en 18) | 40 (es 19, en 21) | 108 (es 56, en 52) | 108 (es 56, en 52) |
| calendario | 132 | 21 (es 8, en 13) | 21 (es 8, en 13) | 118 (es 61, en 57) | 118 (es 61, en 57) |
| reparto | 82 | 13 (es 6, en 7) | 13 (es 6, en 7) | 74 (es 40, en 34) | 74 (es 40, en 34) |
| agenda | 128 | 24 (es 14, en 10) | 29 (es 17, en 12) | 100 (es 55, en 45) | 101 (es 56, en 45) |
| cargo | 96 | 39 (es 17, en 22) | 39 (es 17, en 22) | 91 (es 46, en 45) | 91 (es 46, en 45) |
| hipotetico | 72 | 6 (es 4, en 2) | 6 (es 4, en 2) | 70 (es 36, en 34) | 70 (es 36, en 34) |
| simulador | 80 | 16 (es 4, en 12) | 16 (es 4, en 12) | 78 (es 40, en 38) | 78 (es 40, en 38) |
| ahorros | 88 | 42 (es 20, en 22) | 58 (es 29, en 29) | 88 (es 44, en 44) | 88 (es 44, en 44) |
| seguro | 88 | 20 (es 10, en 10) | 22 (es 12, en 10) | 84 (es 42, en 42) | 84 (es 42, en 42) |
| faro-mismo | 48 | 19 (es 9, en 10) | 20 (es 9, en 11) | 48 (es 24, en 24) | 48 (es 24, en 24) |
| **Suma** | 1642 | 436 | 478 | 1457 | 1462 |

- **Ninguna veta pierde su propuesta:** en todas, las manos delante siguen por encima del motor.
- **La que más cambia es `ahorros`:** publiqué de 42 a 88; lo justo es **de 58 a 88**. El hueco real eran 30 filas, no 46. Si además valen sus 4 dudosas, 26.
- `ranking` baja 6 filas de ventaja; `promedio` y `contrafactual`, 4; `agenda`, 4; `seguro`, 2; `faro-mismo`, 1. En `extremos` la ventaja queda igual: suben las dos cuentas.

## Qué falló
Escribí cada juez mirando la forma de respuesta que piden mis manos. El motor tiene otras formas de decir lo mismo, y no las busqué:

| Se le pide | Contesta el motor | Mi juez dijo |
|---|---|---|
| «¿cuánto llevo apartado este mes?» | «Este mes apartaste $411» | otra pregunta |
| «how much do I usually spend a month?» | «Normally $805 goes out a month» | otra pregunta |
| «if I put 80 a month in the jar…» | «In 2 years you'd have $1,920» | otra pregunta |

El examen de juez no lo cazó porque sus filas salen del piloto, y el piloto también usa mis formas. **Para la próxima mina:** correr el motor solo sobre un piloto con formas libres antes de sellar el juez.

## Cómo se miró
- Las filas de dentro que el juez no dio por buenas y donde el motor sí contestó: una por forma en las 15 vetas; y, en 13 de ellas, todas las filas cuya respuesta lleva la cifra o el nombre de la clave.
- **Clara:** dice lo pedido como lo pedido. **Dudosa:** la cifra está, pero dentro de otra respuesta (el total con su desglose, la lista de quién debe sin decir quién debe más). Las dudosas no están sumadas en la tabla.
- El repaso va solo en un sentido: busqué injusticias contra el motor. **No busqué respuestas malas del motor o de las manos que el juez diera por buenas.**
- No repasé `mina-oido`, `mina-remesas`, `mina-factibilidad` ni `tajadas-oido`.
- Lo juzgué yo, después de ver los resultados. La casa debería mirarlo por su cuenta: `lista.json` trae los identificadores.

```
$R repaso.ts          # la tabla
VER=1 $R repaso.ts    # cada fila con lo que contestó el motor
```
`$R` es el de [`../taller/repro.md`](../taller/repro.md), desde esta carpeta.

## Otra corrección: lo que dije de los sellos A
En 8 vetas el LEEME dice «sello A subido antes de escribir las manos», y **no es verdad**: estacionalidad, reparto, cargo, hipotetico, simulador, ahorros, seguro y faro-mismo. Escribí las manos en el mismo envío que mandaba sellar el examen, sin esperar a ver el sello subido. En `frecuencia` pasó algo parecido y sí lo dije en su LEEME.

- Lo que se puede comprobar en git: el commit de cada sello A no trae `manos.ts`, y ni el examen ni el juez cambian después de ese commit.
- Lo que no: que las manos se escribieran sin conocer el examen. Lo conocía, porque lo escribí yo. Entre un sello y otro hay entre 11 y 23 segundos.
- Ese sello prueba que el examen no se retocó después para favorecer a las manos. **No prueba que las manos no se escribieran pensando en él.** Por eso los plenos, como 48 de 48 o 88 de 88, pesan poco hasta que haya frases de otro autor.

No corrijo los LEEME de esas carpetas porque están sellados.
