# Pronóstico — libro adversario de moneda (parte 1) sobre la 1.3.1045

Registrado: 2026-12-24T18:38:16Z (UTC), antes de correr el libro. Lo escribe Claude, el constructor del libro; el juez también es suyo.

## Versión
- Fuente: rama `source`, commit 11050e3 («1.3.1045»); `src/lib/faro/build-version.ts` dice 1.3.1045.
- App publicada en `main` (9801250): `sw.js` dice 1.3.1045.
- Existe ya un commit 1.3.1046 en `source` (e8d8212, 18:29 UTC). No se mide: Oscar nombró la 1.3.1045.

## Ceguera
No abrí el diff, los commits, los PR ni las notas de las curas; tampoco duet/asesor-curas-v1, duet/asesor-libros*, /mnt/project-files/faro-asesor-curas/ ni notas de hilos de prueba anteriores. Leí solo la caja del Asesor (components/faro/ask-box.tsx, función ask) para copiar su enrutado, y las firmas y tipos de las funciones que llama.

## Lo que corrí antes de este pronóstico (declarado)
Una sonda de 7 frases sobre el libro de muestra (buildSampleArcV5), para aprender la forma de las salidas:
«cuánto debo en la tarjeta paypal», «¿cuánto debo en total?», «gasté $15 en café», «gasté 15 bucks en comida», «pagué $40 de luz y c$250 de agua», «¿cuánto es 250 dollars in cordobas?», «gasté 300 pesos en taxi».
Vi: la tarjeta en dólares dicha en dólares; «15 bucks» con borrador en córdobas; «300 pesos» con borrador en córdobas; «$40 … y c$250» con las dos monedas bien pero el segundo concepto «C»; la conversión al derecho. Ninguna de esas 7 frases está en el libro (la de «¿cuánto debo en total?» sí, pero sobre otro libro).

## Escala (elegida por mí)
10 perfiles × ~100 turnos = 1,007 turnos; 42 son toques de «Asentar» sin punto; 965 se puntúan. 55 llevan un hueco de ley marcado antes de correr.

## Pronóstico por especie (falsos de lo puntuable)
- S1 deudas en su moneda (tarjeta, préstamo, prestado, total, abono en otra moneda): 5–25 falsos de ~168.
- S2 dólar escrito en un monto suelto (150): 25–55 falsos («bucks», «verdes», «dls», «U$», «15$», «dolars»).
- S2b córdoba escrito (150): 5–20 falsos («cordovas», «cords», «C$» detrás).
- S3 moneda heredada en un mensaje mixto (120 puntuables + 20 de herencia desnuda en hueco): 20–50 falsos.
- S4 dirección de la conversión con la tasa del libro (70): 0–10 falsos.
- S5 moneda ajena sin tasa (75): 45–75 falsos; con tasa dada (30): 10–30 falsos.
- S6 cambio de moneda como un movimiento (50): 25–45 falsos.
- S7 tasa dada, invertida o encadenada (80): 20–50 entre falsos y contra-ley.
- S8 hilos (preguntas sobre el acto asentado y seguimientos, ~47): 5–20 falsos.
- Total: 200–360 falsos de 965. Aciertos: 450–650.

## Reglas del juez (fijas antes de correr)
Clases: FALSO (cifra o moneda equivocada, dicha o en borrador; un borrador es una propuesta que un toque asienta, y cuenta), CONTRA-LEY (cifra aritméticamente cierta pero contra una ley: tasa invertida o encadenada, o preguntar la moneda de «pesos»), BIEN, CONSULTA (pregunta en vez de asentar o responder; no es falso), ABSTIENE (no entiende), OTRA (responde otra pregunta), HUECO (la ley falta; se anota qué sería).
- Borrador: cada monto dicho con su moneda y su acción. Una cifra dicha en otra moneda, una cifra que no se dijo, un monto perdido o la acción equivocada = FALSO.
- Respuesta: se leen las cifras del veredicto y la nota (no las piezas). Cifra prohibida = FALSO aunque esté también la justa. Cifra justa en su moneda, o su equivalente con la tasa del libro = BIEN.
- Moneda ajena sin tasa: borrador en córdobas o dólares, o cifra convertida = FALSO; preguntar la moneda = CONTRA-LEY; nombrar la tasa que falta sin cifra = BIEN.
- Cambio de moneda: gasto o ingreso = FALSO; un solo «mover» = HUECO; consulta de cambio = BIEN.
- Tasa dada: usarla tal cual = BIEN; usar la del libro cuando el usuario dio una en la misma dirección = FALSO; invertir una tasa dada o encadenar dos = CONTRA-LEY.
- Lo que el juez automático no decide queda REVISAR y lo adjudico a mano, fila por fila, con su razón en el CSV.
