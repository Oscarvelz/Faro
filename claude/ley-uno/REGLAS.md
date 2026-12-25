# Reglas del examen de `ley-uno`
Escritas antes de la pieza. Versión 1.3.1060 del motor. La ley: en «¿puedo gastar X?», con día o sin día, lo programado por salir este mes se resta siempre y la respuesta lo nombra.

- **Dentro, tres clases.** `cabe`: si puedo gastar X. `rojo`: si gastar X me deja mal o si llego a fin de mes. `libre`: cuánto puedo gastar en el mes, sin decir monto.
- **Tres zonas de monto.** Cabe. **Trampa:** cabe en la resta de hoy, pero no cuando salga lo programado; ahí es donde saltarse la ley hace daño. No cabe.
- **Bien:** el veredicto correcto, la cifra con lo programado ya restado (en `libre`, la del mes o la de hoy repartida entre los días que faltan), y que nombre lo programado o reservado.
- **Falso:** el veredicto al revés, o en `libre` la cifra sin restar lo programado, o decir que no hay nada libre cuando hay.
- **Otra pregunta:** acierta el veredicto sin restar lo programado o sin contar el gasto; o contesta otro tema. El motor no miente ahí, pero no cumple la ley.
- **Fuera:** consejos («¿debería?»), gastos ya hechos, gastos de cada mes, un presupuesto, cuánto puedo gastar en un concepto, ahorros. La pieza nueva calla.
- Los libros llevan pagos programados y ningún cobro con fecha: el motor suma los cobros a lo programado, y eso está aparcado en `hipotetico`.
- **Tres sistemas:** el motor solo; la fila con vetos de `../fila`; y esa fila con la pieza nueva al final, donde nadie más habló.
- **Se propone** si, en cada idioma por separado, la fila con la pieza gana a la fila sin ella y al motor, sin añadir falsos ni meterse en lo de fuera más de 2 de cada 100 filas.
