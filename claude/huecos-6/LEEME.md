# `huecos-6`: los frenos delante de todo, y sesenta trampas

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**No pasa: cambia 22 de 120 preguntas de fuera; el tope era 1 por idioma.** Dentro va muy bien, y eso no lo compensa. Dejo de poner frenos uno a uno: cada examen nuevo trae trampas que no imaginé.

| De 80 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 10 | 49 | 12 | 52 |
| Todo lo mío junto | 12 | 47 | 12 | 52 |
| **Con `huecos-6`** | **67** | 8 | **70** | 8 |
| **De 60 de fuera, cambia** | **9** | | **13** | |

Lo que toca de dentro, bien: 130 de 130.

## Las 22
- **Dinero que entra o gasto que baja, dicho de otra forma** (3): «if they bump my pay up 900», «if I win a 900 raffle», «900 fewer».
- **Otra pregunta sobre lo mismo** (15): «¿cuántas veces había ahorrado?», «how much did my savings go up», «solo en noviembre», «only half the time», «si la luz baja 100».
- **Algo que no es dinero que me entró** (4): «¿cuándo recibí por última vez un regalo?», «a charge came in», «que di clases», «the last few days».

En una sé que empeora lo que ya estaba bien: a «how much had I saved **just** in November?» el motor daba lo apartado ese mes. En la mayoría la respuesta de antes tampoco servía, pero cambiar un error por otro que suena mejor no es ganar.

## Cuánto callar (`cuanto-callar.py`, una cuenta sobre esta corrida)
Si la pieza callara ante más de N palabras que no salen en los cinco exámenes anteriores:

| Palabras nuevas permitidas | es: dentro de 80 | es: fuera de 60 | en: dentro de 80 | en: fuera de 60 |
|---|---|---|---|---|
| **0** | 20 | **1** | 23 | **1** |
| 1 | 45 | 4 | 47 | 9 |
| 2 | 64 | 8 | 60 | 11 |
| sin tope | 66 | 9 | 64 | 13 |

**Con reglas escritas a mano, o entiende una de cada cuatro sin estropear, o entiende cuatro de cada cinco y estropea una de cada seis trampas.** No he visto un punto medio que cumpla el 2 %. Las trampas las busqué yo a propósito: en la calle serán más raras, y no sé cuánto.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: motor · todo · con pieza | 14 · 15 · 58 | 10 · 12 · 67 |
| Inglés: motor · todo · con pieza | 9 · 11 · 58 | 12 · 12 · 70 |
| Falsos en lo que toca · fuera, por idioma | 1 · 3 | 0 · 9 y 13 |

Sigue `../huecos-7`: cero palabras nuevas, con el vocabulario de los seis exámenes.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; python3 cuanto-callar.py; FILAS=1 REPITE=1 $N corre.ts
```
