# Reglas · `tope-dia`
Escritas antes del examen y de la pieza. Motor **1.3.1085**. Hace falta `../lineas-2/hook.mjs`.

**El problema,** visto con los libros piloto y en `../ciego-11`:
- «¿Cuánto puedo gastar hoy?» → el motor contesta bien, con lo que queda del mes entre los días que faltan. **Pero el oído pequeño le pasa delante** y da lo que queda de todo el mes.
- «¿…esta semana?», «¿…mañana?» → el motor pide un importe.
- «¿…a la semana?», «¿…hasta el 28?», «¿…este fin de semana?» → da el tope **de hoy**.

1. **La cuenta es la del motor:** lo que queda del mes, con lo programado ya fuera (ley 22), entre los días que quedan, hoy incluido. La pieza solo la multiplica por los días que se piden.
2. **Hoy, al día, por día:** lo que contesta el motor, sin tocar.
3. **Esta semana:** de hoy al domingo (ley 15). **El fin de semana:** sábado y domingo, o lo que quede de ellos. **Mañana:** un día. **Hasta el 28:** de hoy a ese día, si es de este mes. **A la semana:** siete días. **Los próximos N días.**
4. **Si el tramo pasa a otro mes,** se cuentan solo los días de este, y se dice.
5. **Siempre se dice** cuánto es al día, cuánto queda del mes, y que es repartiendo por igual.
6. **Si no queda nada,** se dice cuánto falta, y no se da un tope.
7. No se tocan preguntas con un importe, con una cosa («en comida»), con una condición («sin tocar el alquiler»), con el día de cobro, ni lo que se gastó.

**Puerta, por idioma:** más bien que `../ha-subido`, 0 falsos, ninguna trampa cambia, nada guardado a peor.
