# Libro nuevo: cazar especies sin nombre · main 1.3.1060

**Veredicto: hay especies nuevas, y las tres más grandes son del hilo, del turno compuesto y del rango de fechas.** De 5,064 filas, 2,923 bien (57.7 %) y 596 falsos (11.8 %). Propongo 26 especies en 1,931 filas; la casa adjudica cuáles son nuevas.

1. **El hilo se rompe solo.** De 192 cadenas, 5 salen enteras. En el primer turno acierta el 100 %; del noveno en adelante, entre el 25 % y el 43 %. Las mismas preguntas, sueltas y completas, salen bien las 1,940 veces.
2. **Dos actos y una pregunta: 0 bien de 320.** Los mismos dos actos sin la pregunta salen bien las 320 veces.
3. **«Desde noviembre» es solo noviembre.** Los rangos fallan siempre, también lejos del borde. El cambio de mes y de año, en cambio, está sano.

| | |
|---|---|
| Versión | main 1.3.1060, fuente `60f16436b3d89f09764f7c657be8f88301a8773d`, dist `9880f45d6746d48046eaf65d567ba7997fcf27ab`. Al terminar, main sigue en `9a3ea07f` (1.3.1060) |
| Pronóstico | commit `ddfa299b`, 05:06 UTC, antes de leer los mecanismos |
| Sello 1 (libro, claves, diseño) | commit `47dbf9c3`, 05:12 UTC |
| Sello 2 (juez y su examen) | commit `1e35fe97`, 05:16 UTC, antes de correr |
| Corrida única | commit `49dbda39`, 05:17 UTC; 3,446 controles junto a las 5,064 filas |

## Conteo (juez final)

| | territorio | bien | falso | mudo | otra pregunta | pregunta de vuelta | a medias | hueco | suma |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| T1 | cadenas largas de lectura | 1,296 | 232 | 258 | 370 | 72 | 0 | 24 | 2,252 |
| T2 | libro compartido | 11 | 43 | 6 | 48 | 0 | 6 | 0 | 114 |
| T3 | Esencial y Ritmo contra Completo | 216 | 33 | 21 | 36 | 0 | 18 | 0 | 324 |
| T4 | dictado simulado, sin oído | 234 | 60 | 0 | 0 | 30 | 18 | 0 | 342 |
| T5 | futuro y planes | 51 | 11 | 41 | 15 | 2 | 0 | 0 | 120 |
| T6 | dos actos y una pregunta | 0 | 194 | 0 | 74 | 0 | 52 | 0 | 320 |
| T7 | tiempo relativo en el borde | 1,105 | 0 | 0 | 356 | 3 | 56 | 0 | 1,520 |
| T8 | segundo libro y archivados | 10 | 23 | 20 | 11 | 0 | 2 | 6 | 72 |
| | **Total** | **2,923** | **596** | **346** | **910** | **107** | **152** | **30** | **5,064** |

El peso de cada territorio lo elegí yo: el total no es la tasa de acierto de Oscar en la calle.

## Método

- **Cada fila lleva control donde se puede:** la misma pregunta entera, sola y en sesión fresca. Control bien y fila mal quiere decir que lo rompió el territorio. Los controles no entran en el conteo. T1: 1,940 de 1,940 bien. T4: 306 de 306. T6: 320 de 320. T7: 725 de 880.
- **Los rangos de T7 no llevaban control.** Lo suplí después con sondas (`sondas.ts`, fuera del conteo), que también reducen cada especie a su caso mínimo.
- **Diez libros sintéticos** de una sola moneda y sin nada sin categoría, para no volver a medir lo conocido. Seis en español y cuatro en inglés.
- **Lo que cada sección NO remide** está en `DISENO.md`, escrito antes de correr.
- `especies.py` reparte por regla las 2,141 filas que no salieron bien: 1,931 en especies, 180 fuera de ellas y 30 en huecos.

## Especies

### Del hilo (T1): 892 filas

Las filas de una cadena no son independientes: un fallo arrastra los siguientes. Por eso va también cuántas cadenas empiezan a fallar por ahí.

| | especie | filas | primer fallo en | espécimen mínimo |
|---|---|---:|---:|---|
| 1 | **El tema viejo que revive** | 92 | 34 cadenas | «¿cuánto gasté en café este mes?» · «¿y en despensa?» (bien) · «¿y en octubre?» → C$1,710 en **Café** |
| 2 | **«El mes pasado» que resbala** | 180 | 18 cadenas | «¿cuánto gasté en octubre?» · «¿y el mes pasado?» → **septiembre**. Repetido, sigue bajando hasta meses de antes del libro: «en mayo gastaste C$0» (80 falsos) |
| 3 | **El concepto nuevo tira el mes** | 151 | 51 cadenas | «¿cuánto gasté en despensa en octubre?» · «¿y en café?» → «En **este mes** gastaste C$1,944 en Café» |
| 4 | **El mudo que borra el hilo** | 113 | 0 cadenas | una pregunta sin respuesta y luego «¿y este mes?» → calla (98), o sirve «te quedaron C$8,408» (15). Con «a ver» en medio no pasa |
| 5 | **Cuentas sobre lo recién contestado** | 144 | 24 cadenas | tras dos cifras: «¿y la diferencia?», «súmalos», «¿cuál de los dos fue más?» → 0 de 144 |
| 6 | **Corregir una lectura, tomado por acto** | 152 | 20 cadenas | «¿cuánto me entró este mes?» · «no, perdón, lo que gasté» → «Me falta el monto de lo que». «actually in October» → «Which one? Name the line» |
| 7 | **«Ese cambio no logro aplicarlo»** | 60 | 40 cadenas | a cambios bien dichos: «no, digo en octubre», «¿y en medicinas?» |

- **1, por qué:** se ve que hay dos memorias. La respuesta que empieza con «Siguiendo tu pregunta» no actualiza la que lee la elipsis siguiente.
- **3, por qué:** depende del concepto. Despensa, gasolina, internet, taxi y ropa heredan el mes; café, luz, restaurante, medicinas y cine lo pierden siempre que no es este mes (80 de 80 en la elipsis).
- **6** es pariente de «la pregunta tomada por orden», que la casa ya conoce. Lo distinto: aquí es una corrección.

### Del turno compuesto (T6): 320 filas

| | especie | filas | espécimen |
|---|---|---:|---|
| 8 | **La pregunta que se traga los actos** | 320 | «Gasté 230 en despensa y gasté 95 en gasolina. ¿Cuánto llevo en gasolina este mes?» → «**Sí, puedes con ese gasto**…» |

No importa el orden ni la puntuación. Tiene tres caras:
- **En español:** toma lo ya gastado por una consulta de si alcanza. En 120 filas además suma como gasto un ingreso o un préstamo: «Me pagaron 1400… le presté 230» → «el gasto de una vez (C$1,630)».
- **En inglés, con puntos:** toma el monto del acto por una cifra que verificar: «No: in this month it was $689, not $23».
- **En inglés, todo pegado:** asienta los actos (a veces pierde uno) y calla la pregunta (32 filas).

Con **un** solo acto y una pregunta también falla (cinco sondas de cinco).

### Del tiempo (T7): 417 filas

| | especie | filas | espécimen | ¿es del borde? |
|---|---|---:|---|---|
| 9 | **El rango que se queda en un extremo** | 192 | «desde noviembre» → solo noviembre. «del 20 de diciembre al 5 de enero» → solo el 5 de enero. «en noviembre y diciembre juntos» → habla de tus ahorros | no: falla igual en noviembre |
| 10 | **La ventana leída como monto** | 72 | «how much did I spend in the last 3 months?» → «**No**: … it was $5,975, **not $3** — the difference is $5,972» | no; solo en inglés y con la cifra en número («three» sale bien) |
| 11 | **«Los últimos 10 días» no existe** | 85 | «No tengo nada anotado como «ultimos»», o sirve este mes | no |
| 12 | **El trimestre pasado es «este mes»** | 48 | «En este mes gastaste C$0» | no |
| 13 | **«Octubre del año pasado» es el de este año** | 12 | en 2026 → «En octubre de 2026 gastaste C$12,290» | no |
| 14 | **El ingreso del año pasado, vuelto comparación** | 8 | en 2027: «¿cuánto me entró el año pasado?» → «del año pasado no tienes nada anotado de enero a enero» | sin comprobar |

Dos de las 72 de la especie 10 son de T8. La 11 la confirman sus controles y las demás, las sondas. **Lo sano:** «ayer», «esta semana», «la semana pasada», «el mes pasado», «hace dos meses», la quincena, el fin de semana y el mes nombrado cruzan bien el borde. La 12 y la 13 son parientes del periodo que se estrecha en silencio.

### Del dictado (T4): 106 filas

| | especie | filas | espécimen |
|---|---|---:|---|
| 15 | **La cifra corregida asienta las dos** | 36 | «gasté 140 no perdón 160 en gasolina» → 140 en «**No perdon**» y 160 en Gasolina |
| 16 | **«No, olvídalo» asienta igual** | 18 | «gasté 300 en despensa no olvídalo» → borrador de 300 |
| 17 | **El número hablado, a trozos** | 36 | «gasté mil 200» → **200** en «Mil»; «a hundred and eighty» → **100**; «forty five» → pide el monto |
| 18 | **La muletilla como concepto** | 16 | «eh gasté este 160 en gasolina» → 160 en «**Eh este**» |

- Preguntar dictando va bien: muletillas, repeticiones, colas y sin tildes, todo bien. Lo que se rompe es **asentar**.
- **Sin filas en el libro, visto en el piloto y en cuatro sondas:** «gasté 160 en cine» se asienta como «**Cien**».
- «Gasté 350 en internet no en ropa» elige uno u otro según la palabra. Es ambiguo y no lo cuento como fallo.

### Del libro compartido (T2): 103 filas

| | especie | filas | espécimen |
|---|---|---:|---|
| 19 | **Lo de los dos, a nombre de uno** | 49 | «¿cuánto gastó Tomás este mes?» → «gastaste C$11,721», que es de los dos. Igual con «mi esposo», con Ramiro, que no existe, y con «yo solo» |
| 20 | **La firma existe y no contesta** | 54 | «¿quién anotó la gasolina?» → «Las líneas firmadas de tu libro las anotó: «Julia», «Tomás»» |

El libro guarda quién firmó cada línea, pero ninguna respuesta lo usó para separar. Lo único que sale bien es preguntar por los dos juntos (11 de 12).

### De los otros libros (T8): 50 filas

| | especie | filas | espécimen |
|---|---|---:|---|
| 21 | **Otro libro contestado con este** | 23 | «¿cuánto se gastó en el libro archivado en septiembre?» → la cifra del libro abierto. «gasté 90 en café, ponlo en el otro libro» → lo asienta en este sin decirlo |
| 22 | **El libro buscado como concepto, o mudo** | 27 | «¿cuántos libros tengo?» → «No tienes movimientos en «Libros»» |

### De los planes (T5) y los modos (T3): 43 filas

| | especie | filas | espécimen |
|---|---|---:|---|
| 23 | **El plan dictado, ignorado o torcido** | 19 | «necesito 900 para abril, ¿cuánto guardo al mes?» → «Para abril tendrías **C$131,847.48**». «si gasto 300 menos al mes, ¿cuánto ahorro?» → «Sí, puedes con ese gasto» |
| 24 | **«Recuérdame» asentado en el pasado** | 4 | el 17 de diciembre: «recuérdame pagar 300 de despensa el 28» → gasto del 28 de **noviembre**, concepto «Recuerdame pagar». En inglés, en cambio, pregunta de más |
| 25 | **El enero que viene, leído como el que pasó** | 2 | «¿cuánto se me va a ir en enero?» → «no guarda nada de enero de 2026». Con «voy a gastar» sale bien |
| 26 | **La puerta que el modo no tiene** | 18 | en Esencial y Ritmo, «¿cómo importo mi banco?» da los pasos sin decir que vive en Completo |

**Las cifras no cambian con el modo:** de 108 preguntas en los tres modos, ninguna dio dos cifras distintas.

### Fuera de las especies: 180 filas

- **90** de T3 fallan igual en los tres modos, así que no son de ese territorio. Entre ellas, 6 falsos de la ley 43 («te quedan» ya descuenta lo apartado).
- **44** del futuro, casi todas mudas: «¿qué me espera en enero?».
- **40** «a ver» o «let me see» en medio de una cadena, mudos y sin daño al hilo.
- **6** sueltas: 4 mudos a «¿por qué agosto sale en cero?» y 2 que suman los dos conceptos.

## Pronóstico contra resultado (%)

| | bien | falso | mudo | a medias | otra pregunta |
|---|---|---|---|---|---|
| T1 | 57.5 (35–55) **mejor** | 10.3 (15–30) **mejor** | 11.5 (8–22) | 0 (2–8) no | 16.4 (8–20) |
| T2 | 9.6 (15–35) **peor** | 37.7 (10–25) **peor** | 5.3 (25–45) no | 5.3 (0–8) | 42.1 (10–30) no |
| T3 | 66.7 (55–75) | 10.2 (6–16) | 6.5 (5–15) | 5.6 (2–10) | 11.1 (4–14) |
| T5 | 42.5 (15–35) **mejor** | 9.2 (15–35) **mejor** | 34.2 (20–40) | 0 (2–10) no | 12.5 (10–25) |
| T6 | 0 (0–10) | 60.6 (15–35) **peor** | 0 (2–15) no | 16.3 (40–70) no | 23.1 (3–15) no |
| T7 | 72.7 (35–55) **mejor** | 0 (18–35) **mejor** | 0 (8–22) no | 3.7 (1–8) | 23.4 (8–20) no |
| T8 | 13.9 (5–20) | 31.9 (25–50) | 27.8 (15–35) | 2.8 (0–5) | 15.3 (15–40) |

Entre paréntesis, lo que dije. En T4 no di cifras. Acerté 17 de 35 casillas: todas las de T3 y T8, y 7 de las otras 25.

| apuesta | dije | salió |
|---|---:|---|
| la corrección que resetea | 70 % | sí, por otro lado: pierde el mes, no el filtro (especie 3) |
| el hilo que revive | 50 % | sí (1) |
| la pregunta que se traga los actos | 80 % | sí, y peor (8) |
| la cifra que ignora lo recién dictado | 60 % | casi no: ni siquiera llega a dar la cifra |
| el otro libro contestado con este | 75 % | sí (21) |
| el futuro contestado en pasado | 65 % | no: proyecta y dice su supuesto. Solo 2 filas de enero (25) |
| el enero sin año pasado | 45 % | no: el borde está sano |
| la persona del otro | 55 % | sí (19) |
| la promesa que el modo no cumple | 40 % | sí (26) |
| dos cifras según el modo | 30 % | no |

**No las vi venir:** el mes que resbala (2), el concepto que pierde el mes (3), los rangos (9) y la ventana leída como monto (10).

## Huecos, tras aplicar el anexo

| | hueco | filas | qué hace hoy |
|---|---|---:|---|
| N1 | Un acto en medio de una cadena, ¿corta el hilo? «¿cuánto gasté en café?» · «gasté 45 en despensa» · «¿y en octubre?» | 24 | calla en las 24 |
| N2 | Un mes apartado en el Archivo, ¿se contesta en cero o se dice que está apartado? | 6 | contesta C$0 sin decir que está apartado |

Los nombré antes de correr. Nunca enseñó la cifra apartada.

## Cambios después de los sellos

**Entre el sello 1 y el 2, antes de correr:** el piloto descubrió que mi oráculo perdía los gastos del día 31 en meses de 30. Corregí `libros.ts` y cambiaron 150 claves de 5,944. Ningún turno cambió, y el piloto se corrió otra vez.

**Después de correr:** el juez reprodujo el examen de 482 filas al 100 % y aun así tenía fallos en formas que el examen no traía. Los encontré leyendo muestras. Rejuzgué todo desde las salidas guardadas; cambian 82 filas:

| | bien | falso | mudo | otra pregunta | pregunta de vuelta | a medias | hueco | suma |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Juez sellado | 2,927 | 635 | 346 | 885 | 107 | 134 | 30 | 5,064 |
| **Juez final** | **2,923** | **596** | **346** | **910** | **107** | **152** | **30** | **5,064** |

- **A mano, 76 filas** que el juez sellado dejó en «revisar» (`a-mano.json`). Ya están dentro de las dos cuentas; sin ellas, el sellado daba 2,898 bien y 628 falsos.
- **Lectura del rótulo:** «sin quedarnos en Café» se leía como Café, el día sin gastos como falso y la quincena como mes. Quita 27 falsos.
- **«¿Cuánto me entró el año pasado?» contestada con una comparación** (8): otra pregunta, antes falso.
- **La cifra coincide por casualidad pero dice ser de otro periodo:** a medias, antes bien (16).
- **44 claves enmendadas** (`enmiendas.json`; las selladas no se tocan): 36 de «en A no en B», ambiguas, donde ahora valen las dos lecturas; 2 de «ahorrado en marzo», donde la clave estaba mal y el motor bien; 6 de «¿cómo voy?», que ahora exigen la ley 43.
- **«¿Más en este libro o en el de Irene?»** (2): mi juez daba clases distintas en español y en inglés; ahora, otra pregunta en ambos.

El juez final sigue en 482 de 482. El examen se juzgó con las claves selladas: sus filas de «en A no en B» no se rejuzgaron.

**Anuladas:** ninguna.

**Leído a ojo:** el piloto entero (482), hasta cinco filas de cada grupo de clase y causa del libro, y una muestra al azar de 140 en la frontera «a medias»/«otra pregunta» (50 y 90, en `muestra-frontera.json`), donde no hallé ninguna mal puesta.

## Votos por cabeza

| | OÍDO | FAMILIA | FORMA (votos de llamadas) | CIUDADANO |
|---|---:|---:|---:|---:|
| T1 | 708 | 1,461 | 325 de 472 | 0 |
| T2 | 114 | 114 | 4 de 9 | 0 |
| T3 | 324 | 324 | 3 de 45 | 0 |
| T4 | 150 | 150 | 0 | 0 |
| T5 | 106 | 108 | 26 de 63 | 0 |
| T6 | 288 | 288 | 0 | 0 |
| T7 | 1,520 | 1,520 | 0 | 0 |
| T8 | 68 de 69 | 70 | 10 de 28 | 0 |

**CIUDADANO no votó nunca**, igual que en el ×12: esto mide el motor sin ella. OÍDO aquí es la cabeza pequeña de `public/`, no el oído ONNX.

## Lo no probado

- **El oído ONNX no corrió**, y era parte del encargo. El modelo vive en un almacén privado que exige la sesión de la persona, y no intenté saltármelo. Para medirlo hace falta el archivo del modelo.
  - Según leí en el código, escribe la voz el reconocimiento del teléfono. El ONNX lee texto, y solo cuando el motor calla.
  - Por eso no habría cambiado T4, que no tiene mudos. Podría tocar los **346 mudos** del libro; cuántos, no lo sé.
- **Voz real:** T4 es texto que imita un dictado. Ningún teléfono escuchó nada.
- **La app viva:** nada se vio en pantalla. El corredor copia a mano el `ask()` de la caja, así que «asienta» quiere decir que levanta el borrador.
- **El libro compartido visto por quien lo recibe:** esa vista no tiene Asesor. Medí el libro de la dueña, con firmas de los dos.
- **«Segundo libro»:** no encontré en el código un segundo libro propio abierto a la vez. Medí el archivado y las preguntas sobre uno que no está.
- **La causa de cada especie** la deduzco de las respuestas; salvo donde lo digo, no la seguí en el código.
- **No certifico mi trabajo:** escribí el libro, las claves, el examen y el juez.

## Archivos

`PRONOSTICO.md`, `DISENO.md`, `SELLO-1.txt`, `SELLO-2.txt` · `libros.ts`, `armar.ts` (el libro) · `turnos.jsonl`, `claves.json`, `enmiendas.json` · `correr.ts`, `hook.mjs` · `corridas/*.gz` (respuestas y controles) · `examen-a-mano.py`, `juez-sellado.py`, `juez.py`, `a-mano.json` · `juicio-libro.jsonl`, `juicio-libro-sellado.jsonl` · `especies.py`, `especies.json` (la especie de cada fila) · `sondas.ts`, `sondas-respuestas.jsonl`.

Volver a juzgar, desde esta carpeta: `python3 -B juez.py libro`, y luego `python3 -B especies.py`. El examen: `python3 -B juez.py piloto`.
