# Reglas · `oido-5`
El frente 3, el vigía, no pasó en `../dos-oidos-2` porque el oído no entendía la frase. Aquí se entrena de nuevo con el pedido 1 de Grok (`material/pedido-1.txt`, 4.800 frases sintéticas) y se mide el vigía otra vez. Motor: 1.3.1134.

## Qué cambia
1. **Un oído nuevo** (`pesos/`): 38 preguntas en vez de 31 familias. La clase la decide lo aprendido, sin palabras obligatorias por familia. Lo escrito a mano solo hace callar.
2. **El oído de `../oido-4` sigue detrás.** Habla si el nuevo calla. Si los dos hablan y se contradicen, no habla ninguno.
3. **El vigía es el mismo.** Cambia quién le dice qué se preguntó.

## Con qué se mide
Antes de mirar el pedido se apartó una de cada cinco frases (sello A). Nadie las ha visto ni han entrenado nada: 955. **Son de la misma mano que las que enseñan, así que este examen es fácil.** El que vale es el pedido 2, que solo tiene la casa.

| Brazo | Qué lleva |
|---|---|
| mudos | todos los oídos apagados: fija qué filas cuentan |
| antes | lo de `../dos-oidos-2`, con vigía |
| callado | lo de aquí, sin vigía |
| todo | lo de aquí, con vigía: lo que se propone |

**Secciones:** *a*, dentro; *d*, fuera; *t*, dentro pero con un tiempo que la pregunta llana no sabe decir, como «la semana pasada»: ahí lo correcto es que el oído calle. **Cuenta la fila de *a* en que, sin oídos, no sale lo de la pregunta llana y la llana sí se sabe.**

## Puertas, por idioma
**El oído** (*todo*):
1. Acierta al menos la mitad de lo que cuenta.
2. Acierta al menos 20 filas más que *antes*.
3. De lo que contesta el oído, a lo sumo una de cada diez es otra cosa.
4. Estropea a lo sumo 2 de las que ya salían bien.
5. Se mete a lo sumo en el 2 % de *d*.
6. Se mete a lo sumo en 2 de *t*.

**El vigía** (*todo* contra *callado*), igual que en `../dos-oidos-2`:
1. Corrige al menos un tercio de las filas en que *callado* contesta otra cosa.
2. Estropea a lo sumo 2.
3. De lo que cambia, a lo sumo el 10 % queda en otra cosa.
4. Fuera: sigue en el 2 % o menos.

Los topes en filas se redondean hacia abajo; el tercio, hacia arriba. Se corre una vez. El código y estas reglas se sellan (sello B) antes de abrir lo apartado.
