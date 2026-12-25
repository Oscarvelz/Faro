# `metas-3`: la mano que decide por el verbo. Acierta mucho más, pero no pasa por dos filas viejas

Motor **1.3.1071**, la que vive; en la 1.3.1060, las mismas cuentas. No certifico mi trabajo.

Tercer examen: 48 preguntas nuevas de dentro y 24 de fuera por idioma, estas casi todas con el verbo cambiado (gastar, mandar, donar, cobrar, sacar).

| | español: bien / falso | inglés: bien / falso |
|---|---|---|
| El motor solo | 4 / 18 | 8 / 18 |
| La fila entera | 4 / 18 | 8 / 18 |
| La v1 de `../metas`, delante | 32 / 10 | 36 / 10 |
| **La v3, delante** | **44 / 4** | **40 / 8** |
| Fuera: se mete la v1 | 5 de 24 | 6 de 24 |
| **Fuera: se mete la v3** | **0 de 24** | **0 de 24** |

Los falsos que quedan son del motor, en frases que la mano calla: las 84 que toma salen bien.

## Por qué no se propone
La regla 3 pedía no estropear **ninguna** buena de los exámenes viejos, y estropea **dos**: la misma frase de `../contrafactual` en dos libros, «how much will I have saved in a year putting in 60 each month?». Salta «will I have» como si fuera auxiliar, ve «saved» y lee $60 como la meta. Es justo el error del motor, al revés. **NO PROPUESTA.** Va arreglada, con examen nuevo, en `../metas-4`.

## Los exámenes viejos
| | español | inglés |
|---|---|---|
| Filas de dentro que alguna de las dos toma | 104 | 101 |
| Bien con la fila sola | 17 | 21 |
| Bien con la v1 / la v3 delante | 89 / 88 | 90 / 89 |
| De fuera: se mete la v1 / la v3 | 3 / 0 | 3 / 0 |

La v3 deja pasar las seis de fuera que tumbaron a la v1 en `../metas-2`.

## Cómo decide
Busca lo que se pregunta por mes. Si es un verbo de guardar, vale. Si es otro cualquiera, calla **sin tener que conocerlo**. Si no hay verbo («¿cuánto al mes?»), manda el verbo que lleva el monto, y ha de ser querer, necesitar, juntar o llegar, en primera persona.

## Lo que calla
- **Dentro: 2 frases en español y 4 en inglés**, en dos libros cada una: «quiero **ver** M en mi cuenta», «echando a la hucha… para **sacar** M», «I'd **rather** save… debt», «how much **2** save», «what monthly amount do I save **to buy**…», «how big do my monthly savings have to be».
- **De los exámenes viejos** calla algunas que la v1 tomaba, casi todas con el orden cambiado («cada mes, ¿cuánto guardo…?») o sin verbo («what monthly amount gets me to…»).
- En su propio material falla una de las frases de `../metas`: «I'm 7k dollars short for November».

## Aviso
Frases, mano y juez son míos. El pleno de las 84 se declara sospechoso, aunque sea ya el segundo examen que la idea aguanta sin un falso suyo.

```
QUE=examen PARTE=0 PARTES=4 TROZOS=/tmp $N corre.ts   # y 1, 2, 3; QUE=ajenas para los viejos
QUE=examen REPITE=1 PARTES=4 TROZOS=/tmp $N corre.ts
V=1.3.1071 QUE=examen VER=1 $N corre.ts
```
