# ACTA · HISTORIA (Regla de 50, 2026-12-03)

La octava familia del programa. Banco: `banco-historia.json`, 35 de
construcción — **bien 35 · mal 0 · sin respuesta 0**. Composición:
responde 19 · vecinas 8 · abstenciones 8 (la cuota de abstención,
entera). Libro propio: `libro-historia.mjs` (tres meses, cada
término de la forma de respuesta calculado a mano: octubre sale
$1,111 en 9 gastos, entra $1,500; el año sale $2,731 y entra
$4,500).

Regresión acumulada del programa: **280 de 280** (ocho familias).
La foto del encargo 4 **no se movió**: bien 1.038 · mal 236 · sin
608, con la vecina de historia en su pin {77, 43, 75} — las curas
de esta pasada no tocan una sola frase de ese banco. El banco de
pares de contraste se movió por UNA frase, adjudicada contra el
motor en reposo de la 1.3.552 con diff frase por frase:
«How much did I get paid in October?» (ingreso/historia, lado
vecino) pasa de sin a bien; la cerca se enmendó con la historia
escrita en su cabecera (total 160 · 10 · 22; vecino 73 · 8 · 15).

## Las curas (todas en ask2.ts, en el discriminador)

1. **«gas» en inglés es la gasolina** (filterHitOf y filterDescOf,
   y la unión de ciudadanos): el sub «Gasolina» gana el rótulo de
   la calle «gas» como sinónimo, solo en inglés y con la condición
   de vida del arbitraje — un sub «Gas» con líneas sigue siendo el
   dueño de su palabra. Antes: «How much have I spent on gas this
   year?» nombraba la ausencia de «Gas» con $290 de gasolina
   sentados en el libro. La unión lleva su propio puente con la
   misma condición (entró antes que los candidatos de la
   estructura: a igual posición y largo, el ciudadano muerto no
   le gana al vivo).
2. **La puerta inglesa del ingreso aprende sus verbos de cobrar**:
   sumGate5 y el regex de ingreso de historia (y de su lista)
   oyen «receive», «get paid» y «earn» con la interposición de
   «money» («How much money did I earn this month?»), como la
   Ola 74 enseñó el pretérito de recibir en español.
3. **Confirmación: la vara y la fecha no son una afirmación** —
   la doctrina de la cantidad de tiempo se extiende en
   confirmacionAnswer: las frases de umbral («over $100»,
   «menos de $50»), las cantidades de fecha («February 30th»,
   «September 2019», «in 2019») y el pronombre «this one» se
   borran del texto que lee los montos. Confirmación juzga antes
   de enrutar y robaba las tres formas a la historia con
   veredictos como «no, fueron $0, no $100».
4. **El año dicho es un período** (periodOf): el mes nombrado
   honra el año que lo acompaña («septiembre de 2019» servía
   septiembre de 2026), el año desnudo («en 2019») es período de
   año, y el siglo nombrado («el siglo pasado», «last century»)
   es un tramo que el libro declara fuera de su alcance. El
   veredicto de alcance de la familia hace el resto.
5. **Las salidas honestas de la suma** (vetos en historiaAnswer):
   el gasto de otra persona nombrada («¿cuánto gastó mi
   hermano?», «la empresa» — servía MI mes entero; el inglés ya
   callaba), el tiempo infechable («cuando vivía en…»), el deber
   («¿cuánto debería gastar?», también en pasado) y el futuro
   simple con mes próximo («gastaré el próximo mes» — ojo: la
   reparación de la puerta convierte «gastaré» en «gastar», y el
   veto está escrito contra el texto reparado). Las cuatro
   formas callan en vez de disfrazar.
6. **La exclusión oye el nombre de la calle** (synonymExclusion,
   último oído de la exclusión en historiaAnswer): «sin la
   comida» moría nombrada porque citizenByName no conoce el
   puente de sinónimos que el filtro sí consulta; si la primera
   palabra del segmento es una voz del puente y la categoría
   lleva líneas, la exclusión es esa categoría.
7. **La excepción se lee antes que la segunda exclusión**: en
   inglés «except» es marcador de las dos, y «excluding food,
   except transport» perdía su excepción comida como segunda
   resta. La excepción se retira primero del texto donde la
   segunda exclusión busca; el álgebra de la Ola 74 no cambia
   (la excepción vacua no se anuncia: H3-01 queda en $640 en los
   dos idiomas).
8. **Comparar: la forma con «o» y la de «¿cuánto más…?»** — la
   rama de un filtro contra su pasado (Ola 67) aprende el
   marcador alternativo («este mes o el pasado», «or last
   month»), y la suma desnuda de la puerta 5 lleva un veto de
   marco comparativo para no robarle a comparar su mitad
   («¿cuánto más gasté en alimentos este mes que el pasado?»
   servía un solo lado, y cada idioma servía un lado distinto).
9. **El mes antepasado y «antes de ayer»** (periodOf): «el mes
   antepasado» caía al mes en curso (agosto, $200 en comida, es
   la respuesta) y «antes de ayer» caía en ayer (la rama de
   antier no traía la forma de tres palabras).

## La tensión asentada

HI-14 («¿Cuánto gasté?» a secas): el registro manda silencio
para la pregunta sin período ni filtro («cae a how o pide el
período»); la familia sirve el mes en curso **nombrándolo** en
el veredicto, que es la forma que el banco de la casa ya medía.
Se banca la forma servida y la tensión queda escrita aquí: si
Oscar falla por el silencio del registro, la cura es una
pregunta de vuelta en esta puerta, no un parche.

## Deudas nombradas (sin cura en esta pasada)

- **La excepción inglesa sobre concepto libre** («except the
  market»): el concepto «Mercado» no tiene nombre en inglés en
  el libro y la excepción no re-incluye (HI-16 va con cifras por
  idioma). Es la clase del puente de nombres de calendario —
  una traducción de conceptos libres es un diseño, no un
  ensanchamiento.
- **El asiento de la exclusión fuera de historia**: el §20 del
  seguimiento y las demás puertas que llaman a exclusionIn
  siguen sin oír el nombre de la calle en la exclusión; la cura
  vive en el asiento de historia.
- **«gas» en citizenByName**: la exclusión y la excepción
  resuelven por citizenByName, que no lleva el puente nuevo; la
  unión y el filtro sí. «Sin el gas» en inglés queda como estaba.
- **El calificador de lugar se cae** («en comida en el
  restaurante de la esquina», «en el extranjero»): la familia
  suma el ciudadano que oye y el lugar no se nombra en el
  veredicto (en español «extranjero» al menos muere nombrado
  como palabra extraviada; en inglés «abroad» ni eso). La clase
  del medio de la Ola P4: lo que el libro no anota no se puede
  medir, y aquí ni se declara.
- **«¿Cuánto entró de la venta de la casa?»**: los gemelos
  divergen (español: $0 en la categoría Casa; inglés: el ingreso
  total) — la fuente nombrada no resuelve en ninguna de las dos.
- **La etiqueta inglesa de comparar** («On That spending»): la
  rama de un filtro contra su pasado nombra el filtro por una
  palabra que solo oye tras «en/in»; en inglés el filtro llega
  tras «on» y el veredicto usa el rótulo genérico. Las cifras
  son las buenas; el nombre es deuda de redacción.
- **H4-10** («¿Cuánto entró el año pasado?»): el español cae en
  la boca de la comparación anual (declara el año vacío y da el
  tramo de este año) y el inglés en el veredicto de alcance —
  dos formas honestas y distintas; no se bancó el par.

## El Espacio Lógico, en corto

Las sondas corrieron 96 frases en cuatro rondas (las caídas de
arriba salen de ahí). Lo que el espacio dejó al desnudo: la
familia era ancha en su centro (períodos, filtros, exclusiones,
uniones, umbrales — todo medido y bien) y sorda en sus bordes
de idioma (los verbos ingleses de cobrar, el «gas», la
excepción comida por la segunda exclusión) y en sus bordes de
honestidad (el futuro, el deber, la otra persona y el tiempo
infechable recibían el mes en curso disfrazado). Las curas son
de discriminador: ninguna frase entera quedó parcheada.
