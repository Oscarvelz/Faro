# La veta de `remesas`: «¿cuánto he mandado?»

Medido contra main **1.3.1060** (fuente `60f16436`, punta `9a3ea07f`). Libros y frases sintéticos. No certifico mi trabajo: la casa reproduce y adjudica.

## 1. Veredicto
**Se proponen las manos, versión 2** (`manos()` en `manos2.ts`, con `contexto.ts`). Leen el periodo, la persona y qué se pide, y reescriben la pregunta en una forma que el motor contesta bien. No llevan cabeza.

| Tercer examen, escrito con la versión 2 ya congelada | bien de 155 | falso | mudo | contesta fuera, de 196 | neto |
|---|---|---|---|---|---|
| **Manos, versión 2** | **79** | 0 | 76 | 2 | **77** |
| La grande | 0 | 0 | 155 | 0 | 0 |
| La pregunta fija, «¿Cuánto envié este mes?» | 14 | 0 | 0 | 196 | −323 |
| El silencio | 0 | 0 | 155 | 0 | 0 |

- **Costo entero:** 0.016 MB de código, sin pesos y con **0 MB de base**.
- **Los 358 aciertos perdidos de la grande:** 330 bien, 3 a medias y 25 mudos. Es contraste: esas filas ya las conocía.
- **La grande no sirve aquí aunque acierte la familia.** Vota `remesas` en 98 de las 155, pero su pregunta es «¿Cuándo envías remesas y a quién?», que no lleva el periodo.

## 2. Lo que la casa tiene que decidir: ¿detrás o delante del motor?
Las medí **detrás**, solo en lo que el motor calla. Pero en remesas el motor calla poco: contesta otra cosa. Esto es la primera prueba de cada frase de dentro del tercer examen que el motor no calló (129):

| | motor solo | manos delante |
|---|---|---|
| bien | 37 | **93** |
| la cifra buena, llamada «gasto» | 15 | |
| otra pregunta | 61 | 28 |
| mudo o repregunta | 16 | 8 |

- En la columna de las manos, las 28 incluyen las que ellas dejan pasar y el motor contesta mal.
- En las 160 vecinas de ese examen que el motor no calló, no se meten en ninguna. En los otros dos, ya vistos, en 3 de 409: «who am I sending money to…?».
- En los tres exámenes, ninguna respuesta que ya estaba bien empeora.
- **En contra:** en el ×12 hablarían en 7 turnos de remesas *recibidas* («how much did I make from the remittance?»). Ese veto falta y hay que añadirlo antes de ponerlas delante.
- Ejemplo: «¿cuánto billete le he metido a remesas el mes pasado?» recibe hoy «Lo que metiste a ahorros el mes pasado: nada».

**Recomiendo ponerlas delante**, después de añadir ese veto y de que la casa las corra contra su propio banco. No medí esa colocación con un examen sellado para ella.

## 3. Cómo se llegó
| Corrida | Pieza | bien | falso | contesta fuera | Cumple |
|---|---|---|---|---|---|
| Primera: 138 de dentro, 294 de fuera | manos, versión 1 | 125 | 0 | 3 (1,0 %) | sí |
| | juntas (manos y cabeza) | 125 | 0 | 5 (1,7 %) | sí |
| Segunda: 129 y 188 | manos, versión 1 | 56 | 0 | 8 (4,3 %) | sí |
| | juntas | 62 | 0 | 11 (5,9 %) | **no** (tope 5 %) |
| Tercera: 155 y 196 | manos, versión 1 | 58 | 0 | 7 (3,6 %) | sí |
| | juntas | 66 | 0 | 10 (5,1 %) | **no** |
| | **manos, versión 2** | **79** | 0 | 2 (1,0 %) | **sí** |

- **El primer examen engaña.** Escribí sus frases antes que las manos, así que ya las conocía. El 91 % de la primera corrida no es el número: el número es el 51 % de la tercera.
- **La cabeza se abandona.** Abre a «¿cuántas cartas mandé?» y no llegó al 2 % de invasión que me pedí al entrenarla.
- **La versión 2** nace de dos defectos de la 1: en inglés tomaba «who wired me?» por lo enviado, y en español callaba de más.

**Partes de la tercera corrida, versión 2:** español 44 de 79, inglés 35 de 76; cuánto 43 de 93, cuántas veces 18 de 26, a quién 12 de 27, la última 6 de 9; con persona 34 de 55. De 54 formas, 26 salen bien siempre y 25 callan siempre.

## 4. Qué hacen y qué callan
- **Contestan** cuánto, cuántas veces, a quién y cuándo fue la última, con o sin persona del libro («mi mamá», «mi madre» y «Mamá» son la misma).
- **Traducen periodos** que el motor lee mal: «desde agosto» → «entre agosto y noviembre», «el trimestre pasado» → «entre julio y septiembre», «two months ago» → «in September».
- **«Remesas» a secas** se toma por enviadas y por este mes, y la respuesta lo dice. Si el libro tiene remesas recibidas, callan.
- **Callan** ante lo recibido, lo que se anota («le mandé 200 a mamá»), lo que mandó otro, planes, comisiones, promedios, comparaciones, dos personas, una persona que no está en el libro y los periodos del punto 5.
- **Mudas todavía:** «les hice llegar», «pásame lo que mandé», «destinatarios», «¿a qué personas les mandé?», «give me my remittances», «how many dollars did I send home?».

**Defectos conocidos que dejé, porque la pieza estaba congelada:** «remittances from abroad in August» se contesta como enviado (las 2 de fuera), y «¿cuánto hace que no envío plata?» contesta lo de este mes.

## 5. Visto de paso en el motor
| Pregunta | Qué contesta |
|---|---|
| «¿Cuánto le envié a mamá ayer?», «hoy», «antier», «el viernes pasado» | el **total de siempre**; no hay cifra de ese día |
| «¿Cuánto le envié a mamá el 20 de octubre?» | lo de todo octubre |
| «¿Cuánto le envié a mamá desde agosto?» | solo agosto |
| «¿Cuánto envié en octubre del año pasado?» | octubre de **este** año |
| «¿Cuánto envié en los últimos dos meses?» | «No sé quién es «dos» en tu libro» |
| «¿Cuánto le envié a mamá en los últimos dos meses?» | «Has mandado C$0 a tu mama», y sí hubo envíos |
| «¿Cuánto le envié a mamá y a Carlos?» | solo lo de Carlos |
| «¿Cuánto me mandó Carlos este mes?» | los gastos del mes |
| «¿Cuánto he mandado sin contar a Efraín?» | lo de Efraín |

## 6. Contraste y choque (no deciden)
- **Turnos que el motor calló en el ×12 y el libro nuevo:** la versión 2 contesta 349: 346 bien, 3 a medias (no dicen desde cuándo hay anotaciones) y 0 falsos. Los 349 son del ×12.
- **Sobre exámenes de otras vetas** contestan 2 de 2,767 filas, y las dos son de remesas.
- **Al revés sí hay choque.** Mis piezas anteriores contestan aquí: `gastos` 41 filas (13 de callar) e `historia` 37 (14 de callar). La peor es «lo que me han mandado esta semana», que leen como **despensa**. Si conviven, remesas va primero y las otras deben callar cuando la frase hable de mandar dinero. Esa cerca no está hecha.

## 7. Pronóstico contra resultado
| Qué | dicho | salió |
|---|---|---|
| Primera: manos, bien / contesta fuera | 115 / 4 | 125 / 3 |
| Primera: juntas | 119 / 9 | 125 / 5 |
| Primera: la grande, contesta fuera | 40 | 8 |
| Segunda: manos | 50 % / 3 % | 43 % / 4,3 % |
| Segunda: juntas | 55 % / 6 % | 48 % / 5,9 % |
| Tercera: versión 1 | 45 % / 4 % | 37 % / 3,6 % |
| Tercera: versión 2 | 60 % / 4 % | **51 %** / 1,0 % |

## 8. Examen, juez y sellos
| Hora (UTC, 2026-12-25) | Qué | Commit |
|---|---|---|
| 08:37:35 | **A:** reglas, primer examen y piloto | `bb77b88a` |
| 08:40:58 | **B:** piezas, material, juez y pronóstico | `6eaea42a` |
| 08:43:02 | **A2:** segundo examen (con él sube la primera corrida) | `0f38f949` |
| 08:45:12 | **B2:** versión 2 y pronóstico (con él sube la segunda) | `8fd9e759` |
| 08:45:26 | **A3:** tercer examen | `62b10288` |

- **La verdad** sale de sumar los envíos del libro, sin motor. «Bien» pide la cifra, la ventana nombrada y la persona nombrada si se dijo; en «a quién», todos los nombres con su suma y ninguno de más.
- **El juez** repite mi juicio a mano 98 de 98. Nueve son falsos fabricados, porque el piloto no dio ninguno. Le corregí un fallo antes del sello B, y después no se movió.
- **Las voces de la grande** del primer examen se oyeron antes del sello B, sin mirarlas.

## 9. Lo no ciego y lo no probado
- **Un solo autor** para examen, piezas y juez. Entre B2 y A3 pasan 14 segundos: el orden es real, pero las frases y la pieza salieron de la misma cabeza y el mismo rato.
- **Filas no independientes:** 54 formas en el tercer examen, cada una hasta tres veces. Usa libros de los dos anteriores.
- **Muestra sesgada:** el examen trae solo lo que el motor calla, y si una frase no callaba se probó con otro periodo.
- **Sin medir:** dos personas con el mismo nombre, personas archivadas, nombres que también son palabras, y gastos de remesa apuntados fuera de la categoría Remesas.
- **Sin probar:** la app viva, el teléfono, tiempos, voz real con sus errores y frases de personas reales.
- `origin/main` ya va más adelante. No lo abrí ni lo medí.

## Reproducir
Desde esta carpeta, con `R="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"`. Todo va por entorno.
```
$R --test remesas.test.ts                       # 14 pruebas
PRUEBA=1 $R juez.ts                             # 98 de 98
REJUICIO=1 $R medir3.ts                         # cuentas de la tercera corrida (medir.ts y medir2.ts, las otras)
VUELVE=1 $R motor-solo.ts                       # el motor sin ayuda y las manos delante
X12=<carpeta del ×12> $R choque.ts
FALTAN=lista.json $R medir3.ts                  # lo que ha de oír la grande
OIDO_DIR=<paquete> TEXTOS=lista.json SALIDA=voces.json $R ../asesor-libro-nuevo/oido/oir.ts
VOCES=voces.json $R medir3.ts                   # la tercera corrida entera
```
