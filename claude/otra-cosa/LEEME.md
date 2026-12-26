# `otra-cosa`: doce preguntas que el motor contesta con otra cosa

Motor **1.3.1075**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto14`, `Charla14`).

| De 60 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 3 | 6 | 3 | 7 |
| Todo lo mío junto (`../dias/junto.ts`) | 9 | 6 | 6 | 7 |
| **Con `otra-cosa`** | **52** | 1 | **54** | 0 |

- Donde habla, bien: **104 de 104. Un pleno es sospechoso**, y tiene causa: las palabras, las frases y la pieza son de la misma mano. Las palabras se sellaron antes que las frases, y ninguna frase pasó por la pieza hasta la corrida; pero en `../dias`, con frases más sueltas, un pleno así se quedó en la mitad. **Esperen menos con gente de verdad.**
- De las 24 que no deben cambiar, 0 cambios en cada idioma.
- El falso que queda es del motor.

## Qué contesta
| Pregunta | El motor | Ahora |
|---|---|---|
| «¿cuánto gasté antes del 5 de septiembre?» | lo del día 5 | «En septiembre de 2026, del 1 al 4, gastaste $121» |
| «how many people have I sent remittances to?» | cuántas te deben | «You've sent money to 1 person in your whole book: Lavinia» |
| «¿quién me cobra el internet?» | que no hay nada anotado | «Tu libro no guarda a quién le pagas «Internet»: guarda cuánto y cuándo…» |
| «¿desde cuándo pago el agua?» | la edad de las deudas | «El primer gasto de «Agua» en tu libro es del 3 de agosto de 2026…» |
| «¿cuánto me falta ganar para llegar a 2000 este mes?» | lo que falta por ahorrar | «Este mes han entrado $1,254: para llegar a $2,000 faltan $746» |
| «¿cuánto es 40 al mes por tres años y medio?» | otra cuenta | «…son $1,680: 42 meses» |

Los ejemplos son de los libros de prueba, no del examen.

## Lo guardado
De 14,104 filas cambia 1, a mejor. De 6,224 turnos, 0. Antes de sellar, tres filas iban a peor y las arreglé: el sueldo que en el libro tiene nombre, y el seguro, que tiene pieza propia.

## Lo que no entiende o no se probó
- «Año y medio» sin «un»; «cada mes por»; «reciben dinero mío»; «se reparten»; «que entren 30000»; «how far am I from making»; «one year ago today, what did I spend?». Calla y habla el motor, que a veces contesta mal.
- Con una moneda dicha («40 dólares al mes»), calla.
- «Antes del 15» es, en mi lectura, desde el día 1 de ese mes. Lo dice, pero otra persona puede querer todo lo anterior.
- `abonado` calla si hay tarjetas: no sé leer sus abonos.
- **Defecto nuevo del motor:** a «¿cuánto gasté el 17 de febrero de 2026?» contesta con el de **2027**, y dice que ese día no salió nada. No está en ninguna carpeta de especímenes todavía.

## Pronóstico contra resultado
| | dicho | salió, español e inglés |
|---|---|---|
| Motor | 6 y 8 | 3 y 3 |
| Junto | 13 y 15 | 9 y 6 |
| Con `otra-cosa` | 42 y 42 | 52 y 54 |
| Falsos en lo que toca, y cambios de las 24 | 0 y 0 | 0 y 0 |

```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
