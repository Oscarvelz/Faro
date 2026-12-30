# `desglose-7` · por qué cayó `oido-7` en el desempate
**El veredicto no cambia: `oido-7` no pasa.** Se mete en lo de fuera 8 veces, con tope de 5, y eso no depende de la explicación de abajo. Aquí está lo que se puede saber sin ver las frases.

## Lo que sale de los números de la casa
Sin vigía, el oído solo habla cuando el motor calla. En el desempate, en español, cuentan 215 y el motor da otra respuesta en 122. Al oído le quedaban 93, y la puerta 1 pedía 108. **Esa puerta no la podía pasar ningún oído.** Aun así, de esas 93 solo acertó 14.

## Lo que probé con frases mías, no con las del examen
- **A menudo el motor contesta bien y la clave lo cuenta como fallo.** A «¿cuánto gasté con la tarjeta azul este mes?» responde que el libro no anota el medio de pago. La clave de la casa pide ahí el total del mes. No sé cuántas filas son así.
- **Otras veces el motor falla de verdad,** porque se salta media pregunta:
  - «how much did I spend with my blue card this month?» → el total del mes.
  - «¿cuánto le transferí a mi hermana el mes pasado?» → el total del mes.
  - «¿cuál es el pago mínimo de la tarjeta?» → el próximo recibo, el de internet.
- **El oído falla en lo más corriente.** En lo apartado de Grok, sin vigía, acierta 91 de 239 en español, pero en «cuánto gasté» 0 de 6 y en «cuánto entró» 3 de 8.

## El hueco de mis exámenes
Reparten las filas casi por igual entre 41 clases. En el desempate, casi la mitad de las del libro son «cuánto gasté» (148 de 316). Y solo 2 de las 656 filas que cuentan en mis dos exámenes nombran una tarjeta o cuenta. **Medía bien lo raro y casi nada lo corriente.**

## Para la casa
`desglosa.ts` lee lo que `examina.sh` dejó en `oido-7/corrida/` y `oido-7/examen/`, sin correr nada de nuevo. Solo da números, por idioma y por clase. Desde esta carpeta:

`P=<nombre> node --import ../dos-oidos-2/hook.mjs --import ../dos-oidos-2/oidos.mjs --experimental-strip-types --no-warnings desglosa.ts`

La cifra que más importa es «de esas, con franqueza»: cuántas de las 122 son el motor diciendo que no lo tiene. Es una cuenta por palabras, aproximada.

## Un fallo mío, sin arreglar
`../oido-7/examen/armar.ts` se rompe con la etiqueta `noSeSabe`, como vio la casa. Está dentro de una carpeta sellada, así que no lo toco; el próximo corredor tiene que llevarlo resuelto.
