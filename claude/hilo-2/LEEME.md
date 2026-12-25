# `hilo-2`: rehacer la pregunta entera

Cuando alguien sigue la charla con un trozo («¿y en enero?», «no, en café», «lo que gasté»), la pieza lo pone en su sitio dentro de la última pregunta entera, y esa pregunta es la que se contesta. Motor **1.3.1073**, la viva. No certifico mi trabajo.

**Pasa su puerta. Todavía no la propongo:** el examen nuevo sale **pleno**, y un pleno es sospechoso. Le falta otro más sucio, `../hilo-3`.

| Igual que la pregunta entera | Español | Inglés |
|---|---|---|
| **Nuevo**, turnos que siguen a otro: el motor solo | 63 de 145 | 64 de 143 |
| **con la pieza** | **145 de 145** | **143 de 143** |
| **Repaso** (ya visto), vueltas bien: el motor solo | 894 de 1,500 | 402 de 752 |
| **con la pieza** | **1,432** | **708** |
| falsas: el motor · con la pieza | 138 · **0** | 94 · **0** |

Buenas perdidas: ninguna. Falsas nuevas: ninguna. De 80 turnos que no son suyos («gracias», «gasté 40 en café», «¿y eso es mucho?») no toca ninguno.

**Con todas mis piezas detrás** (`charla.ts`, manera «todo») las cuentas del repaso son las mismas, y deja de pasar lo de `../hilo`: allí mis piezas estropeaban 109 vueltas buenas; aquí, ninguna. Un turno que sigue a otro y la pieza no entiende va al motor, nunca a las demás piezas.

## Por qué el pleno es sospechoso
- El examen lo escribí yo, y ya sabía cómo iba a ser la pieza. Sus frases son limpias: con tildes, con signos y de una sola forma.
- La pregunta rehecha sale palabra por palabra igual que la entera en 288 de 296 turnos. Por eso contestan lo mismo.
- 32 turnos no distinguen: la entera contesta igual que la anterior. No cuentan en la tabla.
- En el repaso, el pleno lo es casi: de los 88 que quedan, 48 son «¿cuál de los dos fue más?». La pieza acierta, pero nombra también la otra cifra y el juez de entonces no lo admite. Los otros 40 son «a ver» y «uh huh».

## Lo que encontré en mis otras piezas
**`historia` rompe un dictado.** A «gasté en café» el motor pregunta cuánto, para anotarlo. La fila contesta «este mes gastaste C$574 en Café», y el «40» que viene después se pierde. Son 8 conversaciones de 8. Va en carpeta propia.

## Pronóstico
1. 80 % o más: **acierto**. El motor solo, entre 35 y 50 %: 43 y 45, **acierto**.
2. «=»: **acierto**, 0.
3. Fallos en «¿y con {K}?» o en la meta: **fallo**, no hubo.
4. **Acierto.**

## Lo que no hace, a propósito
- No rehace nada si Faro acaba de preguntar algo, ni si se corrige un gasto recién dictado.
- No pone un periodo donde el motor no lo mira: «¿cuánto tengo ahorrado?» → «¿y el mes pasado?», «¿ya pagué el agua?» → «¿y en enero?». Ahí el motor contesta por hoy aunque se le pregunte entera.
- Una palabra suelta («café») no es suya: ley 17.
- Lo que contesta es lo que contesta el motor a la entera. Si la entera está mal, sigue mal.

## Aparcado
«¿Y en enero?» detrás de «mayo de 2026»: tomo enero de **2026**, el mismo año, y la respuesta lo nombra. ¿O el enero último?

```
EX=nuevo PARTE=0 PARTES=16 TROZOS=/tmp $N corre.ts     # de 0 a 15, en un árbol de la 1.3.1073; EX=repaso, el otro
EX=nuevo REPITE=1 PARTES=16 TROZOS=/tmp $N corre.ts
V=1.3.1073 CUENTA=1 $N corre.ts; python3 juicio.py 1.3.1073 [ver hilo]
```
