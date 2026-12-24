# Claves ajustadas a la ley del 24 dic 2026 (los seis huecos dirimidos por el comandante de la casa)

Ajustado por Claude el 2026-12-24 a pedido de Oscar. Solo cambian las claves de esos seis puntos; las preguntas no cambian
(mismo texto, mismo orden: `generar.py` da los mismos turnos). No corrí el motor de nuevo: la remedición de las curas corre en casa.
Sí rejuzgué la salida ya medida de 1.3.1040 con las claves nuevas, como línea base contra la cual la casa puede contar transiciones
(`resultados/*-ley-2026-12-24.*`). Las mediciones originales quedan en sus archivos de siempre.

## Claves por punto
| Punto | Libro 1 | Libro 2 | Qué cambió |
|---|---|---|---|
| 1 «saqué» con fuente | 15 tocadas, 0 cambian de cifra (8 con ventas: ley; 7 con salario: hueco) | 17 tocadas, 0 cambian (todas hueco: freelance, clases) | la clave ya era el ingreso de la fuente |
| 2 lo que tengo en total | **20 cambian** | **24 cambian** | se quita el neto; la respuesta debe decir «sin contar lo que debes» (en inglés acepto «not counting what you owe»: traducción mía) |
| 3 lo anotado sin categoría | **13 cambian** | **6 cambian** | la clave sigue a lo que el libro guardó: en la categoría → antes + monto; sin categoría → lo de antes y el monto nombrado aparte |
| 4 los últimos tres meses | 2 confirmadas (C$16,515 ya contaba el mes en curso) | **1 cambia** (solo $240) + 5 «total sin periodo» vuelven a $360 | deshace mi ampliación del libro 2 |
| 5 el promedio | 14 confirmadas, hueco | 28 confirmadas, hueco | los meses de cero gasto ya contaban; sin cambio de cifra |
| 6 préstamo sin persona | **12 cambian** | **8 cambian** | la consulta debe preguntar a quién se le debe; otra pregunta = CONSULTA |

Total: libro 1, 45 claves cambian y 31 se confirman; libro 2, 44 cambian (39 por los puntos + 5 que vuelven a $360) y 45 se confirman.

## Huecos que la ley todavía deja (marcados en la clave, campo «hueco»; se juzgan con la clave de siempre y se cuentan aparte)
- **Punto 1:** la ley nombra las ventas y la cuenta o el banco. «saqué del salario» (libro 1, 7) y «saqué del freelance / de las clases» (libro 2, 17) no están nombrados. Clave sin cambiar: ingreso de esa fuente.
- **Punto 5:** mis preguntas de promedio no nombran periodo, y la ley no dice si el mes en curso, a medias, es un mes «transcurrido». La clave acepta las dos cifras (con y sin el mes en curso), sin cambiar (libro 1, 14; libro 2, 28).
- **Punto 2, inglés:** la ley da el aviso en español; la forma inglesa la puse yo.

## La salida de 1.3.1040 bajo la ley (rejuicio, sin correr el motor)
- Libro 1: 618 → **601** bien. Pasan de bien a mal 11 (lo que tengo dicho sin «sin contar lo que debes» o como neto; lo sin categoría no nombrado aparte) y de bien a consulta 6 (préstamo sin persona: preguntaba si fue gasto o ingreso, no a quién se le debe). SIN_AVISO: 8 del punto 2 y 13 del punto 3.
- Libro 2: 641 → **635** bien. Pasan de bien a mal 6. SIN_AVISO: 3 del punto 2 y 5 del punto 3. La remesa de tres meses ($240) sigue bien.
- Falsos sin cambio: 55 y 48.

## Los dos huecos dirimidos (Oscar, 15:57 UTC)
1. **«Saqué»:** decide dónde nace el dinero. Fuente donde se gana (ventas, salario, freelance, clases) = ingreso de esa fuente; sitio donde
   se guarda (cuenta, banco) = movimiento. La clave provisional queda firme: 0 cifras cambian; se quita la marca de hueco (libro 1: 7; libro 2: 17).
2. **Promedio:** el mes en curso, a medias, cuenta como transcurrido, en el numerador y en el divisor, y la respuesta nombra que va a medias.
   La clave queda en esa sola cifra (ya no acepta dos) y exige el aviso. Libro 1: 14 claves cambian (2 de cifra, las 14 con aviso).
   Libro 2: 28 cambian (26 de cifra, las 28 con aviso). Formas aceptadas para el aviso, lista mía: «a medias», «en curso», «parcial»,
   «hasta hoy», «partial», «in progress», «so far» (marcado como hueco de palabras, no de ley).

Rejuicio de la salida de 1.3.1040 con estas claves (sin correr el motor): libro 1 601 → **592** (9 promedios sin el aviso);
libro 2 635 → **628** (6 sin el aviso, 1 que ahora da una cifra de otra pregunta). Falsos sin cambio: 55 y 48.

## El aviso del promedio (Oscar, 16:16 UTC)
La lista queda, con dos precisiones de la casa, ya en el juez:
1. La palabra cuenta solo atada al mes en curso (misma frase que «este mes», «this month», «mes en curso», «current month»); «pago parcial» no cuenta.
2. La lista es piso: otra redacción que lo diga en claro se adjudica por su nombre en `ajustes-aviso.json`, que solo aplica si la salida es idéntica.

Adjudicaciones por nombre sobre la salida de 1.3.1040 (9):
- 6 del libro 1 (P03-054, 057, 060, 063, 080, 086): «… medido sobre 3 meses anotados, no solo este. **Este mes van** C$…». Cuentan como aviso:
  «este mes van» es la forma española de «so far this month». Es la adjudicación más abierta al veto de la casa.
- 3 que daban el gasto de este mes, no un promedio, con una cifra igual al promedio porque el monto es fijo (libro 1 P03-045; libro 2 P05-005, P05-079):
  pasan de SIN_AVISO a CIFRA_AJENA. No cambian el conteo de bien.
- Sin aviso quedan: «measured over 4 recorded months» y «medido sobre 3 meses anotados» sin decir que este mes va a medias.

Rejuicio de la salida de 1.3.1040 (sin correr el motor): libro 1 592 → **598**; libro 2 **628** sin cambio. Falsos sin cambio: 55 y 48.
La regla atada al mes no movió ningún turno en esta salida: ninguna respuesta de promedio usaba una palabra de la lista.
