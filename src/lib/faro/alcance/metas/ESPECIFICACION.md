# Especificación: el lector de metas · duet/metas

Esta es la especificación de la fuente que el consejo de la meta atrasada del banco de consejos (`duet/consejos-banco`, cerrado) declaró que falta: ningún módulo cerrado produce las metas de la persona, y sin metas no hay ritmo que medir. Este lector las lee del libro: qué es una meta, cuánto es su monto, cuál es su plazo y cuánto lleva apartado hacia ella. Este documento manda sobre la pieza; el banco de esta carpeta (`banco.ts`) fija el comportamiento al centavo, y el módulo de esta misma carpeta (`metas.ts`) lo cumple.

## Entrada

```
leerMetas(libro)
```

- `libro`: líneas con la forma plana de los módulos hermanos (`fecha`, `monto`, `moneda`, `tipo`, `cuenta`, `hacia`, `nota`, `tasas`), con dos añadidos declarados: `meta` (el nombre de la meta que la línea declara o a la que aparta) y `plazo` (la fecha límite, solo en la línea de declaración).

## Qué es una meta en el libro

- **La declaración.** Una línea de tipo `meta` declara una meta: su campo `meta` trae el nombre, su `monto` es el objetivo, su `fecha` es el inicio, su campo `plazo` es la fecha límite y su `moneda` es la moneda de la meta.
- **El apartado.** Una línea de tipo `ahorro` que trae el campo `meta` aparta su monto a esa meta. Un ahorro sin ese campo es un ahorro libre: no es de este lector y no cuenta en nada aquí.
- **El orden del libro no manda.** La declaración vale para todo el libro, venga antes o después de sus apartados: el lector lee primero las declaraciones y después los apartados.

## Salida

- `metas`: las metas declaradas y válidas, en el orden de su declaración, cada una con `nombre` (el de su primera declaración, recortado), `objetivo`, `apartado` (la suma de sus apartados, en su moneda), `inicio`, `plazo` y `moneda`. Es la forma que el banco de consejos espera.
- `faltas`: cada dato que faltó, nombrado con su dato y su línea (ver cercas). El banco fija el `dato` y la línea; el texto lo pone el módulo.
- `conteos`: líneas del libro, metas que entraron y apartados aplicados.

## Cercas

1. **La declaración manda entera o no entra.** Una declaración sin nombre sale por su falta `nombre`. Con una fecha de inicio que no tiene la forma o no es real, por su falta `fecha`. Sin plazo, con un plazo que no es una fecha real o con un plazo que no es posterior a su inicio, por su falta `plazo`. La redacción es la del banco de consejos: una meta cuyo límite no es posterior a su inicio no se puede medir, y se nombra aquí, donde nace, no en el consejo que la consume. Con un objetivo que no es un número finito o no es mayor que cero, por su falta `monto`. Cada declaración que sale deja una sola falta: la primera que la detiene, en ese orden.
2. **La misma meta, una sola vez.** Dos declaraciones cuya identidad coincide (cerca 4) son la misma meta: vale la primera, con su objetivo, su plazo y su moneda; la segunda no entra y sale por su falta `meta_duplicada`.
3. **El apartado nombra a su meta o no se aplica.** Un ahorro cuyo campo `meta` no corresponde a ninguna meta declarada y válida no crea la meta ni se pierde en silencio: sale por su falta `meta`, con su línea.
4. **La identidad es la forma normalizada de la casa.** La identidad de una meta es su nombre recortado, con los espacios internos corridos colapsados a uno solo, sin acentos y en minúsculas: la misma forma exacta que las cercas 13 de los bancos v1.2 fijaron para la cuenta. El nombre que se muestra es el de la primera escritura que se ve, recortado.
5. **El monto se lee en valor absoluto y al centavo.** El sentido del apartado lo da su tipo (`ahorro` siempre aparta hacia la meta). Un apartado cuyo monto no es un número finito no se aplica y sale por su falta `monto`. Cada cifra sale redondeada a dos decimales, a la salida.
6. **La conversión es con la tasa propia.** Un apartado en la moneda de la meta entra por su monto. En otra moneda, entra convertido con la tasa que el propio apartado guarda en su campo `tasas` (par directo a la moneda de la meta). Sin esa tasa, no se aplica y sale por su falta `tasa`. Nunca se invierte una tasa, nunca se encadena, nunca se toma la de otra línea.
7. **Pureza.** La pieza no lee el reloj, no muta sus entradas y la misma entrada da la misma salida. No juzga si una meta va atrasada: eso es del consejo, que recibe estas metas y las mide contra su día; este lector solo las lee.
8. **La fecha del apartado también se lee entera** (v1.2). Un apartado con una fecha que tiene la forma y no es una fecha real del calendario no se aplica y sale por su falta `fecha`, con su línea: la misma ley de la fecha imposible que los bancos de la casa cargan, y la que la cerca 1 ya aplicaba a la declaración. La fecha se juzga tras nombrar a su meta (cerca 3) y antes de su monto (cerca 5). Con una fecha que ni la forma tiene, el apartado no se aplica en silencio: es clase del auditor, como la frontera ya declaraba para las líneas que no son declaración. Esta cerca nació del hueco que el banco adverso de este lector nombró (`duet/metas-banco-adverso`, caso `m-apartado-fecha-imposible`), fallado por el Juez · Círculo ❄️ y firmado por el comandante el 2026-12-20.

## Frontera

- **Con el banco de consejos:** el consejo de la meta atrasada consume esta salida tal como sale. Si una meta no se pudo leer, no llega al consejo: llega su falta, y el parque decide cómo la nombra.
- **Con la liquidez comprometida:** un ahorro con campo `meta` también es saldo de su cuenta en la liquidez; son dos preguntas distintas sobre la misma línea y no se corrigen entre sí. Que el dinero esté apartado a una meta no lo saca de la cuenta donde está.
- **Con el auditor de consistencia:** una fecha que ni la forma tiene en una línea que no es declaración es clase del auditor. En una declaración, la fecha de inicio ilegible detiene la declaración por su falta `fecha` (cerca 1), porque sin inicio no hay meta que entregar.

## Lo que el banco fija

15 casos en `banco.ts`, cada uno con su salida esperada escrita a mano: la meta con sus apartados, la meta sin apartados, el apartado huérfano, la declaración sin plazo, el plazo imposible, los objetivos inválidos, la declaración duplicada, el apartado convertido con su tasa y el que sale sin ella, la identidad del nombre con su escritura sucia, el plazo anterior al inicio, el plazo igual al inicio (que llegó con la v1.1, con la dirección del Juez · Círculo ❄️ al verificar la v1), las dos metas con un ahorro libre que no cuenta, el apartado de fecha imposible que no se aplica y se nombra (que llegó con la v1.2, con el fallo firmado sobre el hueco del banco adverso), y el apartado de fecha sin forma que no se aplica en silencio (que llegó con la v1.2.1, con la cura del Juez al verificar la v1.2: la cerca 8 declara las dos mitades, la nombrada y la silenciosa, y las dos se construyen). `verificar.ts` recomputa cada caso desde esta especificación sin leer el esperado; si una cifra fijada a mano no es la que la especificación manda, la suite del banco cae y el banco no se entrega.
