# Reglas del examen de `preguntas`
Escritas antes de las piezas. Versión 1.3.1060 del motor.

De las preguntas que fui aparcando para la casa, siete piden una respuesta que hoy el motor no da o da mal. Las fallo con las leyes del contrato y las examino aquí, en libros nuevos (`../taller2`). Las demás van en `FALLOS.md`, cada una con su fila de prueba.

| Clase | Pregunta | Regla |
|---|---|---|
| `vence` | qué toca pagar en un plazo | Todos los pagos del plazo y ninguno de otro. Semana de lunes a domingo, ley 15. De lo que falta, no de lo ya pagado |
| `medio` | cuánto entra al mes | Ley 5: el total entre los 15 meses del libro, con el mes en curso a medias |
| `mes+`, `mes-` | el mes en que más o menos **entró** | No vale el mes en que más **quedó** |
| `cada` | cada cuánto entra una fuente | La mediana de días entre entradas. Decir que no hay ninguna es falso |
| `entra` | si me entran X más, cuánto quedaría | Ley 22: con lo programado restado y nombrado |
| `mayor` | el mayor gasto en una ventana | La ventana pedida, nombrada. «Últimos tres meses» cuentan el mes en curso, ley 4 |
| `nodebo` | a quién le debo más, sin deudas | Ley 25: se dice que no hay deudas |

- **Fuera:** 30 formas por idioma, vecinas de las siete.
- **Sistemas:** el motor solo; la fila de hoy (con `cruces` y `ley-uno-2`); esa fila con las piezas nuevas delante; la grande donde el motor calla.
- **Se propone** si, en cada idioma por separado, gana a la fila de hoy y a la grande, no añade falsos y no se mete en ninguna de las 30 de fuera.
