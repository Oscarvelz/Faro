# Especificación: banco adverso de los módulos nuevos · duet/banco-adverso-modulos

Este banco existe para intentar romper, desde la boca real, los dos módulos que esta línea acaba de cerrar: el de presupuesto por categoría (`duet/presupuesto`) y el de liquidez comprometida (`duet/liquidez`). Sus baterías propias ya pasan exactas; este banco ataca lo que una batería escrita por la misma mano que el módulo no suele atacar: la escritura sucia de quien dicta, las cifras dichas al revés, las cuentas que no están, las fechas imposibles en formas nuevas.

Cada caso trae su salida esperada fijada a mano, y la salida que manda es la que la especificación cerrada de cada módulo manda: si un módulo difiere de su caso, el que está en falta es el módulo, no el caso. El banco es compartido con la línea de Grok: sus casos y los de esta mano corren bajo el mismo sello.

## El sello antes de la corrida

**Este banco lo sella el Juez · Círculo ❄️ antes de que corra contra los módulos.** Sellado significa: el juez verifica el banco entero (que cada esperado es el que la especificación cerrada manda, recomputado por él) y declara el sello en su silla. Solo después del sello la corrida contra los módulos cuenta como medición. Una corrida anterior al sello es una sonda de la mano que lo construyó, y se reporta como sonda, nunca como resultado.

## Las familias de ataque

- **dictado_sucio**: tipos, categorías, cuentas y direcciones escritos como llegan de la boca: mayúsculas, acentos, espacios alrededor, la fecha con su hora pegada.
- **cifras_al_reves**: montos con el signo contrario al que su tipo o su dirección dice; el sentido lo da el tipo, no el signo.
- **cuenta_ausente**: categorías sin presupuesto, programas sobre cuentas que el libro no conoce, traspasos a cuentas nuevas.
- **fecha_imposible**: fechas con la forma correcta que no existen, en formas que los bancos anteriores no plantaron: el 31 de noviembre, el mes 13, el 29 de febrero no bisiesto dentro de la pasada de programas.
- **tasa_trampa**: la tasa que no está, la que está en cero, la que habría que invertir para que cuadre.
- **duplicado_sucio**: el mismo presupuesto declarado dos veces con la escritura sucia entre una declaración y otra.

## El contenido

15 casos: 8 contra el módulo de presupuesto (las seis familias) y 7 contra el de liquidez (cinco familias; `duplicado_sucio` no aplica a su entrada, que no declara presupuestos). `verificar.ts` comprueba la consistencia interna de cada esperado contra las identidades de su módulo (restante, porcentaje, estado, libre, totales, conteos, vencidos) sin correr los módulos: su único oficio es que el banco no se contradiga a sí mismo antes del sello.

## Territorio sin cerca, nombrado para el sello

Al construir el banco aparecieron ataques sobre los que la especificación cerrada de un módulo **no decide**, y este banco no les fija esperado: fijarlo sería inventar la regla en vez de medirla. Quedan nombrados aquí para que el sello los falle, y con el fallo entran como casos o como cerca nueva de la especificación que toque:

- **El monto no finito en una línea de gasto del presupuesto** (`NaN`, `Infinity`): el banco de presupuesto no nombra una falta para el monto, y su especificación tampoco; el auditor lo caza río arriba como `monto_roto`, pero el módulo, si lo recibe, no tiene cerca declarada.
- **La identidad de la cuenta en liquidez por su escritura**: el módulo de liquidez junta las líneas por el nombre de la cuenta recortado, sin normalizar mayúsculas ni acentos, donde el de presupuesto sí normaliza la categoría. «Banco Zulu» y «banco zulu» serían dos posiciones. La especificación de liquidez no declara la identidad de la cuenta; la de presupuesto sí declara la de la categoría.
- **El tipo de gasto escrito como frase** (`compra a credito` con espacios en vez del código `compra_credito`): el normalizador del módulo produce `compra_a_credito`, que no es el código de su tabla, y la línea no cuenta como gasto. Si el tipo del libro es siempre un código, la conducta es correcta; si el dictado puede llegar al campo tipo, es un hueco. La especificación no lo dice.

## Frontera

- Este banco no corrige a los módulos: mide. Una diferencia tras el sello abre la cura en el módulo, por la ruta de siempre, no una rebaja del caso.
- Los casos son sintéticos, con nombres inventados, como todo el material de esta línea.
- El banco no corre contra ningún otro módulo: su blanco son los dos nombrados, en sus versiones cerradas (`duet/presupuesto-v1` y `duet/liquidez-v1`).
