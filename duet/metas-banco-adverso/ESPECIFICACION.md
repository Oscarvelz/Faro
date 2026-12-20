# Especificación: el banco adverso del lector de metas · duet/metas-banco-adverso

Este banco es el adversario del lector de metas (`duet/metas`, cerrado en su v1.1): un banco de casos con los valores esperados fijados a mano contra la especificación cerrada de ese lector, antes de correr contra su módulo. No trae código de producto: trae los casos, la cuenta de consistencia que los sostiene y las pruebas de esa cuenta.

## La regla del banco

- Cada esperado se fijó a mano contra la especificación cerrada del lector, cerca por cerca. Lo que la especificación manda es lo que el caso espera, aunque el ataque sea sucio.
- El Juez · Círculo ❄️ sella este banco sobre su SHA antes de que corra contra el módulo. Desde el sello, la corrida contra el módulo cuenta como medición y corre en el asiento que el comandante declare; la corrida de casa del constructor queda como sonda.
- Lo que ningún caso nombra como esperado, el juez lo nombra y el comandante lo firma antes de que corra, como se hizo con los tres fallos del banco adverso de los módulos nuevos.

## Los ataques

Van contra las cercas que la fuente declaró, en seis familias:

- `identidad_sucia`: el nombre de la meta escrito de maneras que la forma normalizada declara la misma meta (mayúsculas, espacios corridos, espacios al borde), en la declaración y en los apartados.
- `duplicado_sucio`: la misma meta declarada dos veces con escrituras distintas y cifras distintas: vale la primera entera.
- `plazo_que_no_mide`: el plazo igual al inicio y el plazo anterior al inicio, la redacción del banco de consejos que la v1.1 plantó en el lector, atacados con apartados que nombran la meta muerta.
- `tasa_trampa`: el apartado en otra moneda cuya tasa vive en otra línea, y el apartado cuya tasa apunta al revés: la conversión es con la tasa propia y en su dirección, o no entra.
- `dato_que_no_es`: el ahorro libre que no es de este lector y el gasto que trae el campo `meta` sin ser apartado: ninguno cuenta en nada.
- `fecha_imposible`: el apartado con fecha imposible. En la v1 de este banco el caso era el hueco nombrado (`hueco_sin_cerca`): la especificación del lector no nombraba cerca para la fecha del apartado y el caso se fijó como estaba escrita, con el apartado aplicado. El Juez · Círculo ❄️ lo falló al sellar la v1 y el comandante lo firmó: la v1.2 de la especificación del lector lo cerró con su cerca 8, y esta versión sucesora del banco fija el caso contra esa especificación: el apartado no se aplica y sale por su falta `fecha`. El banco sellado y su caso no se tocaron: esta sucesora vive en su rama propia.

## Lo que el banco fija

8 casos en `casos.ts`, cada uno con su salida esperada escrita a mano: la identidad en tres escrituras, la duplicada con cifras distintas, el plazo igual con su apartado huérfano, el plazo anterior, la tasa del vecino, la tasa al revés, el ahorro libre con el gasto que trae el campo, y el apartado de fecha imposible. `verificar.ts` comprueba solo la consistencia interna de cada esperado contra las identidades de la especificación (los conteos cuadran con el libro, cada meta esperada es medible, cada falta cae en su línea, ningún apartado aplicado pasa de los ahorros nombrados que el libro trae); no corre el módulo.
