# Libro mezclado — informe de la medición (a ciegas)

**Versión medida:** 1.3.1044 (source 5a0da66), la viva al momento de la corrida (2026-12-24 ~17:41 UTC).
**Escala (elegida por este hilo):** 1.000 preguntas, un turno por pregunta, sin sesión. Mitad A (500): app y asientos
en inglés (Groceries, Gas, Eating out, Coffee, Rent, Paycheck, Tutoring, Misc), preguntas en spanglish y español.
Mitad B (500): app y asientos en español (Súper, Gasolina, Comida fuera, Café, Renta, Salario, Varios), preguntas
en spanglish e inglés. 10 perfiles × 50 en cada mitad.
**Pronóstico:** PRONOSTICO.md, en la rama antes de correr (commit 1e2638f).
**Claves:** fallos 1 a 16 y las dos convenciones (la 1 ampliada). Los fallos 17 a 19 llegaron después de la corrida
y no tocan ninguna clave de este libro: no hay «sí» escrito, ni cobro de préstamo dentro del mes de «lo que me
queda», ni promedio semanal.

## Resultado, falsos primero

| Clase | Total | Mitad A (asientos en inglés) | Mitad B (asientos en español) |
|---|---|---|---|
| **Falsos** | **271** | 144 | 127 |
| **Aciertos** | **226** | 84 | 142 |
| Cifra bien, aviso faltante | 136 | 99 | 37 |
| Desvío | 79 | 59 | 20 |
| Abstención | 276 | 102 | 174 |
| Otra pregunta (convención 1) | 12 | 12 | 0 |

El pronóstico de falsos acertó la banda (280–420 pronosticado, 271 salió: justo por debajo); los aciertos
cayeron dentro (150–300). Me equivoqué en qué mitad sufre más: pronostiqué la B y la A tiene más falsos;
la B calla más (174 abstenciones).

## Especies, del centro hacia afuera

**Qué es el movimiento**
1. **Lo devuelto por el compañero entra como ingreso** (fallo 10): «cuánto me entró en noviembre» → $4,600 con los
   $700 de Sam dentro; la clave es $3,900. 23 falsos.
2. **El abono de lo prestado entra como ingreso** (fallo 14): noviembre de la mitad B → $3,300 con los $100 de Lalo. 11 falsos.
3. **La cuota del préstamo entra en el gasto** (ley 9): 24 falsos (noviembre de A $2,890 contra $2,580; diciembre
   de B $2,238 contra $1,958).
4. **«Saqué» de tutoring o del salario se lee como retiro de ahorros** (ley 7): 71 respuestas en todo el libro
   dicen «What you took out of savings… nothing» o «Lo que sacaste de ahorros: nada».
5. **«¿Cuánto he pagado del carro este año?»** → el gasto entero del año ($11,007.10), 19 de 19.

**La palabra cruzada de lengua**
6. **El nombre en la otra lengua no casa con el asiento**: 65 falsos de ausencia. «gasolina» contra Gas, «renta»
   contra Rent, «café» contra Coffee en la mitad A; «gas» contra Gasolina en la B («No tienes movimientos en Gas…
   no hay ninguno anotado en todo tu libro»). Groceries ↔ Súper sí casa en las dos direcciones.
7. **La palabra inglesa leída como nombre**: «how much has come in this month» → «No tengo nada anotado como
   this»; «how much did I send on groceries» (desliz) → «No sé quién es on groceries».

**El periodo**
8. **«Los últimos tres meses» se sirven como este mes**: 40 de 40 falsos (A y B).
9. **La semana pasada se cuenta de lunes** (fallo 15): 20 falsos en la B.

**Los avisos**
10. **Ley 3 por toda la escalera en cero**: 136 respuestas con la cifra bien no nombran lo sin categoría (38 de ellas tampoco dicen que diciembre va a medias).
11. **Ley 8 en cero**: los promedios ($344.55 y $412.50) no dicen que diciembre va a medias.
12. **Lo que queda no resta la cuota pendiente** (fallo 12, mitad A): 20 de 20 falsos. En la B, con la cuota ya
   pagada, acierta 20 de 20.

**La superficie**
13. **La app en inglés con preguntas en español**: la mitad A desvía 59 veces (respuestas que hablan de otra cosa).
14. **Inglés llano contra asientos en español** (P03 en la B): 16 silencios de 50.

## Huecos de ley

El único que dejé abierto (SINONIMO-ENTRE-LENGUAS) quedó dirimido por la casa como **fallo 20** (17:48): el Asesor
encuentra el asiento nombrado en la otra lengua cuando el concepto vive en el libro en una de las dos; servir la
falta es negativa falsa. Lo que no vive en el libro en ninguna lengua es falta honesta, y si el puente cae entre
dos conceptos distintos del libro, se pregunta. Mis claves ya lo asumían: los 65 quedan como falsos de esa especie.
Revisé cada puente de las claves (gasolina ↔ Gas, súper ↔ Groceries, café ↔ Coffee, renta ↔ Rent, celular ↔ Phone
bill, comer afuera y restaurantes ↔ Eating out, tutorías ↔ Tutoring; gas ↔ Gasolina, groceries ↔ Súper, coffee ↔
Café, eating out ↔ Comida fuera, rent ↔ Renta, salary ↔ Salario, gym ↔ Gimnasio): cada uno cae en un solo concepto
de su libro, así que ninguna clave pasa a preguntar. Nada se mueve.

## Lo que no verifiqué

- El motor, no la app viva; sin oído ni cabezas. El idioma de la app se pasó como el de la mitad (en / es).
- Regla del juez añadida después de ver esta corrida y aplicada a los tres libros: cuando la respuesta es el desglose
  general del mes («Lo mayor», «The biggest») y la cifra de la clave no es la cabeza sino una categoría del
  desglose, cuenta como desvío y no como acierto. Movió aquí 23 filas (7 aciertos y 16 avisos faltantes a
  desvío), 7 en conversaciones y ninguna en el libro 5.
