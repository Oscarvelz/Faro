# Reglas · `cada-o-todo-2`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema:** Faro pregunta «¿$30 es el precio de cada galón o de todo?». `../cada-o-todo` entiende la respuesta en español, 24 de 24 en su examen, y en inglés se queda mudo en 5 de 24: «for each gallon», «it's by the kilo, per kilo», «for everything», «for the two dozen together», «sorry, it's 25 per gallon». Las respuestas largas, como las que daría alguien hablando, no las ha visto en ningún idioma.

**Cómo:** no por moldes de la frase entera, sino por señales. Se quitan las palabras que no dicen nada, y lo que queda tiene que ser una señal de *cada una*, una señal de *todo*, o ninguna, y como mucho una cifra.

1. Solo actúa en el turno siguiente a esa pregunta, o a «¿cuánto sería en total?», y solo si `../cada-o-todo` no lo entiende.
2. **Señales de cada una:** «cada», «por» o «el» y la medida de la compra, «uno solo», «la unidad», «each», «per», «every», «apiece», «by the» y la medida, «a» y la medida.
3. **Señales de todo:** «todo», «total», «junto», «los» y la cantidad, «entre todos», «all», «everything», «together», «altogether», «whole», «the» y la cantidad.
4. **Las dos a la vez, o ninguna:** no se toca. Una negación delante de una señal («no es de cada uno, es de todo», «not each, all of it») cuenta como la otra.
5. **Con otra cifra** vale la nueva. Con dos cifras que no sean la cantidad, no se toca.
6. **Si es una pregunta,** o queda una palabra que no se conoce, no se toca. Tampoco si dice que gastó, que pagó o que debe.
7. La medida de la respuesta tiene que ser la de la compra: a «4 galones», «por litro» no se toca.

**Examen:** 26 conversaciones por idioma con clave (10 de cada una, 10 de todo, 6 con otra cifra) y 14 trampas. Frases mías escritas después de este sello.

**Puerta, por idioma:** más bien que lo de hoy (`../las-tres`) y al menos 20 de 26; 0 falsos; ninguna trampa cambia; 0 turnos guardados a peor; el examen de `../cada-o-todo` no pierde ninguna.
