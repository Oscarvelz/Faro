# ACTA · SEGUIMIENTO — Regla de 50, familia 5 de las desnudas (2026-12-02)

## La familia

«Seguimiento: la misma pregunta, un eje cambiado» (questionbank.ts:861). La caja
recuerda la última familia y sus ranuras; el seguimiento vuelve a ejecutar la
misma familia cambiando UN eje — período, ciudadano, persona, cuenta,
exclusión — y la forma debe ser SOLO el eje. Sin pregunta previa, un
seguimiento suelto no significa nada y no se adivina: silencio honesto.

La maquinaria tiene tres capas, todas en ask2.ts: (1) `answerFollowUp` sobre el
`AskFrame` (period1 | compare2) con sus verbos en orden — sanar la exclusión
del marco, la exclusión del propio turno, proyectar, desplazar, explicar,
ensanchar, descomponer, excluir, estrechar; (2) la reescritura del hilo
(`followUpRewrite`, Ola 75) que sustituye un eje de la pregunta guardada
(período, persona, cuenta, ciudadano, exclusión) con su guarda de solo-ejes;
(3) `porqueResult`, la reparación honesta cuando un turno suena a ajuste y
ninguna capa lo aplica: explica los ejes SIN traer las cifras de la pregunta
anterior.

## El banco

`banco-seguimiento.json`: 35 de construcción (SE-01…SE-35), en cadena — cada
entrada trae su `previa` (y a veces una `intermedia`) y se juzga el turno del
seguimiento. El corredor se extendió con el patrón exacto de la caja
(`answerFollowUp` con el marco vivo; si cede, la cascada con convo y marco
enhebrados; marco y convo solo se renuevan cuando el turno contesta).
21 responde · 6 vecinas · 8 abstenciones (los seguimientos sueltos, sin marco).
Las respuestas esperadas se fijaron antes de correr, a mano sobre
`libro-seguimiento.mjs` (octubre: total $1,209.99 · sin renta $759.99 · súper
$340.00 · tiendas $540.00 · casa $499.99; septiembre: total $900.00 · sin renta
$450.00 · súper $200.00 · gasolina $100.00 · remesa Mamá $150.00).

**Primera foto: bien 32 · mal 3 · sin respuesta 0. Foto final: bien 35 · mal 0
· sin respuesta 0.**

## Las tres caídas de la primera foto, y su cura en el discriminador

1. **SE-04 EN** — «No, in September» caía en la reparación. La guarda de
   solo-ejes de la reescritura acepta las muletillas de `FOLLOWUP_STOP`, que
   traía las preposiciones de envoltura del español («en», «de», «a») y del
   inglés solo «at»: faltaban «in» y «on», las gemelas inglesas de «en».
   Cura: «in» y «on» entran a `FOLLOWUP_STOP`. (La misma falta tumbaba
   **SE-18 EN**, «And on fuel last month?»: quitados el período y el
   ciudadano quedaba «and on», y «on» no era envoltura para la guarda.)
2. **SE-22, los dos idiomas** — «¿Cuánto debo en total?» tras una previa de
   historia la servía historia: el verbo de ensanchar del §20 disparaba sobre
   cualquier turno que contuviera la marca «en total», aunque el turno fuera
   una pregunta nueva entera. La doctrina del registro ya lo decía: la forma
   debe ser SOLO el eje. Cura: `soloEjeAncho` — quitada la marca, el turno
   debe quedar en puras muletillas; una palabra de contenido («debo», «owe»)
   acusa la pregunta nueva y el §20 cede a la cascada, que sirve deudas
   ($700.00).

## El Espacio Lógico de la sonda (antes del banco)

La sonda de ~150 cadenas, en los dos idiomas, dejó ocho curas antes de que el
banco existiera:

1. **El ciudadano de la calle nombra su clase al estrechar** —
   `spokenSynonymHit` se extrajo de `spokenSynonymFilter` devolviendo también
   el descriptor («el súper» → la categoría Alimentos, con su condición de
   vida: la categoría debe tener líneas en algún mes). Antes, el acierto de
   historia por sinónimo llevaba descriptor nulo y el marco nacía sin
   ciudadano que estrechar.
2. **Los sinónimos también viven en las tablas del §20** — `filterDescOf` y
   `filterHitOf` aprendieron «supermercado», «super», «supermarket»: la
   lectura de estrechar solo mira esas tablas y «¿y en el súper?» moría en la
   reparación.
3. **La revocación no se estrecha** — «Con la renta, mejor» sobre un marco
   con exclusión viva lo leía estrechar como «solo en Renta» y servía $0.00
   sobre el pool que la excluye. Cura: `answerFollowUp` cede el turno a la
   cascada cuando reconoce la forma cerrada de la Ola 75 (con/with + el
   ciudadano excluido exacto + solo muletillas).
4. **El marco de concepto** — un filtro de concepto libre («el súper», «los
   zapatos»), la manera más natural de preguntar, nacía SIN marco (el acierto
   de concepto lleva descriptor nulo) y los verbos de solo-marco (ensanchar,
   proyectar) morían sobre él. `AskFrameFilter` ganó el tipo «concept» y
   `frameConceptOf` lo acuña solo cuando `FILTER_META` marca el filtro como
   no estructural con etiqueta; las palabras aprendidas y las clases quedan
   sin marco, como estaba asentado.
5. **La proyección repite el ritmo del marco, no el del mes** —
   `proyectarSeguimiento` recompone su alberca desde el marco (período,
   dirección, filtro, exclusión) vía `historiaPool`: proyectar desde la
   pregunta del súper sirve $340.00, no los $1,209.99 del mes entero.
6. **El ciudadano que se añade** — el intercambio exigía un ciudadano viejo
   en la pregunta guardada; «¿Y en el súper el mes pasado?» sobre «¿Cuánto
   gasté este mes?» moría en la reparación. La reescritura ganó el eje de
   INSERCIÓN: el ciudadano se cose antes de la frase de período que la
   pregunta reescrita lleva, o al final si no lleva ninguna, y su eco lo
   declara («añadí solo el ciudadano»).
7. **`frameCitizenIn` oye «at» y el sinónimo de la calle** — el segmento tras
   «at» se lee, y si `citizenByName` no resuelve, el puente de sinónimos
   (`spokenSynonymHit`) resuelve «supermarket» guardando la palabra del
   usuario en la pregunta.
8. **La costura bilingüe de la exclusión (la caída más honda)** — el abrazo
   de concepto de un sub cubre los nombres de los dos idiomas SOLO si quien
   llama pasa el nombrador del otro idioma. La puerta fresca lo pasa; la
   maquinaria del seguimiento no: la exclusión inglesa «without the rent»
   resolvía el sub Rent con el abrazo limitado al inglés, el concepto
   «Renta» quedaba fuera, la exclusión excluía $0.00 anunciando que excluía,
   el desplazamiento servía septiembre CON la renta, y la sanación del marco
   juzgaba la exclusión viva por muerta y la borraba (la revocación inglesa
   caía entonces en estrechar: «solo en Renta, $450.00»). Cura en los tres
   asientos de reconstrucción: la sanación del marco, `frameExclusionFn` y
   el `exclusionIn` del §20 (con la alberca de desempate del marco) pasan
   `otherNamer`. Y la revocación aprendió a retirar la cláusula inglesa:
   `revokeRewrite75` solo buscaba « sin » en la pregunta guardada; la forma
   « without X» sobrevivía a la reescritura y servía la misma cifra revocada.

## Lo que la sonda dejó asentado sin cura

- «Muéstrame septiembre también» SUELTO lo sirve historia fresco: trae su
  propio ancla de mes; no es un seguimiento y no es una caída.
- Un ciudadano sin líneas estrecha honesto: Mascotas existe en la estructura
  sin líneas; la forma fresca declara el libro vacío y la estrechada sirve
  $0.00 nombrado bajo Mascotas.
- Los turnos irresolubles sobre marco vivo van a la reparación honesta
  («¿Y Ana?», «¿Y en el mercado?», «¿Y en septiembre del año pasado?»): la
  reparación nombra los ejes y no trae cifras — la cura P3 se sostiene.
- El turno nulo («Gracias») calla y el marco sobrevive; el seguimiento
  posterior sirve igual (SE-19 lo cerca).

## Cierre

- Banco seguimiento: **bien 35 · mal 0 · sin respuesta 0**.
- Regresión acumulada de las cinco familias desnudas (gustos + agenda +
  puente + compuesta + seguimiento): **175 de 175**, cero regresión.
- Suite definitiva (run548.sh, 5 grupos): **4,815 de 4,815**, cero caídas —
  los cercos del §20 (modos-ola27/28/31–35), captura380, banco y
  pares-encargo4 verdes sobre el árbol final. Typecheck: exactamente los 3
  errores previos de siempre (provider.tsx CLOUD_READY, auth/client.ts,
  db.ts), que es el verde de la casa. Publicada en la ola **1.3.550**.
- Las 15 selladas de seguimiento esperan la otra mano, como las de las
  cuatro familias anteriores: la familia no cierra formal hasta que lleguen.
