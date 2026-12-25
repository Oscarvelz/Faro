# El veto de remesas: lo recibido no es lo enviado

Medido contra main **1.3.1060**, con frases y libros sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## Veredicto
**Se propone** `remesas()` de `pieza.ts`: el veto (`veto.ts`, 4 KB, sin pesos) delante de las manos de remesas. Quita todas las invasiones del examen y no apaga ningún acierto.

Delante del motor, por idioma:

| | sin veto | con veto |
|---|---|---|
| **Español**, recibido y otros (86): se mete | 4 | **0** |
| **Inglés**, recibido y otros (86): se mete | 23 | **0** |
| **Español**, enviado (52): bien | 44 | **44** |
| **Inglés**, enviado (52): bien | 50 | **50** |

- **Falsos:** ninguno, con veto o sin él.
- **El motor solo**, en las mismas 104 de enviado: 35 bien (19 en español, 16 en inglés), 28 de otra pregunta, 40 sin cifra y 1 falso.
- **Detrás del motor**, solo en lo callado: neto 27 de 29, contra 0 de la grande y −80 de la pregunta fija.
- **Costo entero:** veto, manos y contexto suman 0.02 MB. Nada de base.

La colocación delante sigue **propuesta, no medida**: falta la corrida contra el banco de la casa.

## Cómo separa
Busca señales de dinero que entra: «me mandaron», «was I sent», ganar, cobrar o retirar la remesa, «made **from** the remittance», «remittances from abroad», «enviadas por mi hijo», «a mi favor». Lo que salió de mí gana a la señal: «from me», «de mi parte», «remesas que mandé». Y «how many remittances did I **make**» sigue siendo enviado.

## Pronóstico contra resultado
| | dicho | salió |
|---|---|---|
| Sin veto se mete, español / inglés | 14 / 24 | 4 / 23 |
| Con veto se mete, español / inglés | 3 / 4 | 0 / 0 |
| Con veto bien, español / inglés | 41 / 42 | 44 / 50 |

## Lo que salió mal o queda corto
- **En español el veto demuestra poco.** Las manos ya callaban en 82 de las 86, porque su vocabulario es cerrado. El trabajo real del veto está en inglés.
- **Se cuela en 10 filas de «otro»** («¿cuánto envié y cuánto recibí?»). Ahí callaron las manos, no el veto.
- **Dos defectos conocidos y sin corregir:** toma por recibido «¿quién ha recibido mis envíos?» y «how much did I get out to my mom?». Salieron de exámenes sellados, y lo sellado no entrena. Hoy no cuestan nada, porque las manos ya callaban en esas frases.
- **Quedan 8 de otra pregunta y 2 mudas** en lo enviado. Las manos no las entienden («¿cuánto recibió Abuela de mi parte?», «how much money went out in remittances?») y contesta el motor, mal.

## Contraste en el ×12 (no decide)
En sus 95,040 turnos las manos hablaban en 7 de remesa recibida. Con el veto, en ninguno. Los 2,487 de remesa enviada siguen todos.

## No probado
- La app viva, el teléfono, voz real y frases de personas reales.
- Un solo autor escribió frases y veto, aunque el examen se selló antes.
- Las 276 filas salen de 138 formas, dos libros cada una: no son independientes.

## Aparcado para la casa
> **Pregunta 1.** Cuando la frase es de dinero recibido, el veto calla y contesta el motor, que a «¿cuánto cobré de remesa?» dice «entraron $0 en remesas» en un libro que sí recibió. ¿Quiere la casa que las manos reescriban también lo recibido, «¿Cuánto recibí de remesas este mes?», que el motor sí contesta, o esa cura es del Constructor?

## Trabajo que sigue
La corrida contra el banco de la casa y, si la casa lo aprueba, las manos de lo recibido.

## Sellos y reproducción
- Sello A (examen, reglas y juez): 09:05:58Z. Sello B (veto, material y pronóstico): 09:09:02Z. Una sola corrida, después.
- El juez es el de la mina de remesas, sin tocar: 98 de 98 contra mi juicio a mano.
```
R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"
$R --test veto.test.ts
VETA=. REJUICIO=1 $R ../taller/medir.ts
X12=<carpeta del ×12> $R x12.ts
```
Para repetir la corrida entera hacen falta las voces de la grande: `../taller/medir.ts` dice cómo.
