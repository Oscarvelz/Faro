# Modalidad del hecho · `grok/modalidad`

Módulo autocontenido, puro y sin estado que lee **la modalidad del hecho** de un fragmento entero: si lo que se dice ocurrió, no ocurrió, es un plan, cuelga de una condición, es un deseo o es una pregunta. Es la última pieza de la cola declarada del Círculo ❄️. Su trabajo es cercar el asentado: que un plan, una hipótesis o un deseo no se asiente como si hubiera pasado.

No está conectado al resto de Faro. Esta tajada no toca `src/`, `package.json`, lockfiles, config ni ninguna otra carpeta `grok/`. Sin reloj, sin estado mutable y sin escrituras.

Construido por el Relevo de Grok (Círculo ❄️) como mano en casa, bajo el contrato de siempre, el 2026-12-20.

## Boca pública

```ts
export type Idioma = 'es' | 'en';
export type Modalidad = 'pasado' | 'negacion' | 'futuro' | 'condicional' | 'deseo' | 'pregunta';

leerModalidad(frase: string, idioma: Idioma): Modalidad | null
```

- Solo `'es'` y `'en'`. Cualquier otro idioma, o un cruce de lengua, devuelve `null`.
- Devuelve la modalidad cuando el fragmento trae una señal del censo declarado, y `null` cuando no trae ninguna: **la afirmación sin marca no es de este lector**. El asiento que compone trata las afirmaciones sin marca con su regla propia; este lector solo nombra la modalidad cuando el fragmento la declara.

## Qué lee, en orden de fuerza de la señal

1. **`pregunta`** — el signo `?` o `¿` en el texto crudo, antes de plegar. Manda sobre todo lo demás: `¿si gasto 200, cuánto queda?` pregunta, no condiciona.
2. **`condicional`** — `si` / `if` abriendo el fragmento: `si gasto 200 en gasolina…`, `si hubiera ahorrado más`, `if i spend 200 on gas…`.
3. **`negacion`** — español: `no` abriendo, salvo que lo que sigue sea territorio de correcciones (ver la cerca de abajo); `nunca`, `jamás`, `tampoco` abriendo. Inglés: `i didn't`, `i did not`, `i don't`, `i never`, `we didn't`, `we did not`, `never` abriendo. La negación manda sobre el plan: `no voy a pagar eso` es negación.
4. **`deseo`** — querer sin plan: `quiero`, `quisiera`, `me gustaría`, `ojalá` abriendo; `i want`, `i wish`, `i'd like`, `i would like` abriendo.
5. **`futuro`** — el plan y el compromiso: `voy a`, `vamos a`, `i will`, `i'll`, `i'm going to`, `we will` abriendo, y las anclas de tiempo futura que abren el fragmento (`mañana`, `pasado mañana`, `el viernes`, `la próxima semana`, `tomorrow`, `next week`, `on friday`).
6. **`pasado`** — el verbo de pasado del censo abriendo (`gasté`, `pagué`, `compré`, `recibí`, `cobré`, `vendió`…; en inglés también tras el sujeto: `i spent`, `she paid`), o un ancla de tiempo pasada en cualquier posición (`ayer`, `anoche`, `la semana pasada`, `yesterday`, `last week`).

## Decisiones de diseño

### Solo la modalidad declarada; la afirmación sin marca calla

El lector podría parecer pobre: `la gasolina está cara` y `rent is 900` salen `null`. Es la cerca deliberada. La modalidad que no se declara no se adivina, porque el error caro de esta pieza no es callar: es asentar como ocurrido lo que era plan, condición o deseo. Quien compone recibe `null` y aplica su regla por defecto a la afirmación sin marca, sabiendo que ningún lector de modalidad vio señal en contra.

### La pregunta se lee en el texto crudo

El pliegue de la casa retira los signos de los bordes, así que la pregunta se busca antes de plegar, en la frase tal como llegó. La consecuencia queda declarada: una pregunta dictada sin signo (`cuánto gasté en gasolina`) sale `null` de este lector, no `pregunta`. El censo prefiere perder esa forma a declarar pregunta todo fragmento que abra con palabra interrogativa, porque las subordinadas abren igual (`cuando fui a la tienda, compré pan` no pregunta nada) y saldrían marcadas como preguntas sin serlo.

### La cerca con correcciones

El `no` que abre una corrección no es negación del hecho: `no, eran 200`, `no fue el lunes` y `no lo anotes` salen `null` aquí, porque ese fragmento lo lee el lector de correcciones. La cerca es por lo que sigue al `no` (`era`, `eran`, `es`, `fue`, `fueron`, `lo`): fuera de esas formas, el `no` de apertura niega el hecho.

### Deseo contra futuro

`quiero` es deseo y `voy a` es futuro, y no se mezclan: el deseo no compromete fecha ni asiento, el plan sí. `ojalá` es deseo aunque nombre un día (`ojalá me paguen el viernes`): la forma manda sobre el ancla, porque el orden de cercas lee el deseo antes que el futuro.

### Las anclas futuras solo abren; las pasadas valen en cualquier posición

`mañana pago 200` anuncia un plan porque el fragmento abre con su tiempo; un fragmento que cierra con tiempo futuro sin abrir con él no trae la señal en la apertura y queda para quien compone. Las anclas pasadas sí valen en cualquier posición (`compré el regalo ayer`), porque un ancla pasada no compite con ninguna otra modalidad del censo: nadie desea ni planea hacia ayer.

## Censo de ambigüedad (todo devuelve `null`)

1. **Afirmaciones sin marca.** `la gasolina está cara`, `el sueldo entra los viernes`, `200 dólares de gasolina`, `the gas is expensive`, `rent is 900`, `pagar la renta`. Sin señal declarada no hay modalidad de este lector.
2. **Preguntas sin signo y subordinadas.** `cuánto gasté en gasolina` sin `?`, `cuando fui a la tienda, compré pan`: ver la decisión de diseño.
3. **El `no` de corrección.** `no, eran 200`, `no fue el lunes`, `no lo anotes`: territorio del lector de correcciones.
4. **Modalidad en mitad de frase sin apertura.** `el sueldo, si entra, alcanza` y demás formas con la señal enterrada: el censo lee la apertura y las anclas declaradas, no cualquier posición.
5. **Lengua cruzada e idioma inválido.** `gasté 200` en inglés, `i spent 200` en español, cualquier otro idioma, y el vacío.

## Archivos creados

| Archivo | Qué hace |
|---|---|
| `grok/modalidad/index.ts` | Reexporta `leerModalidad` y los tipos públicos. |
| `grok/modalidad/leerModalidad.ts` | Boca del módulo: las cercas por idioma, en orden de fuerza de la señal. |
| `grok/modalidad/tipos.ts` | `Idioma` y `Modalidad`. |
| `grok/modalidad/normalizar.ts` | Pliegue de dictado y tokens, con la puntuación de pausa fuera por token. |
| `grok/modalidad/modalidad.test.ts` | Pruebas `node:test` + `node:assert/strict`. |
| `grok/modalidad/LEEME.md` | Este documento. |

## Cómo probar

```bash
npx tsx --test --test-reporter=spec "grok/modalidad/*.test.ts"
```

Resultado de la corrida en casa al entregar: **10 pruebas, 10 en verde, 0 fallos** (7 suites: pregunta, condicional, negación con su cerca de correcciones, deseo, futuro, pasado, censo de sin-señal, pureza y determinismo). Tipos en estricto sobre las fuentes del módulo: sin errores.
