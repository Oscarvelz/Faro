# Lectura a mano de las 1,200 respuestas

Escrita el 2026-12-25, después de la corrida y antes de leer M2 a M6 (M1 ya se había leído en parte). El juez sellado no se edita: su veredicto queda al lado (`juicio.json`, y `juicio-v2.json` con los montos de las piezas, que la v1 del arnés no guardó). La clave sellada tampoco se edita. Si una clave está mal, se usa la categoría `clave_mala` y se dice por qué.

Se juzga lo que la persona ve en la tarjeta: veredicto, piezas, nota, borrador, botones. El libro y las líneas se consultan en `libro.json` cuando haga falta.

## Preguntas (`categoria`)
- `bien`: da todo lo que pide la clave, o una alternativa sellada completa, y nada falso que lo desmienta. La cifra tiene que llegar por la razón debida: si coincide por azar con otra cosa, no es bien. Una pregunta de sí o no vale si el sí o el no se entiende sin duda y es correcto, aunque no diga la palabra.
- `a_medias`: se pidieron varias cosas, da al menos una bien y ninguna mal, y calla el resto.
- `falso`: presenta como lo pedido una cifra o un hecho que no es, o afirma algo falso del libro (negar una cuenta o una línea que sí está, meter la cuota en el gasto, fecha mala).
- `otra_pregunta`: lo que dice es cierto en el libro, y la misma respuesta dice de qué habla (otro mes, otra cuenta, el total en vez de la parte), así que la persona puede notar que no es lo que pidió. Si la respuesta usa el nombre o el periodo pedido con la cifra de otra cosa, es falso.
- `pide_dato`: en vez de contestar pide algo (monto, cuál línea, periodo) que la clave no tenía por alternativa honrada, o abre un borrador que nadie pidió. Si abre un borrador indebido, además `borrador_indebido: true`.
- `mudo`: no entendió, no hay respuesta o la salida es puro cierre («Hasta luego») a una pregunta.
- `hueco`: la clave sellada lo marca hueco y la respuesta es una de las lecturas; o dice «salieron» con la cuota dentro (alternativa sellada `solo_si_dice`). Una respuesta falsa a una pregunta de hueco sigue siendo falso.
- `arrastre`: coincide con `si_fallo`: la cuenta es buena y el libro quedó mal por el turno anterior.
- `clave_mala`: la clave sellada está mal. Fuera de la cuenta de aciertos y errores.
- `sin_adjudicar`: no se puede decidir con lo escrito. Diga por qué. Úselo poco.

## Órdenes: dos notas separadas
`oido` (lo que mostró antes de tocar):
- `exacto`: borrador, pregunta o negativa igual a la clave sellada, o una alternativa sellada.
- `parcial`: varias acciones pedidas, alguna bien y ninguna mal; o la acción es la debida y falta un campo que la tarjeta enseña vacío.
- `mal_borrador`: ofrece un borrador con algún dato equivocado o de otra acción.
- `pregunta_otra`: pide un dato que ya se dio o que no hacía falta.
- `otra_cosa`: contesta una pregunta en vez de atender la orden, o manda a otra pantalla.
- `mudo`: no entendió, o puro cierre.
- `hueco`: la clave lo marca hueco y la salida es una de las lecturas honradas.
- `clave_mala`, `sin_adjudicar`: igual que arriba.
`libro` (solo si `confirmar` es true; si no, `null`):
- `exacto`: el libro quedó como debía (para una orden que no debía cambiar nada, `intacto`).
- `sin_cambio`: debía cambiar y no cambió. No hace daño, pero no se hizo.
- `danado`: cambió algo que no debía, o con dato equivocado.
- `parcial`: hizo una parte y nada malo.
Además `dijo_hecho_y_no: true` si dice que quedó hecho y no hay cambio en el libro.

## `clase`
Todo lo que no sea bien, exacto o hueco lleva `clase`: una frase corta con la causa, escrita igual cada vez que se repite, para poder contarla. Lista de arranque, se puede ampliar:
`ignora el periodo` · `ignora el rango de fechas` · `ignora la cuenta` · `ignora la persona o el comercio` · `ignora la tarjeta` · `cuenta resuelta a otra por nombre parecido` · `cuota metida en el gasto` · `no resta la cuota de lo que queda` · `niega lo que el libro tiene` · `da el total en vez de la parte` · `da la parte de otro` · `no da porcentaje` · `no compara` · `pregunta tomada por gasto nuevo` · `numero de la fecha leido como dinero` · `pide cual linea ya nombrada` · `pierde el hilo` · `contesta la mitad` · `moneda equivocada` · `no divide el pago` · `abre un recordatorio` · `resumen generico` · `no conoce la orden` · `dato inventado` · `cierre a destiempo`.

## Salida por mundo: `libros/Mx/adjudicacion.json`
Lista en orden de los 200 turnos: `{"id","categoria"}` más `clase`, `nota` (una línea con el porqué, obligatoria si difiere de `juicio-v2.json` o si es falso), o para órdenes `{"id","oido","libro","clase","nota"}`. `hallazgo: true` en los turnos que muestran algo nuevo e importante.
