# Tajadas del oído

**De cuatro tajadas, tres le ganan a la cabeza grande y al silencio: conversión, entradas y gastos. Deudas no le gana a la grande en su territorio, así que no se propone.**

Medido sobre la app 1.3.1060 (fuente `60f16436`, main `9a3ea07f`), una sola corrida contra un examen de 853 filas sellado antes de que existieran las cabezas. No certifico nada: reproduce y adjudica la casa.

| tajada | filas de su territorio | bien | a medias | mudo | falso | otra pregunta | neto tajada | neto grande | ¿se propone? |
|---|---|---|---|---|---|---|---|---|---|
| conversión | 211 | 139 | 72 | 0 | 0 | 0 | **+127** | −655 | sí, con un reparo |
| deudas | 104 | 49 | 0 | 53 | 0 | 2 | +47 | **+53** | **no** |
| entradas | 143 | 125 | 0 | 16 | 2 | 0 | **+119** | 0 | sí |
| gastos | 172 | 101 | 0 | 69 | 0 | 2 | **+99** | 0 | sí, con un reparo |

Neto = bien − 3 × falso − otra pregunta, en su territorio (filas de dentro más sus vecinas). El silencio vale 0. A la grande cada tarjeta que lleva a la respuesta le cuenta como un bien entero.

**Los dos reparos: la cabeza no siempre es la que gana.** Cada tajada son dos piezas: una *cabeza* que reconoce el territorio y unas *manos*, reglas que rescatan el monto, el mes o el nombre y arman una pregunta que el motor ya sabe contestar.
- En **conversión** la cabeza no aporta nada: las manos solas dan lo mismo en las 853 filas y en los 10,066 turnos del contraste. Lo que propongo ahí son las manos.
- En **gastos** la cabeza es tímida: calla 25 filas que las manos solas contestan bien. A cambio evita 9 respuestas a lo que no se preguntó. Hay que rehacerla antes de pensar en ponerla.

## 1. La cerca del paquete
`paquete/oido-paquete.test.ts`. La prueba vieja, `src/lib/faro/oido.test.ts`, no la toqué: con el paquete actual pasa 1 de 3, y no está en `test:faro`.

**Qué cambió:** esperaba otro paquete; esta se ajusta al que hay, con 63 familias.

**Qué cubre:**
- El modelo unido: versión, partes, bytes y sha256.
- El vocabulario de 48,249 piezas, y los números de cada pieza contra una implementación ajena.
- Las 63 familias en su orden, la matriz completa y las probabilidades sumando 1.
- El puente al banco: 55 familias llegan y 8 no.
- Una discrepancia que sigue abierta: el paquete pide `presupuesto → limites` y la app no lo hace.
- El decidor del paquete, igual al de la app.
- De la frase a la familia con el WASM de la app (solo con `CERCA_LARGA=1`).

**Qué no cubre:** la descarga, la sesión de la persona, el teléfono y si las familias son buenas. El paquete es privado y no está en el repo: sin `FARO_OIDO_DIR` la prueba se salta y dice que no corrió.

## 2. Las 63 familias, por valor medido
Base: los 10,066 turnos callados del ×12 y del libro nuevo, uno por fila en `orden/filas.jsonl.gz`. *Acierta* = la familia más votada es la correcta. *Llega* = además su respuesta sirve. *Falsos* = acertó la familia y dio una cifra que no era.

| # | familia | votos | acierta | llega a la respuesta | falsos |
|---|---|---|---|---|---|
| 1 | historia | 3274 | 3020 | 5 | 0 |
| 2 | deudas | 1180 | 1134 | 403 | 0 |
| 3 | conversor | 1069 | 1068 | 0 | 1056 |
| 4 | factibilidad | 500 | 488 | 0 | 0 |
| 5 | remesas | 396 | 358 | 351 | 0 |
| 6 | promedio | 170 | 170 | 0 | 0 |
| 7 | ahorros | 187 | 102 | 65 | 0 |
| 8 | frecuencia | 91 | 91 | 0 | 0 |
| 9 | total | 224 | 72 | 0 | 0 |
| 10 | comparar | 76 | 72 | 0 | 0 |
| 11 | proyeccion | 25 | 12 | 0 | 0 |
| 12 | agenda | 9 | 7 | 7 | 0 |
| 13 | faro-mismo | 58 | 6 | 0 | 0 |
| 14 | archivo | 5 | 5 | 0 | 0 |
| 15 | calculadora | 5 | 1 | 0 | 0 |
| 16 | disponible | 1 | 1 | 0 | 0 |
| 17 | ninguna | 2085 | 0 | 0 | 0 |
| 18 | confirmacion | 220 | 0 | 0 | 0 |
| 19 | ingreso | 116 | 0 | 0 | 0 |
| 20 | sintesis | 63 | 0 | 0 | 0 |
| 21 | ranking | 62 | 0 | 0 | 0 |
| 22 | series | 47 | 0 | 0 | 0 |
| 23 | cuenta-origen | 37 | 0 | 0 | 0 |
| 24 | conteo | 28 | 0 | 0 | 0 |
| 25 | capacidades | 22 | 0 | 0 | 0 |
| 26 | precio-tiempo | 16 | 0 | 0 | 0 |
| 27 | recencia | 16 | 0 | 0 | 0 |
| 28 | identidad | 15 | 0 | 0 | 0 |
| 29 | seguro | 13 | 0 | 0 | 0 |
| 30 | extremos | 10 | 0 | 0 | 0 |
| 31 | gustos | 7 | 0 | 0 | 0 |
| 32 | meta | 5 | 0 | 0 | 0 |
| 33 | relator | 5 | 0 | 0 | 0 |
| 34 | acciones | 4 | 0 | 0 | 0 |
| 35 | hipotetico | 4 | 0 | 0 | 0 |
| 36 | simulador | 4 | 0 | 0 | 0 |
| 37 | futuro | 3 | 0 | 0 | 0 |
| 38 | cargo | 2 | 0 | 0 | 0 |
| 39 | frontera | 2 | 0 | 0 | 0 |
| 40 | porque | 2 | 0 | 0 | 0 |
| 41 | reparto | 2 | 0 | 0 | 0 |
| 42 | ausencia | 1 | 0 | 0 | 0 |
| 43 | calendario | 1 | 0 | 0 | 0 |
| 44 | contrafactual | 1 | 0 | 0 | 0 |
| 45 | falta | 1 | 0 | 0 | 0 |
| 46 | persona | 1 | 0 | 0 | 0 |
| 47 | tasa | 1 | 0 | 0 | 0 |

Sin un solo voto (16): anotar, aprendizaje, cambio-deuda, deriva, estacionalidad, fuera, hueco, limites, no-pregunta, presupuesto, recorte, regla, respaldo, verificacion, ya-pague y la familia vacía «».

**Dónde se pierde el valor.** La cabeza acierta la familia, pero la app hace entonces una pregunta fija que ya perdió el dato:

| lo que se pregunta | callados | acierta la familia | llega | qué sale en su lugar |
|---|---|---|---|---|
| conversión | 1,068 | 1,068 | 0 | convierte 100 dólares, no el monto dicho: 1,056 falsos |
| entradas y ventas | 1,897 | 1,644 | 0 | una tarjeta con lo gastado en tiendas |
| gastos | 1,451 | 1,373 | 5 | la misma tarjeta |
| debo | 682 | 647 | 403 | casi siempre sirve |
| me deben | 498 | 487 | 0 | una tarjeta con lo que debo yo |

La verdad de cada fila («qué familia era») la puse yo.

## 3. Por qué no son recortes
La cabeza de 63 familias pesa 0.25 MB; los otros 245 MB son el codificador que la alimenta. Un pedazo no funciona sin él, y con él vota igual que entera. La extracción no se sostiene, así que cada tajada se **reentrenó** como cabeza propia sin codificador. Del paquete no tomé ningún peso, solo el orden de los territorios.

`remesas` ya llega con la grande (351 de 358). `factibilidad`, `promedio` y `ahorros` quedan para otra ronda.

## 4. Las cuatro tajadas
Todas entran donde entra hoy el oído: solo cuando el motor calló. Ninguna escribe una cifra; la da el motor. **Se abstienen** si la cabeza dice «fuera», si no llega a su umbral o si a las manos les falta un dato.

### Conversión · 0.044 MB · umbral 0.5
- **Cubre:** convertir un monto dicho entre dólares y córdobas, con la tasa del libro o con la que dicta la persona.
- **Fuera:** otras monedas, a cómo está el dólar, si conviene cambiar, porcentajes, montos en letras y cambios ya hechos.
- **Contra la grande:** ella da 204 falsos de 211. La tajada, ninguno.
- **Los 72 a medias** son los de tasa dictada: la cifra es correcta, pero el motor la dice sin moneda («50 por 37.20 es 1,860»).
- **Falla en 4 vecinas:** «I changed 72 dollars into cordobas yesterday» cuenta algo hecho y ella lo convierte.

### Deudas · 0.153 MB · umbral 0.8 · **no se propone**
- **Cubre:** cuánto debo o me deben, y a quién o quién, en total o con una persona, sin mezclar los dos sentidos.
- **Fuera:** cuándo termino, intereses, abonos hechos, consejos, impuestos, y prestar o cobrar de aquí en adelante.
- **Por qué no:** calla 53 de 104. La grande lleva a la respuesta con una tarjeta en 53, todas de «debo».
- **Lo que sí hace:** en «me deben» (45 filas) la grande llega a 0 y la tajada a 22. Nunca volteó el sentido, y aquí la cabeza sí trabaja: las manos solas darían 7 falsos. Una tajada solo de «me deben» sería la siguiente a probar, con examen nuevo; con este ya no vale.

### Entradas · 0.066 MB · umbral 0.5
- **Cubre:** cuánto entró, cuánto vendí o cuánto dejó una fuente, en un periodo que el motor contesta bien.
- **Fuera:** ganancia limpia, promedios, conteos, comparaciones, lo que va a entrar, rangos, trimestres y «últimos N días».
- **Contra la grande:** ella no llega a ninguna de 143. La tajada, a 125.
- **Los 2 falsos** son ventas de ayer en el libro X3: el motor niega ingresos que sí están. En sesión fresca contesta bien la misma pregunta; tras el turno callado, no.
- **No oye** ventas en inglés: calla las 8.

### Gastos · 0.044 MB · umbral 0.5
- **Cubre:** cuánto gasté, en total o en un concepto, en un periodo que el motor contesta bien.
- **Fuera:** en qué gasto más, cuánto puedo o debería gastar, cuándo o dónde pagué, lo que voy a gastar, rangos, trimestres y «últimos N días».
- **Contra la grande:** ella no llega a ninguna de 172. La tajada, a 101.
- **Los 69 mudos** son formas que no conoce: «mis salidas de dinero», «lo de renta», «what's the damage?».

**Fuera de territorio:** entradas, gastos y deudas no contestaron ni una fila ajena; conversión, las 4 dichas (0.6 % de las de fuera). Ninguna fila la contestaron dos tajadas a la vez.

## 5. El examen y sus sellos
| cuándo (UTC) | qué | commit |
|---|---|---|
| 2026-12-25 06:21:50 | **Sello A:** examen, reglas y criterio. No existían manos, material ni pesos | `87f40060` |
| 2026-12-25 06:36:02 | **Sello B:** pesos, manos, material, juez, corredor y pronóstico | `c5b9f16e` |
| 2026-12-25 06:36:49 | fin de la única corrida | este |

- **853 filas:** 630 de dentro, 200 vecinas (suenan a territorio y hay que callar) y 23 ajenas, sobre cinco libros sintéticos nuevos. Solo entran las que el motor calla.
- **No son 853 pruebas independientes:** cada forma se repite con otros datos. Formas distintas que salen bien en todas sus filas: conversión 14 de 21 (las otras 7 son de tasa dictada), deudas 17 de 39 (la grande, 20), entradas 13 de 18, gastos 10 de 20 (la grande, 0 en las tres).
- **Condición añadida antes de correr:** los falsos de la grande en conversión le hunden el neto en todo el examen (−603) y regalarían la victoria a las cuatro. Por eso exigí ganar también en el territorio propio. Con el criterio del sello A solo, deudas habría pasado.

### Pronóstico contra resultado
| tajada | bien, dicho | bien, salió | falso, dicho | falso, salió |
|---|---|---|---|---|
| conversión | 118 | 139 | 2 | 0 (4 en vecinas) |
| deudas | 66 | 49 | 3 | 0 |
| entradas | 104 | 125 | 1 | 2 |
| gastos | 135 | 101 | 1 | 0 |

Dije que se propondrían las cuatro y fueron tres. Vi el riesgo en deudas, pero por falsos, y cayó por muda.

### El juez, dos cuentas
Lo examiné a mano sobre el piloto y con 25 respuestas escritas. En el examen erró en 2 filas de deudas: «Del préstamo de Mariela te quedan C$2,350 por pagar» sí responde. No lo cambié. La segunda cuenta (`segunda-cuenta.ts`) sube deudas de 49 a 51 y su neto a 51, todavía bajo 53. Las otras tres no se mueven.

## 6. ¿Qué pieza hace el trabajo?
Neto en el territorio. Estas dos columnas de la derecha no decidían nada.

| tajada | tajada | cabeza grande + mis manos | manos sin cabeza |
|---|---|---|---|
| conversión | 127 | 127 | 127 |
| deudas | 47 | 24 | 20 |
| entradas | 119 | 109 | 123 |
| gastos | 99 | 124 | 120 |

**Lo que más rinde son las manos.** La grande con ellas pasa de −655 a 127 en conversión: no fallaba de oído, le faltaba el dato. Pero pesa 245 MB y las manos, 14 KB. Las manos solas contestan de más fuera de su territorio, y eso se ve en el contraste.

## 7. Contraste con los dos libros (no decide y no es ciego)
Los 10,066 turnos callados, con el juez de cada libro sin cambiar. De ahí salió el orden y conozco esas frases: sirve para ver daño, no para presumir.

| | responde | bien | a medias o sin moneda | falso | otra pregunta | hueco, sin ley | mudo |
|---|---|---|---|---|---|---|---|
| conversión | 1,068 | 518 | 356 | 194 | 0 | 0 | 0 |
| deudas | 1,085 | 985 | 12 | 87 | 0 | 0 | 1 |
| entradas | 1,355 | 1,076 | 0 | 184 | 39 | 56 | 0 |
| gastos | 1,126 | 868 | 30 | 158 | 59 | 11 | 0 |

**Hay 623 falsos, y no todos son lo mismo:**
- **194 de conversión** traen la cifra correcta sin moneda («50 times 37.20 is 1,860»). El juez del ×12 llama a eso «sin cifra» en español y «falso» en inglés.
- **225** son el motor dando solo la suma ya convertida cuando hay dos monedas (fallos 39 y 41 del ×12).
- **88** son ingresos: 57 con otra cifra y 31 que cuentan como ingreso una devolución o un cobro.
- **116** dicen que no hay cuando sí hay. En 77 de gastos es el idioma: «electricity» en un libro que dice «Luz». Las manos pasan la palabra sin traducir, y eso es mío.

**Las manos de gastos sin cabeza** responden 3,125 turnos, con 405 falsos y 486 respuestas a otra cosa. Para eso hace falta una cabeza.

## 8. Visto de paso en el motor (sin medir)
- «¿Cuánto vendí esta semana?» o «la semana pasada» → el total vendido de siempre.
- «How much did I sell in December?», en el perfil P09 → lo gastado en «Cell phone» (39 filas del contraste).
- «How much is 1800 divided by 37?» → lo reparte entre 37 personas, con sobrante.
- «How much did I spend on bus fare this year?» → «That price isn't in your book».

## 9. Con qué entrené y con qué medí
- **Entrenar:** `material/`, gramáticas mías en español e inglés, 103,950 frases sintéticas; un quinto de las gramáticas se apartó para fijar umbrales.
- **Medir:** `examen/`. Ninguna forma del examen, ni una con tres cuartos de sus palabras, está en el material. Tampoco ninguna frase del ×12, del libro nuevo ni de su piloto. Lo vigila una prueba.
- **Piloto:** libros y frases aparte. Con él corregí manos, material y juez, así que sus números no valen como medida.

## 10. Lo no probado y lo no ciego
- **No es ciego del todo:** escribí yo el examen, las manos, el material y el juez, y conocía el ×12 y el circuito. El examen se selló antes que lo demás, pero la mano es la misma. Un examen escrito por la casa vale más.
- **El nombre suelto** («costura ayer») lo decide el libro de la persona, no la cabeza. Se diseñó después del sello A; el examen no trae ninguna fila así, de modo que está probado solo en pruebas y piloto.
- **Un defecto que dejé:** a las manos de gastos se les escapa la palabra «ventas» y pueden preguntar «¿cuánto gasté en ventas?». Pasó en 1 turno del contraste. No lo corregí para no tocar lo sellado.
- **No probado:** la app viva, el teléfono, voz real con sus errores, tiempos y memoria en el aparato, conversaciones largas, libros con dos monedas en el examen, y frases de personas reales.
- `main` avanzó a `85c23b47` mientras trabajaba. Contra esa versión no he medido nada.

## Reproducir
Desde esta carpeta, con `R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"` y `X12=<carpeta duet/asesor-libro-x12-app>`. Los ajustes van por entorno; no pases argumentos.
```
X12=$X12 $R --test tajadas.test.ts                          # 11 pruebas
FARO_OIDO_DIR=<paquete> $R --test paquete/oido-paquete.test.ts
X12=$X12 $R material/armar-material.ts; TAJADA=gastos $R entrenar.ts   # pesos iguales byte a byte
QUE=examen FALTAN=t.json $R medir.ts                        # textos para la cabeza grande
OIDO_DIR=<modelo> TEXTOS=t.json SALIDA=v.json $R ../asesor-libro-nuevo/oido/oir.ts
QUE=examen VOCES=v.json SALIDA=a.jsonl $R medir.ts
QUE=examen CORRIDA=a.jsonl SALIDA=j.jsonl $R juez.ts; QUE_R=examen JUICIO=j.jsonl $R resumen.ts
```
**Archivos:** `DISENO.md`, `PRONOSTICO.md`, `SELLO-A.txt`, `SELLO-B.txt`, `SELLO-C.txt` (resultados); `cabeza.ts`, `manos.ts`, `tajadas.ts`, `pesos/`; `examen/`, `material/`, `orden/`, `paquete/`; `medir.ts`, `juez.ts`, `resumen.ts`, `segunda-cuenta.ts`; `contraste.ts` y `contraste.py`; `corrida/` (respuestas, juicios y resúmenes de las dos cuentas, y el contraste fila por fila).
