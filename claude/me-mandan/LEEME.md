# `me-mandan`: el dinero que me mandan no es el que mando

Motor **1.3.1074**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa la puerta en los dos idiomas y se propone, delante de todas las piezas salvo la cuenta y el veto de los dictados.** Lo propuesto junto pasa a ser `me-mandan/junto.ts` (`junto11`, `Charla11`).

| De 60 por idioma | español | | | inglés | | |
|---|---|---|---|---|---|---|
| | bien | falso | al revés | bien | falso | al revés |
| Motor solo | 2 | 28 | 11 | 1 | 28 | 19 |
| Todo lo mío junto (`conjunto6`) | 21 | 16 | 7 | 17 | 18 | 13 |
| **Con `me-mandan`** | **55** | 2 | 2 | **54** | 3 | 1 |

- «Al revés» es contestar lo que yo mando a quien pregunta por lo que recibe. La ley 23 lo prohíbe.
- **Lo que toca, bien: 108 de 108. De fuera, 0 cambios en 100.** Los falsos que quedan son del motor, donde la pieza calla.
- 14,104 filas viejas: cambia 22, ninguna a peor. En las charlas no habla.

**Un pleno es sospechoso.** Frases, pieza y palabras son mías, uno de cada cuatro libros no recibe nada, y ahí basta decir «no hay ninguna». La casa debería probarla con frases de otra mano.

## Qué hace
Lee la pregunta con más anchura que `../cruces/recibidas.ts` y se la pasa en la forma que ella entiende: las cifras siguen saliendo de ahí. A «¿quién me manda más?» contesta: «Quien más te ha mandado, según tu libro: «Remesa de mi papá», C$17,400 en total. Después: «Giro de mi tía», C$7,500». Si un concepto no nombra a nadie, da la lista sin decir quién es más.

## Lo que falla
- Quedan 3 respuestas al revés, todas del motor: «¿cuánto me han hecho llegar en remesas?», «¿cuánto ha sido lo que me han mandado este mes?», «remittances that reached me in January, how much was it?».
- La pieza no entiende el periodo si va en medio de la frase.
- **El motor y yo no contamos lo mismo.** Él suma solo los ingresos que dicen «Remesa»; yo, también giros, envíos y transferencias. En el libro N1b él dice C$17,400 y yo C$24,900. Según cómo se pregunte sale una cifra u otra.

## Lo que salió mal antes de sellar
La primera versión leía al revés «¿quién ha recibido más remesas mías?». La cazaron las filas viejas, no yo.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Español: antes · ahora | 22 · 46 | 21 · 55 |
| Inglés: antes · ahora | 22 · 44 | 17 · 54 |
| Falsos en lo que toca · cambios de fuera, por idioma | 1 · 1 | 0 · 0 |
| Al revés, por idioma: antes · ahora | 8 · 2 | 7 y 13 · 2 y 1 |

## Aparcado para la casa
> ¿Un ingreso que dice «Giro de mi tía» o «Transfer from my dad» es una remesa recibida? Yo digo que sí; el motor, que no.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; FILAS=1 REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
```
