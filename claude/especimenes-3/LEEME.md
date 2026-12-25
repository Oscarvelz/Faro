# `especimenes-3`: defectos del motor, tercera tanda

Motor **1.3.1074** solo, sin ninguna pieza mía delante. Ocho libros sintéticos, los de `../nada`. **No curo nada:** son para los frentes del motor de la casa. No certifico mi trabajo.

| Espécimen | Qué rompe | motor, español | motor, inglés | con mis piezas, español | inglés |
|---|---|---|---|---|---|
| `rojo-sin-la-compra` | «¿me quedo en rojo si compro una cama de 40000?» → «No: cierras el mes en $924». **No cuenta la cama**: dice lo mismo que sin ella | 8 de 8 | 8 de 8 | 0 de 8 | 8 de 8 |
| `cuatro-que-son-uno` | «¿me alcanza para cuatro cojines de 360?» → «Sí… te sobran C$4,120»: resta uno. En inglés contesta con los ahorros | 8 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `mil-que-se-pierde` | «quiero ahorrar 240k en 2 años» → «si apartaras **C$240** cada mes…». En inglés pregunta por «the $240» | 8 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `pagado-en-otro-mes` | «did I pay the rent in December?» → «**Not yet**… due February 25», con la renta de diciembre pagada en el libro | 0 de 8 | 8 de 8 | 0 de 8 | 8 de 8 |
| `cuanto-pague-antes` | «how much did I pay for rent last month?» → lo mismo | 0 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `gane-que-es-gaste` | «how much did I make last month?» → «you **spent** $1,763» | 0 de 4 | 4 de 4 | 0 de 4 | 0 de 4 |
| `entro-que-es-salio` | «when was the last time money came in?» → «"Parking", $111», un gasto | 0 de 4 | 2 de 4 | 0 de 4 | 2 de 4 |
| `mitad-que-es-entero` | «¿puedo gastar la mitad de 300?» → resta 300. En inglés divide y no contesta | 8 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `rebaja-sin-veredicto` | «¿puedo comprar una bici de 800 con 25% de descuento?» → «El 25% de C$800 es C$200». En inglés pide el monto que ya le dieron | 8 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `propina-sin-veredicto` | «¿puedo pagar 1200 más 10% de propina?» → «El 10% de C$1,200 es C$120» | 8 de 8 | 8 de 8 | 0 de 8 | 0 de 8 |
| `el-doble-de-eso` | «¿puedo gastar 300?» → «y el doble de eso» → el doble de lo que queda del mes | 8 de 8 | 8 de 8 | 8 de 8 | 8 de 8 |
| `mes-pasado-que-no-es` | en febrero: «¿cuánto gasté en enero?» → «¿y el mes pasado?» → da diciembre | 4 de 4 | 4 de 4 | 0 de 4 | 0 de 4 |
| `menos-que-repite-mas` | «¿en qué mes gasté más?» → «¿y en cuál menos?» → el mismo mes, «tu mes más fuerte» | 4 de 4 | 0 de 4 | 0 de 4 | 0 de 4 |
| `concepto-que-vuelve` | café → «¿y en internet?» → «¿y en diciembre?» → vuelve a café. Con internet pasa siempre en español; con alquiler, no | 2 de 4 | 4 de 4 | 0 de 4 | 0 de 4 |
| `ahorro-de-hoy` | «¿cuánto tenía ahorrado el mes pasado?» → lo de hoy, sin decirlo. En inglés, cuántos meses dura | 4 de 4 | 4 de 4 | 4 de 4 | 0 de 4 |
| `dos-anos-y-medio` | «two and a half years saving 100 a month» → «Half of $100 is $50». En español, el promedio de lo apartado | 4 de 4 | 4 de 4 | 4 de 4 | 4 de 4 |

**Con todas mis piezas propuestas delante** (`../conjunto4`, las dos últimas columnas) diez quedan tapados en los dos idiomas. Los otros seis no, y son mi próxima veta: `../huecos`. El peor es «did I pay the rent in December?» → «Not yet», una negativa falsa.

**Cómo leer las cuentas.** Las preguntas las elegí sabiendo que fallaban: dicen que el defecto se repite, no con qué frecuencia le pasa a alguien. **Afiné ocho comprobaciones después de ver respuestas**, casi siempre porque dejaban pasar fallos; una, `concepto-que-vuelve`, no preguntaba nada por un error mío. La primera cuenta con mis piezas dio 0 en todo: leía respuestas vacías, y la repetí. En `el-doble-de-eso` puede haber quien quiera el doble de lo que queda: es una pregunta aparcada en `../monto-hilo-8`.

```
REPITE=1 $N especimenes.ts   # repite y compara con la salida de esa versión
JUNTO=1 REPITE=1 $N especimenes.ts   # lo mismo, con mis piezas delante
VER=1 $N especimenes.ts      # cada respuesta
```
