# ACTA · CONTRAFACTUAL (Regla de 50, ola 1.3.568, 2026-12-03)

La familia: el mundo que no pasó y el mundo que se apaga. Dos bocas:
`contrafactualAnswer` (ask2.ts) — el pasado contrafactual («si no
hubiera…», con su veredicto de declaración cuando el mundo no se
puede medir) y el dejar-de medido («si dejo de gastar en…», promedio
mensual del filtro y su año) — y `ingresoContrafactualAnswer`, su
espejo sobre lo que entra (ola 43): la fuente que falta, nombrada o
resuelta por naturaleza, con el cierre típico con y sin ella y el
agujero mensual si la ausencia fuera de todos los meses. Las dos
viven dentro del bloque 0b de `answerSingle`, tras meta y reparto.

## El libro de la pasada (libro-contrafactual.mjs)

Tres meses (2026-08/09/10), foto a mano: existencias $600.00;
apartado total $600.00; comida rápida $180 en 3 líneas (boleto
$60.00; promedio medido $60.00 = 180 ÷ 3 meses del libro; año
$720.00); súper promedio $240.00 (720 ÷ 3), año $2,880.00; renta
$450.00, año $5,400.00; típicos por mediana: Negocio $500, Extra
$300, Salario $1,500; típico de entradas $2,300 y de salidas $760
(cierre típico $1,540); lo que queda de octubre, $500.00 (entran
1,500, salen 1,000 con el apartado contado como salida).

## El banco (banco-contrafactual.json)

35 de construcción: responde 22 · vecinas 5 · abstenciones 8.
Vecinas: hipotético, meta, historia, ahorros, proyección.
Abstenciones: sin filtro ni monto (falta-dato), «si dejo de
trabajar» (nadie), lo prestado a Carlos en pasado (nadie: lo
prestado no se disfraza de gasto), el hermano en tercera persona
(nadie), el monto sin ritmo (falta-dato), «no me entra nada» sin
fuente (falta-dato), dos filtros en una frase (aclaración), «si
gasto menos» sin cuánto (falta-dato).

## La corrida

14·17·4 → 22·11·2 → 27·5·3 → 32·3·0 → 33·1·1 → 34·0·1 →
**35·0·0**. Regresión acumulada del programa: 805/805 (23 bancos).
Pares: encargo-4 {1084,201,597} → {1084,200,598} y contraste
{164,8,20} → {165,7,20}, adjudicados frase a frase contra el motor
de la 567 (ver «Las fotos de pares»); cercas enmendadas con LA
ENMIENDA DE CONTRAFACTUAL. La suite completa leyó 4.815/4.815
tras enmendar una cerca vieja de banco.test.ts (U5): la
declaración de $0 nombra ahora el callejero entero («comida
rapida», no «comida») por la cura 12, y la cerca lo asienta con
su razón escrita. tsc en su base de 3.

## Las curas (todas marcadas «REGLA DE 50 DE CONTRAFACTUAL»)

1. **La puerta del bloque 0b era el oído sordo**: oía «without»
   y «habria» pero no el «sin (el|la|los|las|mi) » español ni las
   formas de dejar («sin gastar», «dejar de gastar», «dejando de
   gastar») — «Sin el gasto del súper, ¿cuánto tendría guardado?»
   moría antes de entrar, aunque cada familia de adentro la oía.
   La puerta solo abre el bloque; adentro cada familia juzga con
   sus propias puertas.
2. **La cascada reescribe el «once» inglés a «one»**: toda puerta
   escrita contra la forma del diccionario nace muerta; la rama
   del boleto único oye ahora «one a (month|week|year)». Probado
   con copia instrumentada del motor, no contra foldQ aislado.
3. **«fast food» entra como candidato EXACTO en filterHitOf**: en
   la bolsa débil de sinónimos perdía siempre contra el nombre de
   la categoría («food», exacto y más corto en la práctica); como
   candidato exacto gana por la ley de la coincidencia más larga
   (9 contra 4) cuando la frase lo trae.
4. **La cesión de ahorros ante el mundo que no pasó** se acotó dos
   veces: primero nació (el asiento de ahorros y la cabeza de
   ahorrosAnswer ceden ante las formas de escenario y ante el
   ritmo con horizonte), y después se le quitó el «would have /
   would i have» a secas, que mataba el AH-13 de ahorros («how
   much would I have?» es presente con premisa, no pasado
   contrafactual — la doctrina de la ola 60). Quedan los marcadores
   de pasado de verdad: hubiera, hubiese, habría, hadn't, if I'd,
   would've.
5. **Historia cede ante la forma de dejar**: su muerte nombrada de
   la exclusión acusaba «gastar» como un nombre ausente, y su rama
   llana leía «en un año» como período y servía la suma del año.
   La cláusula «sin gastar en…» nunca es una suma pasada: es el
   mundo que se apaga. La guarda vive en tres asientos de historia
   (exclusionIn, exclusionWithoutIn y la muerte nombrada) y en sus
   salidas honestas.
6. **Proyección cede ante la forma de dejar y ante el «sin el…»
   con palabra de ahorro**: servía su proyección de ritmo ($3,000)
   donde nadie proyectaba nada.
7. **La puerta de dejar se aprieta**: «si dejo/dejara/dejase»
   exige un verbo de gasto detrás — «si dejo de trabajar» recibía
   la declaración de $0 con «trabajar» nombrado como filtro
   callejero. Y gana la forma inglesa «without (spending|buying|
   paying)», que no existía.
8. **El veto de los dos filtros**: «si dejo de gastar en A y en B»
   es aclaración, no una respuesta sobre A. Vive dos veces: en
   splitCompound (el escenario único con una sola palabra de
   pregunta no se parte — partirlo convertía la segunda pata en
   una suma de historia que nadie pidió) y dentro de
   contrafactualAnswer (la cola tras «y en / and on» que también
   resuelve un filtro apaga la respuesta).
9. **La cadencia se lee pegada al monto**: los dos tokens que
   siguen al monto mandan; la frase entera solo decide cuando no
   hay cadencia pegada. «120 dólares al año…, ¿cuánto junto al
   mes?» se servía como 120 al mes por la cola de la pregunta, y
   «40 a month…, in a year?» se partía entre 12 por el horizonte.
10. **El espejo del ingreso abre por nombre**: la segunda puerta
    de ingresoContrafactualAnswer solo oía palabras genéricas
    (sueldo, negocio…); ahora también abre cuando la frase nombra
    un concepto de ingreso del libro («the extra»). «Nada» no
    nombra ninguno y sigue fuera. La primera puerta gana las
    formas de no vender (sell nothing, don't sell, no sales, not
    selling).
11. **El mundo del apartado que no fue**: «si no hubiera apartado
    nada» tiene su rama propia ANTES de la doble — el mundo es la
    existencia menos lo apartado ($0.00 en el libro de la pasada),
    no el doble.
12. **strayFilterWord nombra dos palabras**: «video games» se
    nombraba recortado como «video» en la declaración de $0.

## Las fotos de pares (adjudicación por diferencia)

Contra el motor de la 567 bajado de la rama source (commit
66a74efd), frase a frase, con el mismo arnés:

- **Encargo-4: UNA frase se mueve.** 04-es-0109 (meta/respaldo,
  lado respaldo): «¿Cuántos meses llevo cubiertos si dejo de
  ganar hoy?» — el contrafactual la robaba (mal) y ahora calla
  (sin). La puerta de dejar exige verbo de gasto y «dejar de
  ganar» no lo es. El bien no se mueve; ningún silencio se rompe.
- **Contraste: DOS frases se mueven, las dos a mejor.**
  «¿Estaría mejor mi ahorro sin el viaje de octubre?» pasa de
  silencio a bien (la puerta 0b con «sin el…» y la cesión de
  ahorros). «¿Cómo estaría mi ahorro si no le hubiera prestado a
  Carlos?» deja de vestirse de ahorros: lo prestado no se
  disfraza de gasto y su silencio es el honesto (la misma
  doctrina que el CF-30 del banco).
- Respaldo (banco 2): cero diferencias.

## Deudas y notas que esta pasada deja asentadas

- **DEUDA DE RESPALDO**: «¿Cuántos meses llevo cubiertos si dejo
  de ganar hoy?» (04-es-0109) calla hoy de las dos bocas: el
  contrafactual ya no la roba, pero la forma de respaldo de la
  frase tampoco la sirve la familia respaldo. Es superficie de
  respaldo; su pasada está cerrada (555) y la deuda queda para
  el próximo toque de esa familia.
- **El divisor asentado de monthlyAvgSpend es los meses del
  libro** (≤ la llave), no los meses con líneas del filtro: lo
  fija el veredicto de promedio («medido sobre N meses»). Las
  expectativas del banco se escribieron contra esa foto.
- **«house» en inglés no resuelve la categoría f-casa en
  filterOf** (CF-14: la frase del banco se escribió con «rent»).
  Nota para una pasada de filterOf, no curada aquí.
- **«supermarket» en inglés resuelve a la CATEGORÍA de alimentos**
  por el sinónimo asentado de la casa; el concepto responde a su
  nombre de la calle, «super» (CF-05, CF-15, CF-20 llevan «the
  super»). Ambigüedad de un libro real, dejada en pie a propósito.
- **Hueco de voz de proyección en inglés**: «How much do I save
  up if I set aside $300 a month for 6 months?» calla en inglés
  mientras el español la sirve (CF-27 usa la superficie que
  proyección sí sirve en inglés). Territorio de proyección.
- **El simulador de la casa es el de DEUDAS** (simuladorAnswer:
  verbos de pago + palabras de deuda + montos sobre payoffPlan);
  el ritmo de apartado con horizonte es proyección, no simulador.
  Aclaración asentada al escribir la vecina CF-27.
- La pista de la enmienda de la 566 (el veredicto roto de reparto
  sobre «Reparto 100 dólares entre 3 personas») sigue esperando
  la pasada de reparto; nada de esta pasada la toca.
