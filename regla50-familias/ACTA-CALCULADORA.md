# ACTA DE CALCULADORA — Regla de 50, familia 21 (2026-12-03)

## El libro (libro-calculadora.mjs)
KEY 2026-10 · TODAY 2026-10-22 · USD · tasa 36.6243. La
calculadora no toca el libro: el libro existe para las
vecinas. Salario +$1,500.00 (kind «income-fixed» — con
«income» a secas la queda del hipotético leía el mes en
negativo: la clase del ingreso fijo es la que el motor lee),
renta −$450.00, súper −$250.00. Queda $800.00 · sin la renta
$250.00 · promedio del súper $250.00 · 100 dólares =
C$3,662.43.

## El motor
`calculadoraAnswer` (ask2.ts:5803), en su asiento tras meta,
reparto y el contrafactual. Ramas: la diferencia firmada por
el verbo de cada monto, el reparto anónimo, las fracciones
compuestas y simples, el porcentaje en dígitos y en
palabras, la propina con la base antes, el ritmo entre
cadencias, y el espacio T15 cercado (el cambio porcentual en
los dos órdenes, potencias y raíces en palabras, el promedio
de números dados, la expresión entera con paréntesis y
precedencia declarada), la operación desnuda de la caza y la
suma pura. Toda respuesta lleva su nota: es aritmética de la
pregunta, el libro no se tocó.

## Las curas (con «REGLA DE 50 DE CALCULADORA» en ask2.ts)
1. **El marco T15 no oía la moneda tras la base**: «15% más
   de 200 dólares» dejaba «dolares» fuera del marco, la
   puerta del cambio porcentual no cerraba y la SUMA
   fabricaba $215 (200 + 15). Las palabras de moneda
   (dolares, dollars, pesos, cordobas) entran al marco: la
   cuenta da $230 en los dos idiomas.
2. **El ritmo inglés no oía «a week / a month»**: la
   cadencia solo conocía «per week / weekly» y «per month»;
   «50 dollars a week per month» y «200 a month per year»
   callaban. Las tres formas entran a la puerta y a la
   lectura del origen.
3. **El promedio de dados rompía con la coma de Oxford**:
   «the average of 10, 20, and 30» dejaba el «and» como
   token suelto tras la coma y la lista no cerraba. El paso
   del separador consume ahora la coma y su «and/y».
4. **La raíz de un negativo contestaba la del positivo**:
   el tokenizador pierde el signo y «la raíz cuadrada de
   -9» recibía «es 3» — otra cuenta, fabricada. La puerta
   lee el signo en el texto crudo tras el «de» y dice la
   imposibilidad en llano, como la división entre cero.
5. **El reparto anónimo inglés gana «among»**: «split 100
   dollars among 3 people» no encontraba el número de
   partes (la puerta solo oía en/entre/into).
6. **La exclusión inglesa gana «not counting»**
   (exclusionIn): «how much did I spend not counting rent?»
   servía la renta misma ($450) — la exclusión no oída
   invertía la cifra, la clase que la sonda de 2026-11-25
   ya había condenado con «without». Con el operador nuevo
   la suma es $250 con la renta nombrada como excluida.
7. **El promedio con ciudadano se mide sobre el ciudadano**
   (promedioAnswer): «mi gasto promedio en el súper» se
   medía sobre el gasto entero ($700) y la cifra salía con
   el alcance cambiado — la enfermedad que el ritmo con
   ciudadano ya había curado en la misma función. Con
   filtro resuelto el promedio es el del ciudadano y se
   nombra; un filtro sin líneas se declara, no se promedia
   un cero disfrazado.
8. **La fracción de un dato del libro sale de historia por
   su salida honesta** (historiaAnswer): «¿cuánto es la
   mitad de mi salario?» servía el salario entero ($1,500)
   por la mitad pedida. La forma «cuánto es + fracción»
   calla en historia en vez de servir el dato entero; la
   fracción sobre el libro no la sirve nadie todavía.

## Deudas que esta pasada deja nombradas
(a) **REPARTO sirve una cuenta rota en su forma nombrada
con personas**: «Reparto 100 dólares entre 3 personas» y
«Divido 100 dólares entre 3 personas» reciben de reparto
«La cuenta de $100.00 entre 2: 3 $50.00 · ¿ $50.00» — lee
el «entre 3» como un reparto entre dos y el veredicto sale
malformado. La forma anónima («en 3 partes») es de la
calculadora y sirve bien. La pasada de reparto manda.
(b) El interés de un monto suelto sin tasa (CA-32) calla en
los dos idiomas: nadie declara que falta la tasa — falta
podría decirlo en su pasada.
