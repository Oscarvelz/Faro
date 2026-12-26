# Reglas · `parte`: qué parte de lo gastado fue algo, en un período nombrado
Escritas antes que la pieza. Motor **1.3.1078**.

Desde la 1.3.1077 el motor contesta «¿qué porcentaje de mis gastos fue ropa **en diciembre**?» con el porcentaje de **este mes** (`../especimenes-6`, en 4 de 4 libros por idioma). Con «de mis ingresos» da la media de los quince meses. Ninguna pieza mía lo coge.

**Qué contesta:** la cifra del período, el total del período y el porcentaje: «En diciembre de 2026, «Ropa» fue el 27,2% de lo que gastaste: C$1,135 de C$4,166.»
- **Lo gastado** es lo de siempre: sin cuotas ni abonos (ley 8), sin lo apartado (ley 10), con los envíos a la familia dentro, igual que cuenta el motor este mes. **Lo que entró**, sin lo devuelto de un préstamo (ley 9).
- «Los últimos tres meses» cuentan el que corre (ley 4). «Este año» llega hasta hoy y lo dice.
- Si el nombre no tuvo gastos en el período: lo dice, con el total. Si no hubo nada en el período: lo dice, sin porcentaje.
- El nombre puede ser un gasto o una categoría del libro. Si lo llevan las dos cosas con cifras distintas, calla.

**Calla:** sin período o con «este mes» (el motor lo hace bien), dos nombres, comparar, lo que viene, consejos («qué parte debería ir a…»), deudas, ahorro y remesas (que son de su pieza, ley 23).

**Examen, por idioma:** 16 que tocan (10 de un gasto, 3 de una categoría, 3 sobre lo que entró) y 18 que no deben cambiar. La verdad sale de los hechos del libro (`verdad.ts`), sin el motor. **Las pruebas de la pieza se cruzan con el examen con `../coladas/antes.ts` antes del sello B.**

**Puerta, por idioma:** más bien que el motor y que lo mío junto, con 0 falsos en lo que toca; de las 18, 0 cambios; de lo guardado, ninguna a peor.
