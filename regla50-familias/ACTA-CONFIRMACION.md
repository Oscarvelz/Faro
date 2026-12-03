# ACTA DE CONFIRMACIÓN — Regla de 50, pasada 570 (2026-12-03)

Familia: **confirmacion** — «Confirmación: juzgar la afirmación del usuario» (questionbank.ts:347).
Motor: `confirmacionAnswer` en ask2.ts (asiento 0c, juzga antes de enrutar): lee la afirmación
(sujeto + cifra/lado) y la juzga contra su motor — sí exacto, o no con la cifra real y la
diferencia. Brazos: (a) el guardado contra el stock, (b) el gasto contra historia
(período × filtro), (c) la comparación afirmada entre dos que me deben. Sin cifra y sin
comparación no hay premisa: no se juzga. Confirmar un pago concreto es ya-pagué.

## El libro de la pasada (libro-confirmacion.mjs)
KEY 2026-10, TODAY 2026-10-22, USD. Foto a mano, antes de correr:
- Guardado (stock): **$600.00** — Apartado $200 en ago, sep y oct.
- Gasto de octubre (salidas no-ahorro): **$1,040.00** en 6 líneas — Renta $450 (10-01),
  Pago tarjeta $100 (10-05), Súper $250 (10-10), Zapatos $80 (10-12), Comida rápida $60
  (10-15), Pago tarjeta $100 (10-18). Salario $1,500 (10-05). Queda del mes **$260.00**.
- Ayer (2026-10-21): ninguna salida — el cero de ayer es VERDAD.
- Septiembre: gasto **$680.00** (Renta $450 + Súper $230; su Apartado $200 es ahorro, fuera).
- Pagos de tarjeta: 2 × $100 — el «dos veces» de la tarjeta es VERDAD; el de la renta, FALSO (1).
- Me deben: Carlos **$200.00** (prestado $300 el 2026-09-10, abono $100 el 10-10), Alvin **$50.00**.
  Mamá es persona de remesas, sin deuda.

## Corridas
27·6·2 → 32·0·3 → **35·0·0** (responde 17 · vecinas 8 · abstenciones 10).
Regresión acumulada: **875/875** (25 bancos × 35; la pasada cazó 7 caídas de compuesta,
curadas por enmienda del banco, ver abajo). Suite completa: ver el asiento de la ola 570.
Pares contra el motor en reposo de la 569 (commit eac13897): **movimiento cero** —
encargo-4 idéntico {1084, 200, 598} con la lista de caídas idéntica (diff 0), contraste
{165, 7, 20} y respaldo byte a byte iguales. Ninguna cerca de pares se enmendó.

## Las curas (todas con la marca «REGLA DE 50 DE CONFIRMACIÓN»)
1. **El rótulo de la calle «shoes»** (filterHitOf): la afirmación inglesa «Did I spend $100
   on shoes?» no resolvía filtro y se juzgaba contra el mes entero ($1,040 por los $80 de
   los zapatos). «shoes» entra como candidato del concepto VIVO «Zapatos», la misma ley
   que «gas» por la gasolina (historia) y «fast food» por la comida rápida (contrafactual):
   el más largo manda y no existe en libros sin ese concepto.
2. **La clase tarjeta/card en la rama (b)**: «pagué $200 de la tarjeta» no resuelve filtro
   (tarjeta no es un concepto de la estructura) y se juzgaba contra el mes entero. Sin
   filtro resuelto, la clase nombrada acota la bolsa a las líneas que la nombran — la
   misma lectura que la rama de las dos veces ya hacía.
3. **La puerta de ya-pagué cede la cifra con período**: su cesión de la suma (seguro)
   pedía «cuánto»; «Did I pay $200 on the card this month?» trae cifra afirmada y marco
   de período, y la puerta respondía «no lo encuentro pagado» leyendo la tarjeta como un
   pago suelto. La cesión se ensancha: (cuánto | cifra) + período → cede. La cifra sin
   período («did I pay $200 for the rent?») sigue siendo de ya-pagué: su trabajo es
   encontrar la línea, no juzgar el monto.
4. **Deudas no sirve media comparación**: «¿Mamá me debe más que Carlos?» encontraba a
   Carlos en el lado de los que me deben y devolvía su cifra sola. La rama «me debe»
   excluye el marco comparativo (mas que | more than): la comparación afirmada la juzga
   confirmación antes de enrutar, y con un lado ausente nadie la sirve a medias (la
   frase enmendada calla en los dos idiomas).
5. **El veto del tercero en confirmación**: «Mi hermano tiene $1,000 guardados, ¿verdad?»
   se juzgaba contra MI stock y salía corregida con mi cifra. Sujeto en posesivo de
   parentesco o sociedad (mi/su hermano… · my/his/her/their brother…) → la familia cede
   entera; el dato de un tercero es falta y lo declara su propia puerta.
6. **El «pay» desnudo en la rama (b)**: la señal oía «did i pay» pero la rama solo traía
   «paid» — la afirmación inglesa con su cifra caía en silencio entero (el español
   entraba por «pague», la forma reparada). «pay» y «buy» entran con frontera de palabra.
7. **La negación inglesa en la puerta del total de deudas**: «I don't owe Carlos anything
   anymore» no trae «i owe» y la contradicción de la rama (Carlos está en el lado
   contrario) quedaba sin servir en inglés. La puerta oye don't owe / do not owe; el
   cuerpo de la rama no cambia.

## Enmiendas del banco (con su razón)
- **CFN-20**: la forma original («Ya no le debo nada a Tía Rosa») nombraba a una persona
  ausente del libro de ESTA pasada y callaba en los dos idiomas: la captura de deudas
  pide «le debo a» pegado y «nada» se interpone. Se reescribió como la contradicción con
  Carlos (vecina deudas, $200.00) — la declaración de la persona ausente ya la fija el
  banco de deudas (DE-18/19).
- **CFN-25**: «Me quedan $260 este mes, ¿verdad?» calla en los dos idiomas — la queda
  afirmada no la juzga nadie (ver deudas). Pasó de vecina total a abstención falta-dato:
  el silencio es honesto hoy; disfrazarlo de respuesta, no.
- **CFN-30**: la intención de gasto futuro («voy a gastar menos, ¿verdad?») la contestaba
  síntesis con la proyección del ritmo — no juzga la afirmación (ver deudas). Se reescribió
  como intención sin dinero (viajar a Managua), que calla en los dos idiomas.

## Enmienda al banco de compuesta (7 entradas)
CO-01, CO-02, CO-06, CO-07, CO-10, CO-13 y CO-16 fijaban en inglés la AUSENCIA NOMBRADA
de «shoes» («el concepto libre no vive en un libro en español»). La cura 1 la dejó sin
verdad: con el rótulo de la calle, la pata inglesa contesta con su cifra ($80.00) y el
veredicto nombra «shoes» en inglés. Las cifras inglesas de las siete entradas se
enmendaron a $80.00 y la sustancia de CO-01 reescribe la doctrina: la ausencia nombrada
queda para lo que el libro no trae en ningún idioma.

## Deudas que esta pasada deja asentadas
- **La queda afirmada no tiene juez**: «Me quedan $260, ¿verdad?» es cierta en este libro
  y calla. Confirmación juzga guardado, gasto y comparación; la queda es un cuarto sujeto.
  Su casa natural: la extensión de esta familia o la pasada de total — no se cura desde
  otra pasada.
- **Síntesis contesta la intención como proyección**: «El mes que viene voy a gastar
  menos, ¿verdad?» recibe la proyección del ritmo ($1,465.45) sin juzgar la afirmación.
  La pasada de síntesis (la que sigue) debe mirar la forma de afirmación («¿verdad?»)
  sobre su rama de proyección.
- La deuda de ya-pagué con el «rent» inglés (asentada en el acta de deudas) sigue intacta;
  esta pasada no la tocó.
