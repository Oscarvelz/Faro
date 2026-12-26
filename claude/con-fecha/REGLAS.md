# Reglas · `con-fecha`: gastar o pagar algo en una fecha
Escritas antes que la pieza. Motor **1.3.1076**. Vocabulario y formas sellados antes que el examen (A0).

**Por qué.** A «si gasto 80 el 5 de marzo, ¿cuánto me queda?» el motor resta **$85: suma el día a la cantidad**. A «if I pay the rent on February 25…» resta $25. Y a «si pago el alquiler, ¿cuánto me queda?» dice que ese precio no está en el libro, cuando está programado. Mi pieza `../hipotetico` repite lo mismo, porque le pasa la frase al motor.

**Cuatro clases**
| Clase | Ejemplo | Bueno es |
|---|---|---|
| `cerca` | una cantidad, este mes | lo que queda al cierre con lo programado ya descontado, menos la cantidad (ley 22) |
| `lejos` | una cantidad, el mes que viene | decir que este mes no cambia y con cuánto cierra; y lo que quedaría al pagarlo, tras lo programado hasta ese día, sin contar lo que entre |
| `pago` | un pago ya programado, este mes | decir que ya está descontado, y con cuánto cierra el mes |
| `mueve` | ese pago, el mes que viene | el cierre de este mes con ese dinero dentro |

Si no alcanza, se dice. Descontar solo ese gasto y no lo demás programado es «otra pregunta».

**Examen:** por idioma, 30 preguntas y 16 que **no deben cambiar** (sin fecha, en pasado, ingresos, cada semana, ahorrar, enviar, «si no pago»). La verdad sale de los hechos (`verdad.ts`), sin el motor. No pasaré ninguna frase del examen por la pieza antes de la corrida.

**Puerta, por idioma:** más aciertos que el motor y que `../porvenir/junto.ts`; 0 falsos en lo que toca, o declarados con la suma a la vista; de las 16, 0 cambios que no sean a mejor; lo guardado, ninguna a peor.
