# Reglas · `porvenir-2`: lo que falta por pagar de un recibo, y maneras más sueltas de preguntar por lo que viene
Escritas antes que la pieza. Motor **1.3.1076**. Vocabulario, maneras equivalentes y formas sellados antes que el examen (A0).

**Por qué.** `../porvenir` no lee un pago nombrado ni «what needs to be paid», «¿cuánto suman los pagos de marzo a mayo?» o «la próxima semana». A «¿cuánto queda por pagar del internet?» el motor contesta «gastaste $0 en Internet», y `../frenos-2` calló la única pieza que daba la cifra.

| Clase | Bueno es |
|---|---|
| `resto` | si el pago de este mes no ha salido: su nombre, su monto y su fecha. Si ya salió: decirlo, con la fecha en que salió |
| `nombrado` | el nombre y la suma de lo que toca de ese pago en el período, sin los demás |
| `sueltas` | lo mismo que en `../porvenir`, con su juez |

La semana va de lunes a domingo (ley 15). Repetir los pagos mensuales en los meses que vienen sigue siendo la pregunta 15, aparcada: la respuesta lo dice.

**Examen:** por idioma, 8 `resto`, 7 `nombrado`, 15 `sueltas` y 18 que **no deben cambiar** (lo ya pagado, lo cobrado, el resto del mes, cuánto debo, permisos, medias). La verdad sale de los hechos (`verdad.ts`), sin el motor. No pasaré ninguna frase del examen por la pieza antes de la corrida.

**Puerta, por idioma:** más aciertos que el motor y que `../frenos-2/junto.ts`; 0 falsos en lo que toca, o declarados; de las 18, 0 cambios que no sean a mejor; lo guardado, ninguna a peor.
