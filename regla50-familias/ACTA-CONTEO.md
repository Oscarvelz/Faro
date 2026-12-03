# ACTA DE CONTEO — Regla de 50 (2026-12-03)

Decimoséptima familia del programa de cobertura sin oído.
Banco de construcción: 35 de 35 (responde 18 · vecinas 7 ·
abstenciones 10). Regresión acumulada: 595 de 595. El
encargo 4 sin movimiento {1070,217,595}.

## El libro

KEY 2026-10 · TODAY 2026-10-22. Los ciudadanos contados a
mano: 3 cuotas vivas (Internet $49.99, Música $9.99,
Gimnasio $25.00 — $84.98 por cobro), 2 tarjetas anotadas
(Visa, Mastercard), 1 préstamo recibido (Banco, $5,000.00),
2 personas que deben (Carlos $300.00, Alvin $50.00), 1
cuenta con saldo (la Cuenta del banco, $800.00). Queda del
mes $715.02.

## Las trampas del libro, medidas

- Las series de suscripción se cuentan por su `seriesId`
  COMPARTIDO: con un seriesId por línea el motor contó 6
  cuotas y $169.96 — el doble. El libro nació mal, no el
  motor.
- La cuenta anfitriona exige la sub de bóveda en
  `structure.categories` (la forma de la estructura es una
  lista de categorías): con el acceso equivocado
  (`structure["f-ahorro"]`) la sub nunca nació y el conteo
  dio 0 cuentas en silencio.
- La queda de mano olvidó las tres cuotas del mes: entró
  $1,500.00, salieron $784.98, queda $715.02 — el motor
  tenía razón.

## La cura

**El conteo pelado de préstamos ya no exige el verbo de
deuda.** «¿Cuántos préstamos tengo?» moría en silencio en
los dos idiomas porque la rama pedía debo/deuda/owe. La
rama oye ahora el ciudadano nombrado, con dos cercas: la
forma de capacidad («¿cuántos préstamos puedo tomar?») no
es un conteo y queda fuera, y la cesión del Punto 4 se
conserva entera — si la frase cuenta una UNIDAD del
préstamo (sus cuotas, sus meses, sus pagos), su casa es
deudas: «¿cuántas cuotas pago del préstamo del carro?» y
«¿cuántos meses quedan de mi préstamo?» ceden, medidos.

## Deudas que quedan

- «¿Cuánto pago en cuotas?» (V02, no bancada): el registro
  manda que sin «cuántas» es una suma de historia, pero
  historia declara que no hay nada anotado como «cuotas»
  sobre un libro que SÍ trae tres suscripciones — su
  filtro no ve la clase suscripción con ese nombre. La
  cura vive en el filtro de historia, no en esta pasada.
- C10 en inglés: «How many dues do I pay on the car
  loan?» calla — deudas no oye en inglés el conteo de
  pagos de un préstamo (el español sí). Para la pasada de
  deudas.
- D06 divergente: «¿Cuántos meses quedan de mi préstamo?»
  — el inglés lo sirve deudas con el saldo, el español
  calla. Fuera de conteo en los dos; la divergencia es de
  deudas.
- F06 divergente: «What was my last due?» lo lee agenda en
  inglés como el próximo vencimiento; el español lo sirve
  recencia. El asiento inglés de agenda oye «due» como lo
  que viene.
- G02: «¿Cuántos seguros tengo?» — el español declara por
  historia que no hay movimientos en Seguros; el inglés
  calla. La familia seguro tendrá su pasada.
