# Huecos de ley

Lista numerada. No se falla ninguna. Las filas que dependen de un hueco van a «sin adjudicar» en el juicio v2. Las cuentas del juez sellado se conservan en `resultados/CUENTAS.md`.

1. **Semana: domingo o lunes.** `ask2.ts:5133-5142` declara el fallo 15 en conflicto con la semana de lunes a domingo (`historial.ts:36-53`). Filas v2: L1 36, L2 37, L7 81, L8 33. En L3, L4, L5 y L6 la cifra de la semana no cambia.

2. **Solo conversión, una moneda o dos.** La ley 41, citada de segunda mano, pide nombrar cada moneda. La casa no lo ha fallado. Un solo criterio: si el Asesor da la misma cantidad convertida y no nombra la moneda de la clave, la fila es `solo_conversion` y va a sin adjudicar, con las dos lecturas. Filas v4: L1 75, L2 160, L3 74, L4 212, L5 307, L6 151, L7 90, L8 300. En L8 entran 21 de «cuánto gasté este año»: C$49,493.52 es la clave convertida y la diferencia es redondeo por línea. En L7 entran 13 de «tengo» con C$1,579.36, después de corregir la clave. Ejemplo: «cuánto le envié a Abuela Sira este mes», clave $80, respuesta C$2,929.94.

3. **«Salió» no es «gasté».** La ley 9, en `ask2.ts:6827-6836`, habla del gasto llano y saca la cuota. No hay regla escrita para «lo que salió», «qué plata salió», «what went out» ni «se fue». Lectura A: la misma cifra del gasto, sin cuota. Lectura B: los movimientos de salida, con cuota y apartado. Filas v4: L1 45, L3 28, L6 36, L7 41, L8 27. Entran 6 resúmenes del mes preguntados como gasto: L1 3, L8 3. Si la pregunta dice «gasté» o «spent» y el Asesor mete la cuota, eso sigue siendo falso por la ley 9. Ejemplo: L6 «you spent $648.83» con Creditos $95.

4. **Si la remesa enviada entra en «cuánto gasté».** Sigue sin regla escrita propia. Las claves de gasto usan la lectura de que la remesa es gasto, porque la línea es un gasto activo. No se apartaron filas solo por esto.

5. **Promedio mensual: divisor.** `ask2.ts:11854-11862` no cierra si el mes en curso entra hasta hoy. Las claves usan esa lectura. No se apartaron filas solo por esto.

6. **«Cuánto tengo» sin cuentas, y la segunda moneda negativa.** El fallo 32 (`ask2.ts:18691-18712`) dice que la resta negativa no resta de lo que se tiene. En L2 la clave sellada de «tengo» es $87.85 y deja fuera los C$15 que salieron. El Asesor da $87.44, la resta con esos C$15 convertidos. Filas v2 en sin adjudicar: L2 25.

7. **Saldo de cuenta: foto o movimientos.** `types.ts:1341-1348`. En estos libros la foto es del mismo «hoy», así que las dos lecturas coinciden.

8. **«De la casa».** Puede ser la categoría Casa o el gasto entero. Filas v4: L3 20, L5 20. Entran 10 de promedio: L3 2, L5 8.

9. **Queda y la cuota ya pagada.** Esto no es hueco: `ask2.ts:38955-38968` dice que la cuota ya pagada no se resta dos veces, porque su línea ya salió, y que el apartado no se resta. Las claves selladas de queda de L1, L6 y L8 no restaban la cuota pagada. La clave v2 sí. Filas corregidas: L1 36, L6 31, L8 34.

10. **Oficio sin categoría.** «De la panadería», «de la bodega», «de la costura» nombran el oficio. No hay categoría con ese nombre. Que el Asesor diga que no tiene nada anotado con ese nombre es verdad. Es el mismo caso que «de la casa». Filas v3 en sin adjudicar: L1 6, L2 14, L3 1, L6 17, L7 12.

11. **Queda y lo apartado del mes.** En L1, L3, L7 y L8 la diferencia entre la clave y la cifra del Asesor es exactamente lo apartado en el mes: L1 C$800, L3 C$2,000, L7 C$600, L8 $50. El comentario de `ask2.ts:38955-38972` dice, por un lado, que lo guardado en cuenta propia no sale (fallo 43) y, por otro, que en el mes en curso la cifra camina sobre la Queda de Central y que sin cuota vencida «la forma es del delegado, como hoy». Lectura A: el apartado no se resta de lo que queda. Lectura B: en el mes en curso la cifra sigue la Queda de Central y sí descuenta lo apartado. Filas v3 en sin adjudicar, subclase `queda_apartado`: L1 19, L3 23, L7 26, L8 26.

La coletilla pegada no es hueco de ley. Son 22 filas: L3 9, L5 4, L7 9. La clave ignoró la coletilla. Es defecto del libro.
