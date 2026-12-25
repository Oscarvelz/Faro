# La mina de la cabeza mayor, segunda pasada

Medido contra main **1.3.1060** (fuente `60f16436`, punta `9a3ea07f`). Libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## 1. Veredicto

| Veta | Resultado | Costo entero (cabeza + base) |
|---|---|---|
| 1. «Me deben» | **Se propone.** 42 bien de 71, 0 falsos; la grande, 0 de 71 | 0.090 MB + 0 |
| 2. Gastos rehecha | **Se propone.** 143 bien de 286, 0 falsos; la grande, 2 y la tajada anterior, 46 | 0.045 MB + 0 |
| 3. Manos de historia | **Ganan en su tercera versión.** La primera no cumplió: 4 falsos de 172 (2.3 %, tope 2 %) | sin cabeza: 0.044 MB de código |
| 4. Mapa de las 63 | 3 con tajada, 18 solo manos (candidatas sin construir), 42 nada | — |
| 5. La base más pequeña | **Ninguna: 0 MB.** Lo que se puede encoger es la cabeza, y cada tajada aguanta distinto | — |

El código que comparten las tres piezas (manos, puente de lenguas, tiempo) pesa 0.044 MB; el de las cabezas, 0.007 MB. Ninguna necesita los 245 MB.

**Cómo irían juntas:** solo cuando el motor calló; primero las manos de historia, luego gastos, y «me deben» aparte. «Yo debo» se queda con la grande.

## 2. Veta 1: «me deben»

Conteos en filas. Territorio: 71 de dentro y 61 de fuera (16 vecinas, 23 de «yo debo», 22 ajenas).

| Sistema | bien | falso | otra pregunta | mudo | fuera que contesta | neto en territorio |
|---|---|---|---|---|---|---|
| **«Me deben»** | **42** | 0 | 0 | 29 | 0 | **42** |
| La grande | 0 | 0 | 0 | 71 | 21, bien, de «yo debo» | 21 |
| Mi tajada de deudas anterior | 26 | 0 | 0 | 45 | 18, bien, de «yo debo» | 44 |
| El silencio | 0 | 0 | 0 | 71 | 0 | 0 |

- Por clase: total 11 de 22, quién 19 de 31, persona 12 de 18. Formas distintas que salen bien en todas sus filas: 15 de 27.
- La anterior suma 2 más en el territorio solo porque también contesta «yo debo». En «me deben» pierde 26 a 42.
- Nunca volteó la dirección.
- **Lo que calla:** «¿quién tiene plata mía?», «¿quién me quedó mal con la plata?», «si todos me pagaran hoy…», «who has my money?».

## 3. Veta 2: gastos rehecha

Territorio: 286 de dentro y 116 de fuera.

| Sistema | bien | falso | otra pregunta | mudo | fuera que contesta | neto |
|---|---|---|---|---|---|---|
| **Gastos rehecha** | **143** | 0 | 0 | 143 | 0 | **143** |
| Gastos anterior | 46 | 0 | 34 | 206 | 0 | 12 |
| La grande | 2 | 0 | 0 | 284 | 0 | 2 |
| El silencio | 0 | 0 | 0 | 286 | 0 | 0 |

| Clase | filas | rehecha, bien | anterior, bien |
|---|---|---|---|
| Con concepto | 130 | 94 | 0 |
| Total, sin concepto | 156 | 49 | 46 |
| Pregunta y libro en la misma lengua | 89 | 40 | 20 |
| Pregunta en una lengua, libro en la otra | 197 | 103 | 26 |

- **El puente de lenguas funciona.** De los 77 falsos de idioma que declaré la vez pasada, 61 quedan bien, 13 callan, 2 siguen falsos y 1 queda sin cifra. Los 19 de «electricity» quedan bien los 19. Es contraste, no examen: ya los conocía.
- **Los totales casi no avanzaron** (49 de 156). Un verbo que no está en el material se calla: «how much did I shell out», «¿cuánto he desembolsado?», «cuanto e gastado». Recuperé mudos por el concepto, no por el verbo.
- **Las manos de historia solas** dan 93 bien en estas mismas 286 filas. Manos primero y tajada después: 160 bien, 0 falsos. La cabeza aporta 67. Esta suma la hice después de la corrida.
- **Defecto conocido:** contesta «¿qué parte de mis gastos es renta?» con lo gastado en renta (6 filas del examen viejo). Y «cash expenses last week» con todo lo gastado (2 filas del tercer examen). No lo corregí: haría falta otro examen.

## 4. Veta 3: las manos de historia

Sin cabeza. Reconocen periodo, tema y concepto, y reformulan solo si conocen todas las palabras de la frase.

| Examen | Versión | dentro: bien / falso / otra / mudo | fuera que contesta | pregunta fija, dentro |
|---|---|---|---|---|
| Primero, 172 + 82 | 1 | 156 / **4** / 3 / 9 | 0 de 82 | 0 bien, 172 otra pregunta |
| Segundo, 125 + 37 | 1 | 106 / 3 / 9 / 7 | 3 de 37 | 0 bien, 125 otra pregunta |
| Segundo | 2 | 111 / 0 / 3 / 11 (2.ª cuenta: 114 / 0 / 0 / 11) | 3 de 37 | igual |
| Tercero, 20 + 95 | 2 | 14 / 0 / 0 / 6 | 16 de 95 | 0 bien, 20 otra pregunta |
| **Tercero** | **3** | **14 / 0 / 0 / 6** | **0 de 95** | igual |

La grande no lleva a ninguna de estas filas a su respuesta.

- **Qué falló y qué cambié.** Cada corrección va en archivo aparte, con examen sellado antes de escribirla y una sola corrida por versión.
  - **Versión 1 → 2** (`manos2.ts`): si Transporte está en dos cajones del libro, el motor solo suma uno; ahora se calla. Y «¿Cuánto gasté entre julio y septiembre?» se iba a «Gastos hormiga»; ahora se pregunta «¿Cuánto se me fue entre…?».
  - **Versión 2 → 3** (`manos3.ts`): «what did I spend on last month?» pregunta en qué, no cuánto; ahora se calla.
- **La versión 2 ya cumplía el criterio sellado** (neto y falsos). El tope del 5 % fuera era de las tajadas; se lo exigí también a las manos después de ver las 3 vecinas.
- **La versión 3 tiene poco examen propio por dentro:** 20 filas. Sobre las 172 del primero, ya vistas, da 159 / 0 / 0 / 13.
- **Periodo duro** (rangos, quincenas, antier, año pasado…), primer examen: 109 de 123 bien. Llano: 47 de 49.
- **Si solo entraran cuando la grande vota historia**, la versión 1 bajaría de 156 a 139. No hace falta la grande para usarlas.
- La tajada de gastos se propone con estas correcciones encima. En su examen no cambian ninguna fila.

### Formas del motor que las manos usan
Sondeadas en libros de piloto. Donde no hay forma buena, callan.
- **Buenas en todo tema:** este mes, mes pasado, mes nombrado, este año, últimos N meses, mes antepasado, mes de otro año, año nombrado.
- **Ventas en tramos cortos** (ayer, semana, finde) y 2025: solo «¿Cuánto gané en ventas…?».
- **Rango de meses:** «entre A y B». Con concepto en español, «Gastos de X entre A y B».
- **Tramo de días:** solo gasto total e ingreso total, en español. **Un día suelto:** solo gasto total.
- **Últimos 15 días:** ninguna.

## 5. Veta 4: el mapa de las 63

- **En los libros:** votos / aciertos / aciertos que llegan a respuesta, en las 10,066 filas que el motor calló en el ×12 y el libro nuevo.
- **En mis 5 frases:** cuántas acierta la grande · cuántas contesta bien el motor solo.
- **Regla**, escrita antes de correr: *tajada* si una pieza sin base ganó en su examen; *solo manos* si la grande o el motor la reconocen, la pregunta fija pierde el dato y el motor tiene una forma que lo conserva; *nada* en lo demás.
- **En total:** la grande acierta 200 de 275 y el motor solo contesta bien 122.

| Familia | Veredicto | En los libros | En mis 5 | Razón |
|---|---|---|---|---|
| conversor | **tajada** | 1,069 / 1,068 / 0 | 5 · 1 | ganó en su examen (127 contra −655 de la grande) y el motor solo contesta 1 de 5 |
| deudas | **tajada** | 1,180 / 1,134 / 403 | 5 · 2 | solo la dirección «me deben» (42 contra 0 de la grande); «yo debo» lo sirve mejor la grande, 21 de 23, contra 18 de mi tajada anterior |
| historia | **tajada y manos** | 3,274 / 3,020 / 5 | 5 · 4 | sus 3,020 aciertos no llegaban porque la fija pierde periodo, tema y concepto; manos v3 y las tajadas de gastos y entradas los conservan |
| factibilidad | **solo manos (candidata)** | 500 / 488 / 0 | 3 · 1 | 488 aciertos y ninguno llega: la fija pierde el monto, y «¿Puedo gastar 3000?» sí lo contesta |
| remesas | **solo manos (candidata)** | 396 / 358 / 351 | 3 · 5 | 358 aciertos; 237 filas traen un mes que la fija pierde, y «¿Cuánto envié el mes pasado?» sí lo contesta |
| promedio | **solo manos (candidata)** | 170 / 170 / 0 | 4 · 4 | 170 aciertos y ninguno llega; la forma de gasto es buena, la de ingreso solo en inglés (en español el motor da el gasto) |
| frecuencia | **solo manos (candidata)** | 91 / 91 / 0 | 3 · 3 | la fija pregunta por «super»; «¿Cada cuánto pago la luz?» conserva el dato. Sus 91 aciertos son de suscripciones, que mis libros no tienen |
| ahorros | **solo manos (candidata)** | 187 / 102 / 65 | 5 · 4 | sin mes, la fija basta y ya llegan 65; con mes (24 filas) la fija lo pierde y «¿Cuánto aparté en agosto?» lo conserva |
| faro-mismo | **solo manos (candidata)** | 58 / 6 / 0 | 5 · 2 | gana en solitario y abre siempre Tarjetas; «¿Cómo exporto mi libro?» y «¿Cómo cambio el idioma?» van al sitio pedido |
| extremos | **solo manos (candidata)** | 10 / 0 / 0 | 5 · 2 | la fija da siempre el gasto más grande; «mi ingreso más grande» y «mi gasto más chico en agosto» sí se contestan |
| ranking | **solo manos (candidata)** | 62 / 0 / 0 | 5 · 1 | la fija da siempre quién me debe más; la fuente que más aportó tiene forma buena |
| contrafactual | **solo manos (candidata)** | 1 / 0 / 0 | 4 · 0 | la fija habla de comida rápida; «Si dejo de gastar en taxi, ¿cuánto junto en un año?» conserva el concepto |
| hipotetico | **solo manos (candidata)** | 4 / 0 / 0 | 3 · 2 | la fija trae su propio monto; «Si gasto 150 en hotel y 60 en bus…» conserva los de la frase |
| simulador | **solo manos (candidata)** | 4 / 0 / 0 | 4 · 2 | la fija trae su propio monto; «Si pago 120 al mes a mis deudas…» conserva el de la frase |
| estacionalidad | **solo manos (candidata)** | 0 / 0 / 0 | 3 · 0 | la fija es de gasto total; con concepto hay forma buena («¿En qué mes gasto más en gasolina?»), con ventas no |
| calendario | **solo manos (candidata)** | 1 / 0 / 0 | 4 · 2 | la fija pregunta por otra fecha; «¿Cuántos días faltan para el día 30?» se contesta bien |
| identidad | **solo manos (candidata)** | 15 / 0 / 0 | 5 · 1 | la fija busca otro cargo; «¿Qué es este cargo de 210?» conserva el monto |
| cargo | **solo manos (candidata)** | 2 / 0 / 0 | 2 · 0 | la grande lo confunde con identidad 3 de 5; mismas manos que identidad, con el monto o el nombre |
| reparto | **solo manos (candidata)** | 2 / 0 / 0 | 5 · 2 | la fija no contesta; «Divide 96 entre 4» y «reparte entre Ana, Leo…» sí |
| seguro | **solo manos (candidata)** | 13 / 0 / 0 | 5 · 2 | la fija da la prima; quién cobra tiene su propia forma buena, hasta cuándo se paga no |
| agenda | **solo manos (candidata)** | 9 / 7 / 7 | 5 · 1 | la fija sirve sin fecha; «¿Qué vence la semana que viene?» conserva la semana. Territorio chico: 11 filas |
| calculadora | **nada** | 5 / 1 / 0 | 5 · 5 | ya la sirve el motor (5 de 5) |
| gustos | **nada** | 7 / 0 / 0 | 5 · 5 | ya la sirve el motor (5 de 5) |
| ausencia | **nada** | 1 / 0 / 0 | 4 · 4 | ya la sirve el motor (4 de 5) |
| comparar | **nada** | 76 / 72 / 0 | 5 · 4 | ya la sirve el motor (4 de 5); sus 72 aciertos son frases que dependen de la anterior y no llegaban |
| confirmacion | **nada** | 220 / 0 / 0 | 5 · 3 | ya la sirve el motor (3 de 5); de sus 220 votos en los libros no acertó ninguno |
| conteo | **nada** | 28 / 0 / 0 | 5 · 3 | ya la sirve el motor (3 de 5); de sus 28 votos en los libros no acertó ninguno |
| cuenta-origen | **nada** | 37 / 0 / 0 | 5 · 4 | ya la sirve el motor (4 de 5); de sus 37 votos en los libros no acertó ninguno |
| precio-tiempo | **nada** | 16 / 0 / 0 | 3 · 4 | ya la sirve el motor (4 de 5) |
| proyeccion | **nada** | 25 / 12 / 0 | 3 · 4 | ya la sirve el motor (4 de 5); sus 12 aciertos no llegaban |
| recencia | **nada** | 16 / 0 / 0 | 5 · 4 | ya la sirve el motor (4 de 5) |
| regla | **nada** | 0 / 0 / 0 | 4 · 4 | ya la sirve el motor (4 de 5) |
| relator | **nada** | 5 / 0 / 0 | 5 · 4 | ya la sirve el motor (4 de 5); las 178 filas que el juez le asigna son «en qué se me va la plata» y la grande no acertó ninguna |
| tasa | **nada** | 1 / 0 / 0 | 3 · 3 | ya la sirve el motor (3 de 5) |
| ya-pague | **nada** | 0 / 0 / 0 | 5 · 4 | ya la sirve el motor (4 de 5) |
| aprendizaje | **nada** | 0 / 0 / 0 | 3 · 2 | la fija ya basta en lo general, y el motor contesta solo lo de olvidar |
| capacidades | **nada** | 22 / 0 / 0 | 4 · 2 | la fija ya basta: nada de la frase se pierde |
| limites | **nada** | 0 / 0 / 0 | 4 · 2 | la fija ya basta: nada de la frase se pierde |
| respaldo | **nada** | 0 / 0 / 0 | 5 · 1 | la fija ya basta y la grande la reconoce 5 de 5 |
| ingreso | **nada** | 116 / 0 / 0 | 4 · 2 | la fija ya basta; de sus 116 votos en los libros no acertó ninguno |
| sintesis | **nada** | 63 / 0 / 0 | 4 · 2 | la fija ya basta; de sus 63 votos en los libros no acertó ninguno |
| futuro | **nada** | 3 / 0 / 0 | 2 · 1 | la fija basta para salir de deudas; lo demás no tiene respuesta en el motor |
| falta | **nada** | 1 / 0 / 0 | 3 · 2 | la fija ya basta para el patrimonio; el historial de crédito se contesta solo si se dice «puntaje» |
| total | **nada** | 224 / 72 / 0 | 5 · 2 | sus 72 aciertos no llegaban a respuesta: eran saldos que la fija no da, y tampoco otra forma del motor |
| porque | **nada** | 2 / 0 / 0 | 2 · 1 | sin una cifra antes no hay nada que explicar; no es cosa de cabeza ni de manos |
| acciones | **nada** | 4 / 0 / 0 | 1 · 0 | la grande no la reconoce (1 de 5) |
| deriva | **nada** | 0 / 0 / 0 | 1 · 2 | la grande no la reconoce (1 de 5) |
| disponible | **nada** | 1 / 1 / 0 | 1 · 2 | la grande no la reconoce (1 de 5, y 1 de 132 en los libros). La fija basta: si se quiere, es una cabeza nueva, no una extraída |
| meta | **nada** | 5 / 0 / 0 | 0 · 1 | la grande no la reconoce (0 de 5) |
| presupuesto | **nada** | 0 / 0 / 0 | 0 · 2 | la grande no la reconoce (0 de 5) |
| persona | **nada** | 1 / 0 / 0 | 1 · 1 | la grande no la reconoce (1 de 5); si la persona está en el libro, su territorio es de deudas |
| series | **nada** | 47 / 0 / 0 | 2 · 0 | la grande la reconoce 2 de 5 y la fija no contesta; mis libros no traen suscripciones, así que su motor queda sin probar |
| cambio-deuda | **nada** | 0 / 0 / 0 | 5 · 0 | el motor no tiene respuesta que dar (0 de 5), y la fija dice cuánto debo, no si bajó |
| recorte | **nada** | 0 / 0 / 0 | 3 · 0 | el motor no tiene respuesta que dar (0 de 5); su puente lleva a «quién me debe más» |
| archivo | **nada** | 5 / 5 / 0 | 0 · 1 | su territorio es de otra cabeza: la grande vota faro-mismo 5 de 5 |
| ninguna | **nada** | 2,085 / 0 / 0 | — | no tiene pregunta en el banco; es la salida correcta para lo que no entiende |
| «» (vacía) | **nada** | 0 / 0 / 0 | — | clase vacía: no tiene pregunta en el banco ni un voto en los libros |
| anotar | **nada** | 0 / 0 / 0 | — | no tiene pregunta en el banco; anotar ya lo hace el motor con su borrador |
| frontera | **nada** | 2 / 0 / 0 | — | no tiene pregunta en el banco |
| fuera | **nada** | 0 / 0 / 0 | — | no tiene pregunta en el banco |
| hueco | **nada** | 0 / 0 / 0 | — | no tiene pregunta en el banco |
| no-pregunta | **nada** | 0 / 0 / 0 | — | no tiene pregunta en el banco |
| verificacion | **nada** | 0 / 0 / 0 | — | no tiene pregunta en el banco |
**La veta que sigue:** `factibilidad` (488 aciertos perdidos por no pasar el monto), luego `remesas` con mes (237 filas) y `promedio` (170).

## 6. Veta 5: la base

**¿Cuál es la base más pequeña que conserva las medidas de las tajadas que ya ganaron? Ninguna: 0 MB.** Ya ganaron sin codificador, y añadirlo casi no mejora nada. «Conserva» es no perder más de 2 bien ni añadir falsos en sus filas originales. Esas filas ya estaban vistas: es un estudio.

### A. Encoger la cabeza
De 2^14 a 2^8 casillas, con pesos de 8 y 4 bits: 14 tamaños por tajada. Con el tamaño original salen los mismos pesos, byte a byte.

| Tajada | original: bien / falso | KB | la más pequeña que conserva | la más pequeña desde la que todas las mayores conservan |
|---|---|---|---|---|
| Conversión | 139 / 0 | 42.9 | 21.5 KB: 139 / 0, pero 64 a medias en vez de 72 | 42.9 KB |
| Entradas | 125 / 2 | 64.2 | 8.2 KB: 123 / 2 | 32.2 KB: 125 / 2 |
| Gastos anterior | 101 / 0 | 42.8 | 1.5 KB: 104 / 0 | 10.8 KB: 104 / 0 |
| «Me deben» | 42 / 0 | 85.6 | 10.9 KB: 45 / 0 | 21.6 KB: 45 / 0 |
| Gastos rehecha | 143 / 0 | 42.8 | 0.8 KB: 148 / 0 | 2.8 KB: 152 / 0 |
| Deudas (no ganó) | 51 / 0 | 149.8 | 19.1 KB: 50 / 0 | 149.8 KB |

**Fíese de la última columna.** La mínima está elegida entre 14 después de mirar, y una más grande a veces falla. Los KB son de pesos, sin la lista de palabras (2 KB). No propongo cambiar los pesos entregados: ya caben.

### B. Cuantizar la grande
| | MB | repite su primer voto |
|---|---|---|
| 8 bits | 122.9 | 1,147 de 1,158 textos |
| 4 bits | 61.7 | 851 de 1,158 |

Es simulado: redondeo los pesos y calculo igual que antes. No medí memoria ni tiempo en teléfono.

### C. ¿Aporta algo la base?
Una cabeza lineal con 700 frases por tajada, sobre la base recortada a k capas o sin codificador. Cada celda es bien / falso en las filas originales.

| Base | MB | Conversión | Entradas | Gastos anterior | «Me deben» | Gastos rehecha | Deudas |
|---|---|---|---|---|---|---|---|
| **Sin codificador** | **0** | 139 / 0 | 120 / 2 | 114 / 0 | 37 / 0 | 154 / 0 | 54 / 4 |
| Solo tabla de palabras | 74.1 | 139 / 0 | 124 / 2 | 101 / 0 | 34 / 0 | 118 / 0 | 32 / 8 |
| 4 capas | 131.1 | 139 / 0 | 129 / 2 | 109 / 0 | 37 / 0 | 127 / 0 | 34 / 11 |
| 8 capas | 188.0 | 139 / 0 | 121 / 2 | 117 / 0 | 37 / 0 | 136 / 0 | 42 / 19 |
| Entera, 12 capas | 245.0 | 139 / 0 | 129 / 1 | 126 / 0 | 38 / 0 | 150 / 0 | 54 / 2 |

La base entera gana 9 filas en entradas y 12 en la gastos anterior. La gastos rehecha llega a 122 en esas mismas filas sin base. Con 1, 2 y 6 capas, en `base/medidas/C-codificador.json`.

### D. Destilar la grande
Una alumna sin codificador, 0.9 MB, que imita sus votos en 55 familias. Aprendió de 4,484 frases: mi material y las canónicas del banco.

| Dónde | coincide con la grande | cuando está segura (≥ 0.9) |
|---|---|---|
| Libros ×12 y nuevo | 2,301 de 3,925 textos | 1,491 de 1,628 |
| Examen de las tajadas | 483 de 608 | 387 de 396 |
| Exámenes de esta mina | 635 de 940 | 433 de 475 |

No reemplaza a la grande. Mide parecido a ella, no acierto. Sus pesos derivan del modelo privado y **no los subí**.

## 7. Contraste con los dos libros (no decide y no es ciego)
Los 10,066 turnos callados, con el juez de cada libro.

| Pieza | responde | bien | a medias o sin cifra | falso | otra pregunta | hueco, sin ley |
|---|---|---|---|---|---|---|
| «Me deben» | 412 | 374 | 14 | 24 | 0 | 0 |
| Gastos rehecha | 1,259 | 1,058 | 36 | 92 | 50 | 23 |
| Manos de historia, v3 | 2,849 | 2,298 | 35 | 259 | 129 | 128 |

- **De los falsos, 262 son el motor dando solo la suma convertida** cuando hay dos monedas (fallos 39 y 41 del ×12): 24, 73 y 165. Otros 38 son devoluciones que cuenta como ingreso.
- **La gastos anterior daba 158 falsos y 868 bien;** la rehecha, 92 y 1,058.
- **50 «otra pregunta» son mías:** «how much have I spent in all» pide todo lo gastado y las manos preguntan sin periodo; el motor contesta este mes.
- En el libro nuevo (370 turnos callados) ninguna pieza responde.

## 8. Visto de paso en el motor
Sin contar casos; cada frase salió en al menos un libro mío.

| Pregunta | Qué contesta |
|---|---|
| «¿Cuánto gano al mes en promedio?» | lo que **gastas** en promedio |
| «¿Cuánto gasté en transporte este mes?», con Transporte fijo y variable | solo uno de los dos |
| «¿Cuánto gasté entre julio y septiembre?», con «Gastos hormiga» | compara gastos hormiga |
| «¿Cuánto vendí de julio a agosto?», «desde agosto» | solo el primer mes |
| «el trimestre pasado» | este mes |
| «en octubre del año pasado» | octubre de 2026 |
| «mis ingresos el 14 de octubre» | todo octubre |
| «¿Cuánto tendré en marzo?» | el marzo que ya pasó |
| «who's got the biggest debt with me?» | a quién le debes más |
| «how much did I bring home last week?» | lo gastado en Casa |
| «I spent 90 on taxis, didn't I?» | compara con el gasto total |
| «¿A cuánto me quedan 65 dólares en córdobas?» | convierte tu queda |
| «¿Dónde puedo recortar?», por el puente | quién te debe más |

## 9. Pronóstico contra resultado

| Qué | dicho | salió |
|---|---|---|
| V1, bien / falso | 48 / 0 | 42 / 0 |
| V2, bien / falso / otra | 225 / 2 / 4 | **143** / 0 / 0 |
| V3 v1, bien / falso / otra | 125 / 0 / 2 | 156 / **4** / 3 |
| V3 v2, bien / vecinas que contesta | 75 / 0 | 111 / **3** |
| V3 v3, bien / vecinas que contesta | 13 / 3 | 14 / 0 |
| V4, la grande acierta / el motor contesta, de 275 | 150 / 130 | 200 / 122 |
| V5 A | las seis conservan a 2^11 con 8 bits | solo deudas y gastos rehecha |
| V5 B, 8 bits / 4 bits | más de 98 % / menos de 85 % | 99.1 % / 73.5 % |
| V5 C | la base gana en 3 de 6 | en 2 con claridad |
| V5 C | ninguna base supera a la cabeza original | **sí:** 126 contra 101 en gastos anterior, 150 contra 143 en la rehecha |
| V5 D, exámenes / libros | 85 % / 55 % | 72 % / 59 % |

En el pronóstico de la veta 5 escribí «las cuatro que ganaron». Fueron tres: deudas no le ganó a la grande (51 contra 53). El archivo está sellado y se queda así.

## 10. Exámenes, sellos y juez

| Hora (UTC, 2026-12-25) | Qué | Commit |
|---|---|---|
| 07:10:00 | **A:** exámenes, libros y reglas | `439d0aec` |
| 07:22:02 | **B:** piezas, material, juez y pronóstico | `3bec3137` |
| 07:27:26 | primera corrida; **A2:** segundo examen | `435c5890` |
| 07:28:09 | **B2:** manos v2 y pronóstico | `c2be3938` |
| 07:30:33 | segunda corrida; **A3:** tercer examen | `3e8db821` |
| 07:31:21 | **B3:** manos v3, segunda cuenta y pronóstico | `149e605c` |
| 07:37:42 | tercera corrida; **C5:** plan y pronóstico de la veta 5 | `53a1d6f8` |

- **El juez** repitió mi juicio a mano 297 de 297. Lo escribí después de ese juicio, con las respuestas a la vista.
- **Falló en 3 filas del segundo examen:** «Pan · entre julio y septiembre de 2026: salieron $1,293 en 9 movimientos» es la respuesta, y tomó «9 movimientos» por el concepto. No lo toqué. `juez2.ts` hace la segunda cuenta; en el primer examen y en el tercero no cambia ninguna fila.
- **Material:** gramáticas mías en `material/`. Ninguna frase de examen está en él, y hay una prueba que lo vigila.
- **Filas no independientes:** cada forma se repite con otros datos. El primer examen tiene 27 formas de «me deben», 41 de gastos y 13 de historia.

## 11. Lo no ciego y lo no probado
- **Un solo autor:** examen, piezas, material y juez son míos. El sello prueba el orden, no la independencia. Un examen escrito por la casa vale más.
- **Segundo y tercer examen:** los escribí sabiendo qué había fallado. Las frases son nuevas; el tercero reusa los libros del segundo.
- **El mapa:** 5 frases por familia, y las respuestas del motor las leí yo, no el juez. Las 18 candidatas tienen una forma buena sondeada, no una pieza ni un examen.
- **Mis libros no traen** remesas, suscripciones, ahorros ni metas. Lo que digo de esas familias descansa en la forma de la respuesta, no en su cifra.
- **No probado:** la app viva, el teléfono, tiempos y memoria, voz real con sus errores, monedas que no sean dólar y córdoba, y frases de personas reales.
- `origin/main` ya iba en `45e2d00a` mientras trabajaba. Contra esa versión no medí nada ni la abrí.
- El modelo privado no está en el repositorio. Las variantes recortadas y cuantizadas tampoco.

## Reproducir
Desde esta carpeta, con `R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`. Todo va por entorno; no pases argumentos.
```
$R --test mina.test.ts                                       # 13 pruebas
PRUEBA=1 $R juez.ts                                          # 297 de 297 a mano
TAJADA=mede $R entrenar.ts ; TAJADA=gastos $R entrenar.ts    # los mismos pesos
CUENTA=segunda $R medir3.ts ; CUENTA=tercera $R medir3.ts    # las dos cuentas
QUE=examen FALTAN=lista.json $R medir.ts                     # lo que ha de oír la grande
OIDO_DIR=<paquete> TEXTOS=lista.json SALIDA=voces.json $R ../asesor-libro-nuevo/oido/oir.ts
QUE=examen VOCES=voces.json SALIDA=x.jsonl $R medir.ts
QUE=examen CORRIDA=x.jsonl SALIDA=j.jsonl $R juez.ts
QUE_R=examen JUICIO=j.jsonl $R resumen.ts
T=mede SALIDA=a.json $R base/cabezas.ts                      # veta 5, parte A
```
`base/codificador.ts` repite la parte A al arrancar y la sobrescribe; solo cuesta tiempo.
