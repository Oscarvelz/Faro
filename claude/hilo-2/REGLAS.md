# Reglas · `hilo-2`: rehacer la pregunta entera
Escritas antes que la pieza. Motor: 1.3.1073, la viva.

- **De dónde viene:** en `../hilo`, la misma pregunta dicha entera acierta las 1,940 veces de 1,940; dicha a medias dentro de la charla, 1,168.
- **Qué hará la pieza:** cuando el turno solo trae un trozo («¿y en enero?», «no, en café»), lo pone en el sitio del mismo tipo de la última pregunta entera, y esa pregunta es la que se contesta. No escribe cifras, salvo en «¿cuál fue más?», «la diferencia» y «súmalos», que salen de las dos respuestas anteriores del motor.
- **Cuándo calla:** si sobra una sola palabra que no es un trozo; si Faro acaba de preguntar algo; si se corrige lo que se acaba de dictar.
- **Dónde se mide:** en conversación, con y sin las demás piezas propuestas (`../conjunto3/junto.ts`) detrás.

## Exámenes
1. **Nuevo, de esta carpeta:** 128 conversaciones, 544 turnos, con todo lo que contestan mis piezas y no solo «cuánto gasté». Se juzga contra la pregunta entera y suelta, contestada de la misma manera (con o sin piezas).
2. **El de `../asesor-libro-nuevo`,** 2,252 vueltas. **Ya lo he visto fallo a fallo:** es de repaso, no prueba nada por sí solo.

## Puerta, por idioma; gobierna la peor
1. Nuevo: entre los turnos que dependen de lo anterior y se pueden comparar, «igual» sube 20 puntos o más sobre el motor solo.
2. Nuevo: de los turnos «=», cambian 2 % o menos.
3. Repaso: pierde 1 % o menos de las vueltas que el motor tenía bien, y ninguna falsa nueva sin declarar.
