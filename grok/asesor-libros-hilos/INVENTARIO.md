# Inventario · fuente 1.3.1059

Leído en `c2dac758e6f452373afb351daded2cc270150c5a`. Tener una capacidad aquí no decide la clave. Si se pide algo razonable y no existe, lo correcto es que el Asesor lo diga.

## Orden del turno en la caja

`ask-box.tsx`, función `ask`:

1. Diálogo de crear pendiente (`crearRespuesta`, línea 481). «Olvídalo» cierra sin crear.
2. Respuesta de relato pendiente: faltan concepto, monto, acción, origen o destino (`parseRelatoRespuesta`, línea 511). La tarjeta queda fuera de esa continuación, dicho en el comentario de las líneas 507-510.
3. Respuesta de programa pendiente (`parsePrograma` sobre la frase guardada más lo nuevo, línea 529).
4. Respuesta u afinado de orden pendiente (`parseOrdenRespuesta`, línea 554).
5. Nombre del Asesor, si acaba de preguntar cómo llamarlo (línea 571).
6. Expediente de exportación, si hay un plan vivo (línea 604).
7. Entrega: bloqueo, tarjeta o pregunta de qué exportar (líneas 619-642).
8. Si no es pregunta: relato, programa, orden, crear. El relato desnudo y la pregunta de acción ceden el turno y solo se presentan si la cascada calla (líneas 663-730).
9. Seguimiento con marco vivo, luego `answerBankQuestion` (líneas 757-761).
10. Libreta: `alPreguntar` y `aplicarTurno` (líneas 756 y 765).
11. Si la cascada calla: acuse, luego orden de reserva, luego oído grande si está instalado (líneas 848-871).

## Órdenes y costuras

| Qué se oye | Quién lo lee | Borrador | Costura al confirmar |
|---|---|---|---|
| Gasto, ingreso, traslado, apartado, abono de tarjeta, préstamo | `parseRelato` en `relato.ts` | `drafts` o `ask` | `settleRelatoDrafts` |
| Programar un pago o un recordatorio | `parsePrograma` en `relato.ts` | borrador de programa | `settleProgramaDrafts` |
| Archivar, corregir monto o fecha, ajuste, tope, buscar | `parseOrden` en `orden.ts` | `order`, `ask`, `found`, `note` | `applyOrdenDraft` |
| Crear categoría | `crearInicio` / `crearRespuesta` | propuesta | `applyCrearDraft` |
| Exportar | `analizarEntrega` | plan de expediente | la hoja de exportación, no el libro |
| Acuse | `acuseSolo` | ninguno | no toca el libro |

Diálogos pendientes vistos en los tipos: relato pide monto, origen, destino, concepto, tarjeta, exceso, préstamo o acción (`relato.ts:102`). Orden pide objetivo, moneda o categoría (`orden.ts:66`). Crear pide conflicto, tipo o dónde (`crear.ts`).

El pago de tarjeta es abono, no gasto (`relato.ts:1044-1057`). Si el libro no tiene tarjetas, esa puerta pasa en silencio y no asienta un gasto falso.

`cardsOf` (`cards.ts:140-151`) muestra las tarjetas de fábrica Chase, Wells Fargo y PayPal aunque el libro no las haya guardado, salvo que estén en `cardsOff`. Los mundos de esta tanda apagan esas tres.

## Cabezas y mentes

| Cabeza | Quién la llama | Cuándo | Qué puede cambiar |
|---|---|---|---|
| Oído chico | `ask2.ts:36209` `cabezaOidoVota` | turno fresco, sin marco ni cuenta fijada | si vota «anotar», la cascada calla |
| Forma | `ask2.ts:35757`, `40506`, `40525` | ejes de un turno suelto y turno muerto | etiqueta la familia; no sirve cifra |
| Familia segunda | `ask2.ts:37783` | salida de la cascada | sombra: ninguna rama la lee para responder |
| Ciudadano | `ask2.ts:1283`, `22918`, `22955`, `23093`, `23169`, `35299`, `35329` | solo si hay rival de nombre o varios candidatos | resuelve a un ciudadano o se abstiene |
| Oído grande ONNX | `ask-box.tsx:394-410` `oirPregunta` | solo si la cascada quedó muda y la mente está instalada | puede reescribir a la pregunta canónica y volver a preguntar |
| Lectores, auditor, consejos, alcance | adaptadores en sombra | salida de la cascada o del relato | quedan asentados; no sirven la respuesta |

Sin pesos cargados, ninguna cabeza vota (`cabeza-ciudadano.ts:29-30` y `120-121`).

## Por qué ciudadano no votó en la tanda anterior

El arnés de la tanda anterior sí cargó los pesos (`correr.mjs` de esa tanda, línea 59) y sí envolvió `cabezaCiudadanoResuelve` y `cabezaCiudadanoGuarda`. El `votos.json` de L1 solo tiene OIDO, FAMILIA y FORMA. El contador crea la cubeta en la primera llamada, así que esas dos funciones no se entraron.

La cabeza solo se llama cuando el nombre choca: un rival (`ask2.ts:1283-1285`) o varios planes o fondos casados (`ask2.ts:35298-35300` y `35328-35330`). `reRivalDeToken` (`ask2.ts:35284-35287`) ni siquiera mira nombres de varias palabras. Las preguntas cortas de aquella tanda casi nunca armaron ese choque, y el camino no llegó a la cabeza.
