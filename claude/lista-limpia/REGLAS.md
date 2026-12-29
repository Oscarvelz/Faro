# Reglas · `lista-limpia`
Escritas antes del examen nuevo. El oído (`pesos/limpia/`) queda congelado con este sello: **no se vuelve a entrenar por lo que se vea.**

**Qué se decide:** si el oído pequeño de `../oido-3` y `../oido-4` puede cambiar su lista de palabras y frecuencias de wordfreq (CC BY-SA 4.0) por otra con licencia MIT, sin perder. No se decide si el oído entra en la app, ni si cumple el tope del 2 % de fuera, que el viejo ya no cumplía.

**Qué se corrige:** la prueba anterior leyó las probabilidades de `lexeme_prob` como logaritmos en base 10. Son naturales: con e^p suman 1. Aquí se usa e^p, y `entrena.py` comprueba la suma antes de seguir.

**Los oídos:** *viejo*, los pesos de `../oido-3` tal cual; *limpio*, los de `pesos/limpia/`; *control*, la lista vieja con el material de hoy, que solo mide cuánto mueve reentrenar. El control no se sube, porque lleva wordfreq; `entrena.py … control` lo rehace. Delante de los tres, los mismos frenos de `../oido-4`.

**El examen,** escrito después de este sello. Lo de dentro se escribe por familias, y la clave es la pregunta llana, como en `../oido-4`. **Cuenta solo lo que `../regresos-2` calla y se sabe contestar a la llana. Eso se comprueba sin encender ningún oído, y tienen que ser 100 o más por idioma;** si faltan, se añaden frases antes de sellar el examen. De fuera, 150 por idioma. Ninguna frase del examen puede estar en el material.

**Motor:** la versión viva de hoy. El examen de `../oido-4` se repite como comprobación secundaria; ya guió demasiadas corridas para decidir.

**Puerta, por idioma.** El margen de 2 filas es el que decidió Oscar el 2026-12-29:
1. Dentro, bien: el limpio, no más de 2 filas por debajo del viejo.
2. Dentro, contesta otra cosa: el limpio, no más de 2 filas por encima del viejo.
3. Fuera, contesta: el limpio, no más de 2 filas por encima del viejo.
4. **El examen tiene que servir:** el viejo acierta al menos el 30 % de lo de dentro. Así, un oído que callara siempre no pasaría.

Se corre una vez. Se enseñan todas las filas en que los dos difieren. Si el control se aparta del viejo más que el limpio, se dice.
