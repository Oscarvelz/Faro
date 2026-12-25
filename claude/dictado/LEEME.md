# `dictado`: que ninguna pieza rompa un gasto a medio dictar

**PROPUESTO: el veto `veta` (`pieza.ts`), delante de todas mis piezas.** A «gasté en café» el motor pregunta cuánto, para anotarlo. `historia` contestaba lo gastado este mes, y el gasto no se anotaba. Peor: a «pagué el internet», «este mes gastaste C$0 en Internet». Motor **1.3.1073**. No certifico mi trabajo.

| Dictados que el motor empieza a anotar | Español, 70 | Inglés, 76 |
|---|---|---|
| rotos por mis piezas, como estaban | **26** | **20** |
| con el veto | **0** | **0** |
| Preguntas parecidas que cambian, de 32 | 0 | 0 |

**Las 14,104 filas de `../conjunto3`: no cambia ninguna.** El fallo no se veía allí porque ningún examen mío dictaba a medias.

La frase es del motor si no lleva signo de pregunta, empieza por un verbo de dinero en pasado y en primera persona (o «me pagaron»), no pide una cuenta («divídelo entre 3») y el motor ya la está anotando.

## Es un pleno, y es sospechoso
- El veto es una **lista de verbos**, y los del examen los elegí yo. «Eché gasolina» o «se me fueron 40 en café» no están. Las piezas de lista cerrada se me han caído otras veces con el segundo examen.
- Lo que la salva: solo quita la palabra a una pieza cuando el motor ya está anotando. Equivocarse deja lo que haría el motor solo.
- 14 dictados no cuentan: el motor no los anota («guardé en la meta»).

## Pronóstico
1. Rotos entre 10 y 40, casi todos de `historia`: **fallo por poco**, 46; todos de `historia`. 2. y 3. **Acierto.**

## Lo que salió mal
Una frase sellada tiene una errata mía: «abroné», por «aboné». Se queda.

```
$N corre.ts   # en un árbol de la 1.3.1073; REPITE=1 compara
V=1.3.1073 VER=1 $N corre.ts; VIEJAS=1 $N corre.ts
```
