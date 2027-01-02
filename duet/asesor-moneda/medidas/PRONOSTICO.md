# Pronóstico: el tiempo y los votos de la segunda vuelta

Registrado el 2 de enero de 2027 sobre e5c5208, antes de escribir los guiones y de correrlos. Responde al juicio de la casa: la moneda calculada espera estas dos medidas.
Los corredores de los libros ya habían dejado archivos de votos en corridas anteriores; no los he abierto.

**Antes / después** es el mismo motor, con la segunda vuelta apagada y encendida. Nada más cambia.

## Tiempo (en esta máquina, no en un teléfono)

| medida | pronóstico | banda |
|---|---:|---|
| Libro con dos monedas, sin cabezas: después ÷ antes, mediana | 1.7 | 1.5 a 2.0 |
| Libro con dos monedas, con las cabezas cargadas: después ÷ antes | 1.7 | 1.5 a 2.0 |
| Libro de una sola moneda: después ÷ antes | 1.00 | 0.95 a 1.06 |
| Milisegundos por respuesta, antes | 120 | 80 a 170 |
| Milisegundos por respuesta, después | 200 | 130 a 290 |
| Diferencia entre la corrida más alta y la más baja de la razón | 0.15 | 0 a 0.4 |

## Votos (con los pesos de `public/` cargados)

La segunda vuelta contesta la misma pregunta otra vez, así que **espero que sume votos de más**: una medida mala. Se cuentan llamadas, en libros con dos monedas.

| cabeza | llamadas de más | banda |
|---|---:|---|
| OÍDO | +50 % | +20 a +90 % |
| FORMA | +30 % | +5 a +70 % |
| FAMILIA | +65 % | +45 a +90 % |
| CIUDADANO | 0 llamadas antes y después | 0 |

- Voto que llega en la respuesta servida (`sombraFamilia`): 0 cambian. La segunda vuelta solo presta su texto.
- Libro de una sola moneda: 0 llamadas de más, salvo preguntas que nombran la otra moneda (banda 0 a 5 %).

Si los votos salen dobles, propongo el arreglo con su medida hecha aparte, y no lo aplico.

## Tercera parte: el arreglo de los votos, ya puesto en la rama (2 de enero de 2027, antes de volver a medir)

No es un pronóstico ciego: ya medí el mismo arreglo en una copia. Aquí digo qué tiene que repetirse con el commit puesto.

- Votos de más en la segunda vuelta: 0 en OÍDO, CIUDADANO, FORMA y FAMILIA.
- Salidas que cambian contra e5c5208, en los 11 libros: 0.
- Filas de los bancos de la casa que cambian de juicio: 0. En la copia no corrí los bancos.
- Pruebas: las de la casa, 5,215 bien y 36 mal, las mismas por nombre; las propias, 36 de 36.
- Tiempo, dos monedas: 1.7 veces (banda 1.5 a 1.9). Una moneda: 1.00 (0.95 a 1.06).
- Junta con `duet/asesor-queda-v1` (f15e63f): 0 choques.
