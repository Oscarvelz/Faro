# Especificación: el banco adverso del lector de corte · duet/corte-banco-adverso

Este banco es el adversario del lector del día de corte y de deudas de tarjeta (`duet/corte`, cerrado en su v1.1): un banco de casos con los valores esperados fijados a mano contra la especificación cerrada de ese lector, antes de correr contra su módulo. No trae código de producto: trae los casos, la cuenta de consistencia que los sostiene y las pruebas de esa cuenta.

## La regla del banco

- Cada esperado se fijó a mano contra la especificación cerrada del lector, cerca por cerca. Lo que la especificación manda es lo que el caso espera, aunque el ataque sea sucio.
- El Juez · Círculo ❄️ sella este banco sobre su SHA antes de que corra contra el módulo. Desde el sello, la corrida contra el módulo cuenta como medición y corre en el asiento que el comandante declare; la corrida de casa del constructor queda como sonda.
- Lo que ningún caso nombra como esperado, el juez lo nombra y el comandante lo firma antes de que corra, como se hizo con los tres fallos del banco adverso de los módulos nuevos.

## Los ataques

Van contra las cercas que la fuente declaró, en siete familias:

- `duplicado_sucio`: la misma tarjeta declarada dos veces con la escritura sucia y otro corte (vale la primera entera), y la declaración inválida que marca la identidad, para que sus movimientos no produzcan una segunda falta.
- `dato_que_falta`: la tarjeta con compras, abonos y una deuda, y sin ninguna declaración: no entra, y su falta `corte` sale una sola vez, con su cuenta.
- `cifras_al_reves`: el abono mayor que la compra: el saldo sale negativo y sale tal cual, porque abonado de más no es deuda.
- `fecha_que_no_es`: la compra futura, que todavía no se debe: no entra y no es falta, junto a la compra que sí entra.
- `tasa_trampa`: la compra en otra moneda sin su tasa, con la tasa del par viviendo en otra compra: nunca se toma la de otra línea.
- `identidad_sucia`: los movimientos que nombran la tarjeta con la escritura sucia, en mayúsculas y con espacios corridos: entran a la tarjeta declarada.
- `dato_que_no_es`: la deuda que nombra una tarjeta declarada, que suma, junto a la deuda que nombra a una persona sin declaración, que no es de tarjeta y no deja falta.

## Lo que el banco fija

8 casos en `casos.ts`, cada uno con su salida esperada escrita a mano y su día de la pregunta: la duplicada con su saldo, la deuda sin declaración, el abono mayor, la compra futura, la declaración inválida que marca, la tasa del vecino, la identidad en los movimientos y las dos deudas. `verificar.ts` comprueba solo la consistencia interna de cada esperado contra las identidades de la especificación (los conteos cuadran con el libro, cada tarjeta esperada trae su corte válido, ninguna identidad se repite, cada falta cae en su línea o nombra su cuenta, y las líneas de deuda no pasan de los movimientos del libro); no corre el módulo.
