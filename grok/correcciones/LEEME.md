# Correcciones dictadas · `grok/correcciones`

Módulo autocontenido, puro y sin estado que lee **un fragmento entero** como un acto de corrección sobre lo recién dicho: una **retractación** de la acción anterior o una **sustitución** del dato. Es la pieza de correcciones con el alcance ensanchado que la cola del Círculo ❄️ declaraba: no solo se corrige un dato, también se retira la acción (`no lo anotes`, `cancela eso`) y se nombra la parte que se retira (`quita lo de la gasolina`). Si el fragmento no es una corrección limpia, devuelve `null`. La confianza gana a la cobertura.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Sin reloj, sin estado mutable y sin escrituras.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export type Idioma = 'es' | 'en';
export type Correccion =
  | { tipo: 'retractacion'; objetivo: string | null }
  | { tipo: 'sustitucion'; nuevo: string };

leerCorreccion(frase: string, idioma: Idioma): Correccion | null
```

- Solo `'es'` y `'en'`. Cualquier otro idioma, o un cruce de lengua, devuelve `null`.
- `retractacion` sin objetivo retira lo último asentado; con `objetivo`, retira la parte nombrada, en el texto plegado de la casa.
- `sustitucion` trae en `nuevo` la carga que sigue a la marca de corrección, plegada (minúsculas, sin acentos, sin puntuación de pausa), para que el asiento que compone la lea con los demás lectores (cifras, fechas, nombres). Este lector no interpreta la carga: la entrega.

## Qué lee

**Retractación total (la frase entera es la forma).** Español: `olvida eso`, `olvídalo`, `olvida lo anterior`, `olvida lo último`, `borra eso`, `bórralo`, `borra lo último`, `cancela eso`, `cancélalo`, `cancela lo último`, `anula eso`, `descarta eso`, `descártalo`, `quita eso`, `tacha eso`, `táchalo`, `eso no`, `eso no pasó`, `eso no va`, `no lo anotes`, `no lo registres`, `no lo guardes`, `no lo cuentes`, `me equivoqué`, `fue un error`, `error mío`. Inglés: `forget that`, `forget it`, `scratch that`, `scratch it`, `never mind`, `cancel that`, `delete that`, `erase that`, `don't record that`, `do not record that`, `that did not happen`, `that was wrong`, `my mistake`, `i made a mistake`, `that was a mistake`.

**Retractación con parte nombrada.** Español: verbo de retractación + `lo de` / `lo del` + objetivo: `quita lo de la gasolina` → objetivo `la gasolina`; `borra lo del súper` → objetivo `super`. Inglés: verbo + `the` + objetivo: `delete the gas entry` → `gas entry`; `forget the taxi` → `taxi`.

**Sustitución (marca + carga, carga obligatoria).** Español: `mejor dicho`, `quiero decir`, `en realidad`, `corrijo`, `corrección`, `era`, `eran`, `no era`, `no eran`, `no es`, `no fue`, `no fueron`. Inglés: `i mean`, `make that`, `make it`, `no it was`, `correction`, `actually`.

## Decisiones de diseño

### El alcance ensanchado: retirar la acción, no solo el dato

La corrección clásica cambia un dato y deja el asiento en pie. La forma que esta pieza añade es la que retira el asiento mismo: la persona decide que lo dicho no debió asentarse (`no lo anotes`, `eso no pasó`, `scratch that`). Por eso la retractación es un tipo propio y no una sustitución con carga vacía, y por eso la declaración de error sin reemplazo (`me equivoqué`, `that was wrong`) retracta: deja el dato anterior desautorizado por su dueño, y conservarlo sería lo contrario de lo dicho.

### Los verbos de ser lejanos no abren corrección sueltos

`fue` y `fueron` sueltos no son marca: abren hechos (`fue a la tienda`, `fueron 200 personas`) tantas veces como correcciones. Con `no` delante sí entran (`no fue el lunes…`): el `no` ancla la corrección. La misma cerca en inglés: `it was` y `that was` sueltos quedan fuera (`it was a gift`), `no it was` entra. `era` y `eran` sí entran sueltos: en posición de fragmento tras un asiento nombran el dato en pie (`eran 200`, `era en efectivo`), y su lectura de hecho suelto es la rara. La asimetría queda declarada aquí porque es una decisión, no un descuido.

### Las cortesías no cargan la corrección, y tampoco la bloquean

`perdón` y `sorry` no son marcas: por sí solas no corrigen nada, y seguidas de algo que no es corrección el fragmento sigue fuera (`sorry, i am late`, `perdón por el ruido`). Pero la cortesía que abre el fragmento tampoco lo cierra: se aparta y lo que sigue se lee por su propia marca, sea sustitución o retractación (`perdón, eran 200` se lee por `eran`; `perdón, olvida eso` retracta; `sorry, make that 200` sustituye). La cura de esta forma la nombró el juez del Círculo ❄️ en su verificación de la primera entrega, y va fijada por casos en la suite.

### La carga viaja plegada y sin interpretar

`nuevo` y `objetivo` salen en el pliegue de la casa: minúsculas, acentos plegados, apóstrofos fuera y puntuación de pausa retirada también dentro de la frase (`corrijo: 150` y `correction, 150` leen su marca). Quien compone recibe el texto como los demás lectores reciben el suyo.

## Censo de ambigüedad (todo devuelve `null`)

1. **Hechos y negaciones del hecho sin marca.** `fui a la tienda`, `fue a comprar gasolina`, `no fui a trabajar`, `no pasó el camión`, `it was a gift`, `that was yesterday`, y los asientos mismos: `gasté 200 en gasolina`, `i spent 200 on gas`. Negar un hecho es territorio del lector de modalidad; aquí solo entra la negación que desautoriza lo recién asentado y trae su ancla (`eso no pasó`, `that did not happen`).
2. **Marcas sin carga.** `mejor dicho`, `eran`, `i mean` a secas: anuncian una corrección que no llegó.
3. **Cortesías sin corrección detrás, y pausas.** `perdón` a secas, `perdón por el ruido`, `sorry` a secas, `sorry, i am late`, `espera`, `wait`, `no`, `no sé`. (La cortesía seguida de una corrección sí lee, por la marca que sigue: ver la decisión de diseño.)
4. **Dos actos en un respiro.** `olvida eso y anota 200`, `forget that, it was 200`: retractar y asentar en la misma frase es composición, territorio del banco de frases compuestas, no de este lector.
5. **Preguntas y lengua cruzada.** `¿cuánto era?`, `olvida eso` en inglés, `forget that` en español, idioma inválido y vacío.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/correcciones/index.ts` | Reexporta `leerCorreccion` y los tipos públicos. |
| `grok/correcciones/leerCorreccion.ts` | Boca del módulo: censos de retractación y marcas de sustitución por idioma. |
| `grok/correcciones/tipos.ts` | `Idioma` y `Correccion`. |
| `grok/correcciones/normalizar.ts` | Pliegue de dictado y tokens, con la puntuación de pausa fuera por token. |
| `grok/correcciones/correcciones.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/correcciones/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/correcciones/*.test.ts"
```

Resultado de la corrida en casa al entregar la cura: **12 pruebas, 12 en verde, 0 fallos** (7 suites: retractación total en español e inglés, retractación con parte nombrada, sustitución en español e inglés, la cortesía que abre, censo de no-correcciones, pureza y determinismo). Tipos en estricto sobre las fuentes del módulo: sin errores.
