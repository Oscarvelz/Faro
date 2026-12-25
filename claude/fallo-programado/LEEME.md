# El fallo de lo programado, hecho pieza

El fallo de la casa: **lo programado se resta siempre y la respuesta lo nombra.** Aquí la pieza de factibilidad lo cumple sin esperar la cura del motor. La carpeta `../mina-factibilidad` queda intacta. Medido contra main 1.3.1060. No certifico mi trabajo.

## Veredicto
`conPrograma()` en `programado.ts`: 272 de 272 filas bien. Las juntas, tal como las entregué, daban 68, con **60 «sí» falsos**.

| Zona | filas | antes: bien | antes: «sí» falso | con el fallo: bien |
|---|---|---|---|---|
| Cabe | 80 | 20 | 0 | 80 |
| **Trampa:** cabe solo si se olvida lo programado | 80 | 20 | **60** | 80 |
| No cabe | 112 | 28 | 0 | 112 |

- **Cómo:** cambia la pregunta que se le hace al motor. «¿Puedo gastar X?» pasa a «¿Puedo con un gasto de X?», y en inglés a «I want to spend X, can I?». El motor contesta «lo programado del mes te deja en…».
- **Costo:** 918 bytes más sobre las juntas.

## Lo que el fallo destapó
**Con el día dicho también había un «sí» falso.** «¿Puedo pagar 12824 el día 20?», con C$2,150 que vencen el 28, dice «Sí»: el motor solo resta lo que vence hasta ese día. La cura del motor tiene que cubrir las dos formas.

## Lo que cuesta
**Con día dicho, la respuesta ya no lo nombra:** habla del cierre del mes. En los dos exámenes de factibilidad, las 45 filas con día pasan de «bien» a «deja caer el día» con el juez de allí. Las 184 sin día siguen bien. Cuando el motor esté curado, conviene volver a la forma con día.

**No se le puede pasar el día en inglés:** «I want to spend 750 on the 20th, can I?» suma 750 y 20, y calcula con $770. Es otra especie de su lector de montos.

## Límites
- Examen de aritmética, no de lenguaje: ocho formas que las juntas ya entendían, seis libros, un pago programado en cada uno.
- Sin medir: varios pagos programados, tarjetas, cuotas de préstamo, e ingresos programados.
- El aviso que contesta el motor no es la frase del fallo («contando los pagos que te faltan salir este mes»), sino la suya. Cambiarla es cosa del motor.
- Sello antes de correr: `SELLO-A.txt`, commit `b5cd0a06`. El pronóstico decía 97 % o más, y sin «sí» falsos en la trampa.

```
$R --test fallo.test.ts     # 5 pruebas
$R medir.ts                 # la corrida entera (VUELVE=1 solo juzga)
$R viejos.ts                # los dos exámenes de factibilidad con la forma nueva
```
`$R` es el mismo de `../mina-remesas/LEEME.md`, desde esta carpeta.
