# REGLA DE 50, LÍNEA DE FAMILIAS — FORMATO DEL BANCO Y DEL CORREDOR

Adaptación de la regla (texto guardado en ~/workspace/regla-de-las-cincuentas-50-rule.md)
a las familias del Asesor. La línea de la ayuda (regla50/) juzga citas del
Manual; esta línea juzga al MOTOR determinista sobre un libro: la familia
que nombra y las cifras que dice. Nada de esta carpeta entra en la app.

## El libro de la familia

Cada banco corre sobre UN libro mínimo propio, escrito para que cada
término de la forma de respuesta de la familia sea un dato explícito y
calculable a mano: saldos, apartados, vencimientos dentro y fuera de la
ventana, colchón, lo ya gastado en la clase que la familia cruza. El
arnés común de las sondas no sirve aquí: sus términos del resto libre no
son calculables a mano sin leer el código, y la respuesta esperada se
fija desde los DATOS y la definición asentada de la familia, nunca desde
lo que el motor contestó (regla 1).

El libro se guarda junto al banco (`libro-<familia>.json`, en la forma
del envoltorio `{ledger, dirty}` de los bancos de banco) y su foto de
mano — cada cifra del libro y qué significa — va en la cabecera del
banco.

## La entrada

```json
{
  "id": "GU-01",
  "familia": "gustos",
  "clase": "construccion",
  "es": "¿Cuánto tengo para gustos?",
  "en": "How much do I have for treats?",
  "esperada": {
    "tipo": "responde",
    "familia": "gustos",
    "cifras": ["$49.71"],
    "sustancia": "la capacidad es la menor entre el libre y lo que la regla 50·30·20 deja tras lo ya gastado en gustos, y dice cuál manda"
  }
}
```

- `id`: prefijo de la familia + número, único en toda la línea.
- `clase`: `construccion` (35) o `sellada` (15, OTRA mano; regla 2).
- `es`/`en`: el par bilingüe nacido junto (regla 4).
- `esperada.tipo`:
  - `responde`: el motor contesta; se juzga la familia exacta y que las
    `cifras` nombradas aparezcan en el veredicto. La `sustancia` es la
    frase de mano que dice qué debe decir la respuesta; el juez de la
    corrida la lee contra el veredicto cuando la familia o las cifras
    no bastan.
  - `abstencion`: la única respuesta válida es el silencio honesto o la
    aclaración; `esperada.razon` lo dice (`falta-dato`, `otra-familia`
    con su nombre, `nadie`). Cuota: ≥8 de 35 y ≥4 de 15 (regla 3).
  - `vecina`: la pregunta se parece a esta familia pero es de otra; es
    un `responde` con la familia vecina esperada — acusa la frontera.
- `esperada.puerta` (opcional; nació con puente, la familia
  transversal): cuando la entrada la trae, BIEN exige además que las
  acciones de la respuesta incluyan ese target de askmap; el valor
  `"ninguna"` exige que la respuesta no traiga ninguna acción — la
  cifra que solo vive en la respuesta no finge una puerta.
- `esperada.cifras` puede fijarse por idioma (`{"es": […], "en": […]}`)
  cuando la respuesta honesta difiere por idioma (nació con
  compuesta): el concepto libre de un libro en español se nombra como
  ausente en inglés, y esa declaración también se fija como cifra —
  el texto entre comillas que el veredicto debe nombrar.
- `esperada.nota` (opcional; nació con compuesta): un texto por idioma
  (`{"es": "…", "en": "…"}`) que la NOTA de la respuesta debe traer —
  la mitad perdida de una compuesta se nombra en su nota, y la
  entrada fija el nombre. Una clave ausente no juzga ese idioma.

## Las cadenas (familias de conversación)

Una familia cuyo objeto es el turno siguiente (seguimiento) no se
juzga con preguntas sueltas: la entrada trae su cadena. `previa`:
`{es, en}` — la pregunta que abre la conversación; debe contestar, o
la entrada cae con «la previa no contestó». `intermedia`: `{es, en}`
opcional — un turno más que no se juzga (el turno nulo, el primer eje
de una cadena de dos). El corredor corre la cadena con el patrón
exacto de la caja: `answerFollowUp` con el marco vivo y, si cede, la
cascada con el convo y el marco enhebrados; el marco y el convo solo
se renuevan cuando el turno contesta. `esperada` juzga el ÚLTIMO
turno. Una entrada sin `previa` es un turno suelto sobre la
conversación vacía — la forma de cercar la abstención sin marco.

## El corredor

Corre el banco contra `answerBankQuestion` sobre el libro de la familia
(la forma de la sonda de pares: mismo ParseCtx, KEY y TODAY del libro).
Se niega a correr `sellada` salvo en el cierre de su familia; al
correrlas las quema en `quemadas-familias.json` y pasan a regresión.
La regresión acumulada = construcción de todas las familias cerradas +
quemadas, con cero regresión permitida (regla 6). El reporte da conteos
completos: bien, mal (con la familia a la que fue y si era la forma tal
cual o una variante), sin respuesta, y las selladas sin correr.

## El orden

El del mapa (MAPA-PROGRAMA-50.md en faro-captura-inteligente): las
cinco desnudas, las del silencio grueso, el resto por el registro.
Tras cada cierre, el Espacio Lógico abre la familia por sus bisagras y
la desconfianza la golpea; las curas nacen en el discriminador.
