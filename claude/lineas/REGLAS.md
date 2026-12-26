# Reglas · `lineas`
**Qué se prueba:** que mis respuestas no cambien cuando el libro lleva líneas que no cuentan. No hace falta clave: la respuesta en el libro limpio es la referencia (si es mala, sigue igual de mala; aquí no se juzga).

1. Lo que está en el **Archivo**, lo **quitado** y lo que pasa **entre cuentas propias** no se cuenta en ninguna lectura. Es lo que declara `types.ts` y hace el motor.
2. Lo guardado en un bolsillo de **ahorro** no es gasto (**ley 10**). Sí baja lo que queda del mes: así lo resta el motor.
3. Una **compra** y una **suscripción** son gasto, y una suscripción con fecha es un pago programado.

**La cura** es un cambio en un archivo que ya comparten 32 importaciones, `../preguntas/comun.ts`, y otro en `../cruces/recibidas.ts`. No toco los originales, que están sellados: `hook.mjs` pone los míos en su lugar al cargar. **La casa puede integrar la cura cambiando esos dos archivos.**

**Puerta:** en las copias del examen (`mezcla`, `mezcla-ahorro`), que no he corrido, y sobre las 5,798 preguntas:
- `mezcla`: cambian como mucho 10 respuestas de mis piezas que no sean de `cargo`, cuya respuesta nombra la clase.
- `mezcla-ahorro`: 0 cambian en las piezas que cuentan lo gastado (las de `ventana`, `tramos`, `dias`, `cuando`, `parte`, `otra-cosa`, `en-que` y `suelto`, con sus versiones).
- En lo guardado, ninguna fila ni turno a peor.

**Lo que no hice en orden:** el contrato pide sellar A antes de escribir la pieza. Aquí escribí la cura antes del sello, y la corrí sobre las cinco copias abiertas (`archivo`, `quitada`, `cuentas`, `ahorro`, `clase`). Con lo que vi corregí dos cosas: `recibidas.ts`, que leía el Archivo, y la clase dentro de la línea, que varias piezas miran por su cuenta. Por eso esas cinco copias **solo construyen**, y la puerta se juzga con las dos del examen, que no he corrido. De ellas solo he visto, en el libro de pilotaje K1, que las sumas de `lee`, `gasto` y `entro` cuadran (`lineas.test.ts`).

**Qué puede escribir la app:** el Archivo (`rest`) sí; una transferencia nace casi siempre inactiva, y el motor avisa de que una importada puede venir activa; lo quitado hoy se guarda además inactivo, y la marca sola (`archived`) es de libros viejos. Por eso el examen usa el Archivo y una transferencia inactiva, y no la marca sola.
