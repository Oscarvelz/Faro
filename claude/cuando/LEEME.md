# `cuando`: a finales de enero, anoche, en Navidad, los fines de semana

Motor **1.3.1078**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.**

## Veredicto
**En español pasa la puerta. En inglés no:** habla en una trampa. A «how much **do I have to pay** in early March?» contesta lo gastado del 1 al 10 de marzo del año pasado.

| De 24, bien | español | inglés |
|---|---|---|
| El motor | 0 (17 falsos) | 1 (9 falsos) |
| Todo lo mío, antes | 0 | 1 |
| **Con esto** | **24** | **24** |
| Trampas en que habla, de 12 | 0 | **1** |
| Cambios en lo que no debía, de 20 | 0 | 0 |

**Las 24 de 24 son un pleno, y por tanto sospechoso:** escribí las palabras, la pieza y las frases, y las formas del examen son las de `palabras.ts`. Mide que las cuentas están bien, no que entienda a la gente. Las frases sueltas quedan para `../cuando-2`.

Lo guardado: **0 de 14,104 filas y 0 de 6,224 turnos.**

## Qué contesta
- «¿cuánto gasté a finales de octubre?» → «Del 21 al 31 de octubre de 2026 gastaste $260, en 1 gasto.» El motor da el mes entero, $808, sin decirlo.
- «¿cuánto gasté los fines de semana de octubre?» → «En los 5 fines de semana del 1 al 31 de octubre de 2026 gastaste $131, en 3 gastos: $26.20 por fin de semana, contando los que no tienen gasto.»
- «¿gasto más los martes?» → «No: los martes gastas $10.42 al día, y los demás días, $16.63…»
- «anoche» → el día de ayer entero, avisando de que el libro no guarda la hora.

## Decisiones mías, para que la casa las falle
- Principios, 1 a 10; mediados, 11 a 20; finales, 21 al último. Navidad, 24 y 25. Año Nuevo, 31 y 1. Siempre se dicen los días.
- La media cuenta los lunes sin gasto, desde el primer día anotado.
- «¿Gasto más los viernes?» compara con la media de **los demás días**, no con cada uno. Un alquiler que cae en martes pesa entero en los martes, y **la respuesta no lo avisa**.

## Lo que salió mal
- La trampa inglesa de arriba.
- «El fin de semana», en singular, y «¿cuánto quisiera gastar?» se colaban: lo vi en las filas viejas antes de sellar y lo arreglé. El «0 filas» no es, pues, una prueba independiente.
- «¿cuánto puedo gastar los fines de semana?» la contesta otra pieza mía con lo que queda del mes. Ya pasaba.

## Pronóstico contra resultado
Dije 21 y 20 de 24, y una trampa por idioma. Salió 24 y 24, con 0 y 1.
```
$N corre.ts; CUENTA=1 $N corre.ts; VER=1 $N corre.ts; REPITE=1 $N corre.ts
```
