# ACTA DE SEGURO — Regla de 50, familia 20 (2026-12-03)

## El libro (libro-seguro.mjs)
KEY 2026-10 · TODAY 2026-10-22 · USD · tasa 36.6243. La pieza
Primerica (kind «ins») con su plan escrito: prima $45.00 al mes,
cobro el día 15, sale de la «Cuenta del banco» (pieza acct del
catálogo), inicio 2023-03-10, beneficiarios María José y Carlos.
Líneas de prima: $45.00 el 15 de septiembre y el 15 de octubre
(serie «prima-vida», Seguros · Vida). Fondo de emergencia $300.00
(tres apartados de $100). El mes: salario $1,500.00, renta
$450.00, súper $250.00. Cifras de mano: prima $45.00 · pagado en
el año $90.00 · ahorros $300.00 · queda $655.00.

Trampa de fixture medida: las líneas viven en `state.months`,
no en una lista plana — la primera versión del libro las puso
en `l.lines` y todo el motor leía un libro vacío (ahorros
$0.00 con el fondo puesto). Segunda trampa: un apartado con
`fund: "saldo"` y sin `fundHost` queda prendido de una cuenta
que no existe y sale del stock; sin el campo, cuenta.

## El motor
`seguroAnswer` (ask2.ts:1270), llamada desde su asiento con la
puerta /(seguro de vida|life insurance)/. Ramas en orden: la
cesión de lo pagado en un período (historia) → la declaración
sin pieza ni líneas → LA LEY → la cobertura (nueva) → cuándo →
cuenta → beneficiarios → desde cuándo → gasto fijo (nueva) →
la prima → el resumen de existencia. Todo sale de la pieza y
su plan; el dato que el plan no trae se dice ausente.

## Las curas (todas con «REGLA DE 50 DE SEGURO» en ask2.ts)
1. **La puerta del cuándo en inglés** no oía «when is my life
   insurance charged?» (pedía «when is it charged»): la rama
   suma la forma con el cobro nombrado a distancia, el
   «próximo cobro» y la cadencia («cada cuánto», «how often»).
2. **falta declaraba precio de calle el costo de MI seguro**:
   su veto de lo propio pedía «my» pegado a «insurance» y la
   frase trae «my LIFE insurance». El veto nuevo cede ante el
   posesivo con el seguro nombrado a distancia; el genérico
   sin posesivo sigue siendo de la calle y falta lo declara.
3. **El asiento del ya-pagué robaba las sumas de un período**:
   «how much have I paid… this year?» recibía el «sí, está
   pagado» con la prima del mes. El asiento cede ante la
   suma con su marco: el conteo («cuántas / how many») cede
   siempre, y el «cuánto / how much» cede cuando trae
   período (mes nombrado, el año, desde, hasta). El «how
   much did I pay in rent?» desnudo sigue siendo del
   ya-pagué por el fallo de la ola P5 — la primera versión
   del veto, sin marco, rompió esa cerca asentada y la
   suite lo cazó: el veto final lleva el marco escrito.
4. **La cobertura recibía la prima**: «¿cuánto es la
   cobertura?» caía en la rama de la prima por su «cuánto
   es». Rama nueva: la cobertura vive como texto en la nota
   de la pieza; si la nota la trae, se cita; si está vacía,
   se dice — y se distingue de la prima.
5. **El resumen era un cajón de sastre**: toda frase con
   «seguro de vida» que no casaba con una rama recibía el
   resumen de la pieza — el ya-pagué (SG-24), el último cobro
   y el conteo de primas incluidos. El resumen ahora SOLO
   responde la forma de existencia; lo demás cede.
6. **Cesiones de cabeza**: el cómo de cancelar (es del
   Manual), la prima del año que viene (el plan trae la de
   hoy), la prima que subió (comparación de historia) y la
   póliza de otra persona nombrada (falta la declara en
   inglés; en español historia la robaba — ver deudas).
7. **La ley gana bocas**: «está dentro de mis ahorros», «lo
   llevo metido en la póliza», «valor en efectivo» — la
   puerta oye «cash value» aunque la capa de reparos lo deje
   en «cash vale», y «what is my life insurance worth?».
8. **Los beneficiarios oyen el «recibe» reparado**: la capa
   de reparos pasa «recibe» a «receive» en el texto plegado
   y la puerta no lo oía — la misma enfermedad que
   «made»→«mande» en recencia.
9. **La prima gana bocas**: «cuánto me descuentan», «how
   much does … cost» con el seguro entre el verbo y el
   costo; rama nueva del gasto fijo («¿es un gasto fijo?»
   se responde sí en una línea).
10. **La mutación «cueta» llega a la cuenta**: la onda
    hostil de mutaciones caza «¿De qué cueta sale mi seguro
    de vida?» — «cueta» es excepción declarada (ata cuenta
    y cuesta) y, con el resumen ya estrechado a la
    existencia, la frase quedaba sin casa; la puerta de la
    cuenta oye ahora «cueta sale / se cobra» en el contexto
    del seguro, donde la lectura es la cuenta de cobro.

## El encargo 4 y el contraste, adjudicados
Foto {1071,216,595} → {1084,201,597}; vecina historia
{77,43,75} → {90,28,77}; contraste {162,10,20} → {164,8,20},
su vecina {73,8,15} → {75,6,15}. Método: el clon del motor
en reposo (la 564 con solo las piezas de seguro revertidas a
mano, una por una) reproduce las dos fotos anteriores
exactas; la diferencia de caídas son QUINCE frases, todas la
misma forma — sumas de un período en inglés que el ya-pagué
robaba — trece al bien, dos al silencio, ninguna caída
nueva, ningún silencio movido. Cercas enmendadas con «LA
ENMIENDA DE SEGURO» escrita en sus cabeceras.

## Deudas que esta pasada deja nombradas
(a) **historia responde preguntas de futuro y de terceros
con sumas del pasado**: «¿cuánto pagaré el año que viene?»
recibe el año sumado; «el seguro de mi hermano, ¿cuánto
cuesta?» recibe mi prima del mes sumada; «¿cuánto me
reembolsa si lo cancelo?» y «¿cuánto tarda en pagar?»
reciben la suma del mes. La cesión de seguro las suelta;
historia las agarra. Su pasada manda.
(b) **La divergencia de recencia D04**: «¿cuándo fue el
último cobro?» la sirve recencia en español y calla en
inglés.
(c) **series en inglés** responde la pregunta del cambio de
prima hablando de suscripciones; su pasada.
(d) **La forma de existencia no distingue el empleador**:
«¿tengo seguro de vida por mi trabajo?» recibe mi pieza —
la póliza del empleo no vive en el libro y la puerta de
existencia no la separa.
(e) El conteo de primas pagadas (SG-31) calla en los dos
idiomas: historia suma montos y el conteo cuenta
ciudadanos; el conteo de líneas de una clase no lo sirve
nadie todavía.
