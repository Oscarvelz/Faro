# `porvenir-2`: lo que falta por pagar de un recibo, y maneras más sueltas de preguntar por lo que viene

Motor **1.3.1076**, libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Pasa su puerta en los dos idiomas.** Lo propuesto junto pasa a ser **`./junto.ts`** (`junto24`, `Charla24`).

| De 30 por idioma | español | | inglés | |
|---|---|---|---|---|
| | bien | falso | bien | falso |
| Motor solo | 1 | 17 | 2 | 23 |
| Todo lo mío junto (`../frenos-2/junto.ts`) | 6 | 16 | 5 | 20 |
| **Con `porvenir-2`** | **26** | 4 | **26** | 2 |

- En lo que toca la pieza: 41 de 41 bien. Los 6 falsos que quedan son respuestas del motor.
- De las 18 que no deben cambiar, 0 cambios por idioma.
- Dentro van las 7 de un pago nombrado, en los dos idiomas: pleno, sospechoso.

## Lo que salió mal: los 6 falsos son culpa mía
La pieza sabía contestarlos. Al juntarla puse que, **si lo de antes ya da la misma cifra, se queda lo de antes**, y miré solo la cifra. A «¿cuánto me queda por pagar del agua este mes?» el motor dice «gastaste C$260 en Agua»: es la misma cantidad y la respuesta contraria, porque el agua ya está pagada. Se corrige en `../porvenir-3`, con examen nuevo.

## Qué contesta
- «De «Alquiler» te falta por pagar $260 este mes: toca el 23 de febrero de 2027.»
- «De «Agua» no te falta nada este mes: ya salió el 3 de febrero de 2027. El siguiente, $14, toca el 3 de marzo de 2027.»
- «Del 1 de marzo de 2027 al 30 de junio de 2027, «Alquiler» toca 4 veces, $1,040 en total… Cuento con que siga igual cada mes.»
- Entiende además «la semana que viene» (de lunes a domingo), «de aquí al viernes», «¿cuánto aparto para los pagos de marzo?», «what needs to be paid…», «what leaves my account…».

Deshace, en la práctica, el freno mal pensado de `../frenos-2`: «¿cuánto queda por pagar del internet?» vuelve a tener respuesta, salvo por el fallo de arriba.

## Lo guardado
De 14,104 filas cambian 3, a mejor según las leí yo. De 6,224 turnos, 0.

## Lo que no hace
- No entiende «what bills am I getting next week?» ni «what will I be charged for by the 28th?».
- Calla con tarjetas y con cobros. Repetir los pagos de cada mes sigue siendo la pregunta 15 para la casa.

## Pronóstico contra resultado
Dije 23 y 22 con la pieza; salió 26 y 26. Dije 1 falso por idioma en lo que toca; 0. El motor: dije 2 y 2; 1 y 2.

```
$N corre.ts; CUENTA=1 $N corre.ts; REPITE=1 $N corre.ts; CHARLAS=1 REPITE=1 $N corre.ts
for p in 0 1 2 3; do FILAS=1 PARTE=$p TROZOS=<carpeta> $N corre.ts & done; wait; FILAS=1 REPITE=1 TROZOS=<carpeta> $N corre.ts
```
