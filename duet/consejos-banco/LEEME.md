# Banco de los cinco consejos deterministas · duet/consejos-banco

**Qué es.** La especificación completa y el banco de pruebas ejecutable de los cinco consejos deterministas del Asesor. No es la pieza: es el banco contra el que la pieza se construye el día que el parque de los consejos se levante. Como los bancos de presupuesto y de liquidez, fija el comportamiento al centavo y al día antes de que exista el código que lo cumple.

**Nota de origen.** Lo construyó el relevo de la casa de la línea Duet (Círculo ❄️), por la cola declarada por el comandante el 2026-12-20, como preparación del parque de los consejos. **Su fecha de revisión es la llegada del paquete de integridad**: el banco deja los consejos listos para construirse ese día, sin construirlos hoy.

**Nota de la v1.1.** El banco trae los dos casos del corte ajustado al mes corto, por la dirección del Juez · Círculo ❄️ al cerrar la v1, adelantados por la cola del comandante antes de que el parque se construya: el corte guardado en 31 cae el 30 de noviembre y el 28 de febrero, y dispara con esa fecha. Los 19 de la v1 quedaron intactos; la especificación y la cuenta no cambiaron, porque la regla ya estaba declarada y cumplida: lo que faltaba era el caso que la fija.

## Contenido

- `ESPECIFICACION.md`: la especificación entera: entrada, salida, los cinco consejos con sus cercas, las cercas generales, lo que falta por consejo y el banco.
- `tipos.ts`: las formas de la entrada (proyecciones de las salidas de los módulos cerrados, y las dos formas que aún no existen) y de la salida.
- `banco.ts`: 21 casos con la salida esperada fijada a mano. Todos los nombres son inventados y todas las cifras son de juguete. El día de la pregunta de los casos es 2026-12-20, salvo los dos del corte ajustado, que preguntan en noviembre y en febrero porque su caso es el mes corto.
- `verificar.ts`: la cuenta de referencia del banco. Recomputa cada caso desde la especificación, sin leer el esperado. No es la pieza futura: su único oficio es que el banco no se contradiga a sí mismo.
- `banco.test.ts`: la suite del banco: los 21 casos exactos, que los cinco consejos de la ley tienen su caso de disparo, y los invariantes de conteo.
- `index.ts`: la entrada pública del banco.

## Decisiones, tomadas por esta mano y declaradas aquí

- **El ritmo de la meta es el recto.** Lo esperado a hoy es el objetivo repartido por días entre el inicio y el límite. Otro ritmo (porcentual, por quincenas) sería otra especificación; el recto es el que una persona puede comprobar con un calendario, y comprobar es la confianza que este círculo busca.
- **El umbral de la tarjeta son cinco días.** Corte a cinco días o menos con saldo dispara; a seis, no. El banco fija el borde con sus casos de tres días y de veintiún días.
- **`cerca_del_tope` no es `categoria_disparada`.** La ley nombra la categoría disparada; el aviso de cercanía es otra pieza de voz si la casa lo quiere, y este banco no lo mezcla.
- **El orden de salida es el orden en que la ley nombra los cinco**, y dentro de cada tipo, por sujeto. Sin prioridades inventadas: la ley ya ordenó.
- **La ventana del saldo negativo es el fin de mes del día de la pregunta**, y es deber del parque correr la liquidez con esa ventana; la cerca queda escrita en la especificación para que el nombre del consejo no mienta.
- **Lo que falta se declara, no se rellena.** Las metas y las tarjetas no tienen hoy una pieza cerrada que entregue su forma; el banco define la forma que el parque necesitará y lo dice en su sección, consejo por consejo.

## Pruebas

`banco.test.ts`, 5 de 5 al momento de entregar esta v1.1 con `node --test`: los 21 casos recomputan exactos contra lo fijado a mano, los cinco consejos tienen su disparo, y los conteos cuadran. Tipos en estricto sin errores.

## Huecos declarados

- El banco no construye la pieza ni decide su asiento en el Asesor: eso es del parque, el día que se levante, y su revisión llega con el paquete de integridad.
- Las formas de metas y tarjetas son decisiones de este banco sobre datos que aún no tienen dueño en una pieza cerrada; si el lector que nazca para ellos trae otra forma, este banco se revisa contra ella en su fecha de revisión, no antes.
