# ACTA DE ACCIONES — Regla de 50, familia 22 (2026-12-03)

## El libro (libro-acciones.mjs)
KEY 2026-10 · TODAY 2026-10-22 · USD · tasa 36.6243.
Salario +$1,500.00 · renta −$450.00 · súper −$250.00 ·
remesa a Mamá −$170.00 (día 3, to «mama», sub
f.remesas.envios). Queda $630.00 · promedio de remesas
$170.00 (un mes con envíos). Personas de remesa: Mamá y
Carlos (addRemitPerson).

## El motor
`accionesAnswer` (ask2.ts:13793), asiento 8b tras el
patrón de remesas: puerta de verbo de envío + INTENCIÓN
(quiero/voy a/necesito/… o el imperativo en primera
persona al inicio; la pregunta interrogativa pura jamás
dispara). Con montos: la cuenta de los traídos con su
pieza por destino y tres acciones propuestas (remesas.
personas, cambio.mesa, captura.bandeja) — propone, el
toque dispone, nada se envía ni se guarda solo. Sin
monto, con persona o con «quiero»: propone la acción y
pide el monto. La persona no registrada no recibe la
remesa de otra: la propuesta cae a genérica.

## Las curas (con «REGLA DE 50 DE ACCIONES» en ask2.ts)
1. **La puerta no oía el texto reparado**: repairGateTypos
   vuelve «mandar» en «manda», y la puerta que solo oía
   mandar/mando dejaba morir «quiero mandar 300 a mamá»,
   «voy a mandar 120 a Carlos» y el imperativo «Manda
   30…» — la misma clase de colisión que «recibe→receive»
   y «made→mande». La puerta oye ahora «manda».
2. **La intención inglesa era pobre**: la lista conocía
   i want / i need / i'm going y nada más — «I'd like to
   send», «I have to send» y «I'm thinking of sending»
   callaban con su intención dicha. Entran i'd like, i
   have to, i'm thinking, i'm planning, i plan, i intend.
3. **El objeto nombrado manda**: «quiero enviar un
   paquete a Nicaragua» y «quiero mandar un mensaje a
   mamá» proponían REMESAS (la segunda, a una persona
   registrada) — lo que se envía no era dinero. El veto
   de objeto (paquete, mensaje, correo, carta, foto,
   regalo, informe y sus formas inglesas) cierra la
   propuesta: sin objeto nombrado o con dinero, la
   intención sigue proponiendo.
4. **La persona se oye por su parentesco en el otro
   idioma**: «I want to send money to Mom» caía a
   propuesta genérica porque el libro guarda «Mamá» y el
   escaneo no traducía. Mamá↔Mom y Papá↔Dad entran como
   agujas del escaneo, con frontera de palabra.
5. **«per» entra al vocabulario de función de la puntería
   de remesas** (REMIT_FUNCTION_WORDS): «how much do I
   send in remittances per month?» acusaba a «per» como
   persona desconocida y la pregunta moría en la negativa
   — «per» es el «por» inglés de la cadencia, jamás un
   nombre en esa caminata.
6. **La tasa a secas oye «a cuánto está»** (tasaAnswer,
   que sella conversor): su puerta conocía «a cómo está»
   y «what's the rate», pero «¿a cuánto está el dólar
   hoy?» y «what's the dollar at today?» callaban en los
   dos idiomas. Entran a cuánto está, how much is the
   dollar y what's the dollar.
7. **El «wants» verbo sale de la puerta de gustos**: el
   asiento 2 oía el sustantivo wants (el cubo de deseos)
   y también el verbo — «my brother wants to send 100
   dollars to Mom» recibía el chequeo de gustos de un
   envío ajeno («no cabe como gusto: tienes $0.00
   libres»). La forma «wants to» + verbo ya no abre la
   puerta; el cubo nombrado («my wants», «for wants»)
   sigue suyo.
8. **La suma inglesa invertida entra a la voz de la suma**
   (calculadora): «I want to know how much 50 plus 50
   is» no casaba ninguna voz (el «how much» abre y el
   «is» cierra tras la cuenta) y callaba.

## La frontera medida
La tasa a secas («¿a cuánto está el dólar?») la sirve
CONVERSOR con su propio sello (tasaAnswer devuelve
familia conversor): la familia tasa del registro es la
tasa de ahorro y de las tarjetas, no la del cambio — el
banco de acciones lo fija así (AC-27) y la pasada de
tasa lo juzgará en su casa.

## Deudas que esta pasada deja nombradas
Ninguna nueva: el reparto roto de la pasada de
calculadora sigue esperando su pasada, y la puntería de
remesas ganó «per» sin perder su negativa para los
nombres de verdad.
