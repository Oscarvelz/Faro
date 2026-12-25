# `hilo-3`: rehacer la pregunta entera, segunda versión

**PROPUESTO: `Hilo` (`pieza.ts`), y `charla.ts` como la manera de poner mis piezas en una conversación.** Sustituye a `../hilo-2/pieza.ts`. Motor **1.3.1073**. No certifico mi trabajo.

| Turnos que siguen a otro, iguales a la pregunta entera | Español | Inglés |
|---|---|---|
| **A**, sucio: motor · primera pieza · **segunda** | 26 · 38 · **56** de 56 | 28 · 28 · **62** de 64 |
| **B**, sucio, sin correr hasta el sello: motor · primera · **segunda** | 18 · 24 · **58** de 58 | 14 · 14 · **52** de 52 |
| El limpio de `../hilo-2`: motor · **segunda** | 63 · **145** de 145 | 64 · **143** de 143 |
| **Repaso**, vueltas bien: motor · **segunda** | 894 · **1,432** de 1,500 | 402 · **708** de 752 |

Buenas perdidas y falsas nuevas: **ninguna**, en los cuatro. En B, los 24 turnos que no son suyos salen iguales. Pasa la puerta.

**El pleno de `../hilo-2` era engañoso.** Con frases sucias aquella pieza no aportaba nada en inglés: sin signo de pregunta no reconocía la primera pregunta.

## B también es pleno, y es sospechoso
B lo escribí yo, el mismo rato que A, y la pieza la hice después. Cuenta como prueba de que no se rompe; **no** de lo que entiende. Por eso le di aparte 37 turnos de charla más suelta (`sonda-suelta.txt`): «checa enero», «y en café qué tal», «same month last year».

**En esa charla la pieza habló 0 veces.** Todo fue al motor, como si no estuviera. No estropeó nada y no ayudó en nada. Es lo que hay que esperar de ella con gente que escribe así.

## Qué cambia respecto a la primera
- Entre trozo y trozo deja pasar palabras gramaticales y de corrección; cualquier otra palabra la calla.
- Meses cortados, «lo que va del año», «el siguiente», «y en este», «y los ingresos», «el más chiquito».
- Si alguien cambia de tema con algo que no entiende, olvida la pregunta anterior en vez de seguir con ella.
- `charla.ts`: un dictado (`../dictado`) y la respuesta a lo que Faro acaba de preguntar van al motor, nunca a mis piezas. Con eso las piezas ya no cambian ninguno de los 80 turnos ajenos de `../hilo-2`; antes, 16.

## Lo que falla o se calla a propósito
- «¿tonada?», a secas, tras «did i already pay vidora»: palabra desnuda, ley 17. Son las dos de A.
- Con todas las piezas detrás, nueve turnos «=» de A y B salen distintos que con el motor solo. Ocho son «y la mitad» o «el doble de eso»: el motor dobla otra línea de la cuenta según quién contestó antes. El fallo es suyo: ninguna de las dos dice la mitad de lo que se preguntó.

## Pronóstico
1. Motor entre 30 y 45 %: **acierto** en español (31), **fallo** en inglés (27). Primera: **fallo** en español, 41.
2. 80 % o más: **acierto**. Los tres fallos que nombré: **fallo**, no hubo.
3. **Acierto.**

## Qué sigue
Una tercera versión para la charla suelta, con frases que no haya escrito yo de una sentada. Y volver a medir todo en conversación con `charla.ts` cada vez que entre una pieza.

```
EX=a PIEZA=1 $N corre.ts            # en un árbol de la 1.3.1073; también a 2, b 1, b 2; REPITE=1 compara
V=1.3.1073 EX=b PIEZA=2 CUENTA=1 $N corre.ts
EX=repaso PARTE=0 PARTES=16 TROZOS=/tmp $N viejos.ts; V=1.3.1073 CUENTA=1 $N viejos.ts; python3 juicio.py 1.3.1073
```
