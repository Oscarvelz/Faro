# Cordialidad del Asesor · grok/cordialidad

Módulo autocontenido, puro y sin estado que reconoce un turno de trato social y, si el turno es una forma social pura, devuelve una respuesta cálida y breve. Si el turno trae cualquier otra cosa, devuelve `null` para que el resto del sistema lo atienda. No está conectado al Asesor: esta tajada no toca `src/` ni ningún archivo existente.

Esta es la **segunda tajada**. Parte de `grok/cordialidad-v1` (primera tajada, sin fusionar) y vive en `grok/cordialidad-v2`.

## Qué se construyó

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada: `Idioma`, `Familia` (ahora ocho), `ContextoCordial` (incluye `cierre?`), `FormaDetectada`. |
| `normalizar.ts` | Normalización para dictado: minúsculas, sin acentos, sin `¿¡` ni puntuación, letras alargadas exprimidas. Nombre usable e índice entero. |
| `formas.ts` | Censo cerrado de formas puras en español e inglés, detección, regla de idioma y familia efectiva cuando `cierre` es verdadero. |
| `repertorio.ts` | Listas de respuestas por familia e idioma, con y sin nombre. Rotación por índice. Voz inglesa revisada. |
| `cordialidad.ts` | Boca del módulo: `responderCordialidad(texto, contexto)`. |
| `index.ts` | Reexporta la API pública. |
| `cordialidad.test.ts` | 150 pruebas de v1, sin cambiar expectativas. |
| `cordialidad.v2.test.ts` | Pruebas de la segunda tajada. |
| `LEEME.md` | Este documento. |

Uso:

```ts
import { responderCordialidad } from './grok/cordialidad/cordialidad.ts';

const linea = responderCordialidad('Hi', {
  nombre: 'Oscar',
  idioma: 'es',
  primerSaludo: true,
  primeraDespedida: false,
  indice: 0,
  cierre: false,
});
// string cordial, o null si el turno no es trato puro
```

El espécimen del defecto sigue siendo `"Hi"`: el Asesor respondía «Eso todavía no lo sé responder». Este módulo, ante ese turno, devuelve un saludo en inglés.

## Qué cambió en v2

1. **Cuatro familias nuevas**, en español e inglés, también dictadas: buenos deseos, respuesta al agradecimiento, felicitación pura y disculpa pura.
2. **Flag de sesión `cierre`**: con `cierre: true`, «buenas noches» y «good night» se contestan como despedida.
3. **Voz inglesa**: se reescribieron las líneas en inglés de `repertorio.ts` que sonaban a calco (`I am here`, `I am listening`, `Whenever you are ready`, `You are welcome`, `I will be here when you return`, `Here, glad to talk`). Las líneas en español no se tocaron.

Las 150 pruebas de v1 siguen verdes y no se alteró ninguna expectativa.

## Decisiones de diseño

### Forma de la API

Una sola función pura:

```ts
responderCordialidad(texto: string, ctx: ContextoCordial): string | null
```

`ContextoCordial` trae:

- `nombre`: cadena, vacía o nula. El módulo no busca el nombre en ningún almacén.
- `idioma`: `'es' | 'en'`, idioma de la sesión.
- `primerSaludo` y `primeraDespedida`: el módulo **nunca** decide si es la primera vez; recibe los flags ya resueltos.
- `indice`: entero de rotación. La caja (u otro llamador) lo avanza.
- `cierre`: booleano opcional. Omitido equivale a `false`.

### Normalización

Sobre el texto crudo, en este orden:

1. Unicode NFD y se quitan las marcas de acento (`adiós` → `adios`, `cómo` → `como`, `cuídate` → `cuidate`, `perdón` → `perdon`).
2. Minúsculas.
3. Se quitan apóstrofos (`I'm sorry` → `im sorry`, `you're welcome` → `youre welcome`, `don't mention it` → `dont mention it`).
4. Se sustituye por espacio la puntuación `¿?¡!.,;:…` y comillas.
5. Espacios simples y recorte.
6. Letras repetidas tres o más veces se exprimen a una (`holaaa` → `hola`, `sorryyy` → `sorry`). Los dobles se conservan para no romper `hello`.

Así entran las formas dictadas: sin `¿`/`¡`, sin mayúscula inicial, con puntuación de más o de menos, y sin tildes.

### Rechazo del turno mixto

Tras normalizar, el turno entero tiene que coincidir con **una** forma del censo cerrado. Se admite quitar solo muletillas de una lista cerrada (`pues`, `please`, `por favor`, y al inicio `bueno`/`well`/`so`) si lo que queda sigue siendo una forma pura.

Cualquier palabra de más — pregunta, orden, cifra, hecho, otra familia social — hace que el módulo devuelva `null`. Dos familias en el mismo turno («hola felicidades», «gracias de nada», «bye have a nice day») también devuelven `null`.

Nunca se traga una pregunta real.

### Las cuatro familias nuevas

Misma regla de pureza que v1: el turno entero tiene que ser la forma social. El nombre de la persona **no** se usa, igual que en agradecimiento y apertura.

| Familia | Formas de entrada (ejemplos) | Cómo se contesta |
|---|---|---|
| Buenos deseos | «que tengas un buen día», «pásala bien», «have a nice day», «have a good one», «enjoy your day» | Reciprocidad cálida: «Igualmente.», «You too.» |
| Respuesta al agradecimiento | «de nada», «no hay de qué», «a la orden», «you're welcome», «no problem», «anytime» | Gracia breve: «Qué amable.», «Glad to.» |
| Felicitación pura | «felicidades», «felicitaciones», «enhorabuena», «congrats», «congratulations» | Acuse cálido: «Qué alegría.», «That's so kind.» |
| Disculpa pura | «perdón», «disculpa», «perdón por eso», «sorry», «my bad», «sorry about that» | Gracia social: «No te preocupes.», «No worries at all.» Nunca datos del libro ni cifras. |

Cada familia e idioma tiene seis líneas distintas. La rotación sigue el índice.

### Dónde vive «take care», y el traslado de «cuídate» / «que te vaya bien»

- **`take care` sigue en `despedida`.** Ya vivía ahí en v1. No se duplica en buenos deseos. Un turno «take care» se sigue contestando con el repertorio de despedida, y en la primera despedida puede llevar el nombre.
- **`cuídate` y `que te vaya bien` pasan de `despedida` a `buenosDeseos`.** En v1 estaban en el censo de despedida, pero las 150 pruebas no fijaban esa familia para esas dos formas. El encargo de v2 las nombra como buenos deseos, así que el censo las mueve. Las respuestas de despedida en español **siguen** pudiendo decir «Cuídate» o «Que te vaya bien»: eso es la boca del módulo, no la forma de entrada.
- «adiós cuídate» sigue siendo `null`: dos formas, aunque ahora pertenezcan a familias distintas.

### Flag `cierre`

`detectarForma` no cambia: «buenas noches» sigue clasificada como saludo en el censo, para no mover las pruebas de v1.

`responderCordialidad` mira `ctx.cierre === true`:

- Si `cierre` es falso u omitido, el trato de v1 queda igual: «buenas noches» es saludo; «good night» es despedida.
- Si `cierre` es verdadero, «buenas noches», «muy buenas noches» y «good night», con sus variantes dictadas, se contestan como **despedida**.
- En ese caso aplica la regla de `primeraDespedida`: el nombre entra una sola vez en la primera despedida, y no entra después. `primerSaludo` no teje el nombre en un «buenas noches» de cierre.

El módulo no decide si la sesión está cerrando: el llamador pasa el flag.

### Resolución de idioma (regla exacta, cero fugas)

1. Se detecta la forma sobre el texto normalizado.
2. Si la forma es exclusiva de un idioma, **ese idioma manda**, aunque `ctx.idioma` diga otra cosa.
3. Si la forma es compartida — hoy solo `hey` y sus alargues —, se usa `ctx.idioma`.
4. La respuesta sale siempre del repertorio del idioma resuelto. No hay plantillas bilingües ni préstamos de la otra lengua.
5. Un turno que mezcla marcas de los dos idiomas no casa con el censo y devuelve `null`.

Las cuatro familias nuevas son exclusivas de idioma: «felicidades» responde en español aunque la sesión esté en inglés; «sorry» responde en inglés aunque la sesión esté en español.

### Rotación

Cada familia e idioma tiene una lista de al menos dos líneas distintas. El índice se reduce así:

```
i = ((trunc(indice) % n) + n) % n
```

Índices consecutivos `i` e `i + 1` producen líneas distintas. El mismo índice produce siempre la misma línea. No hay `Math.random()` ni estado interno. El primer saludo y la primera despedida con nombre usan una lista aparte, también rotatoria.

### Nombre

- Primer saludo (`primerSaludo === true`) y nombre usable: el nombre se teje **una vez**.
- Primera despedida (`primeraDespedida === true`) y nombre usable: el nombre se teje **una vez**. Con `cierre: true`, «buenas noches» y «good night» cuentan como despedida para esta regla.
- Saludos y despedidas posteriores: sin nombre.
- Agradecimiento, apertura social, buenos deseos, respuesta al agradecimiento, felicitación y disculpa: nunca llevan el nombre.
- Sin nombre, nombre vacío o nombre con dígitos: se responde sin nombre.

### Cercas de contenido

Ninguna línea del repertorio lleva dígitos ni afirma saldo, gasto, libro u otro dato del ledger. Las disculpas se contestan con gracia social, nunca con cifras ni con el libro.

### Voz inglesa

Se revisó cada línea en inglés. Los calcos se sustituyeron por inglés nativo, cálido y breve, con contracciones cuando suenan naturales (`I'm listening`, `You're welcome`, `I'll be here when you get back`). Las líneas en español de `repertorio.ts` quedaron idénticas a v1.

## Supuestos

- El llamador ya sabe si es el primer saludo o la primera despedida de la sesión y pasa los flags.
- El llamador avanza `indice` tras cada respuesta social, si quiere que el repertorio se turne.
- El llamador pasa `cierre: true` cuando la sesión está en cierre. Si omite el flag, «buenas noches» sigue siendo saludo y «good night» sigue siendo despedida.
- Un vocativo («hola Faro», «felicidades Oscar») no es forma pura: devuelve `null`. El nombre de la persona entra por el contexto, no por el texto.
- Dos familias sociales en el mismo turno no son una forma pura: `null`.
- El módulo no está cableado al motor de `src/lib/faro`. Esta entrega solo deja la carpeta `grok/cordialidad/`.
- `main` hoy guarda el compilado de la app; el código fuente vive en `source`. Los archivos nuevos no tocan ninguno de los dos.
- `take care of yourself` no entra al censo: se deja fuera para no rozar `take care`, que sigue en despedida.
- «excuse me» no entra en disculpa: suele pedir atención, no pedir perdón.

## Huecos

- El módulo no distingue un «buenas noches» de llegada de uno de salida si el llamador no pasa `cierre`.
- No hay repertorio nocturno propio («que descanses»): el cierre reutiliza las líneas de despedida.
- Formas regionales no censadas («que Dios te bendiga», «cheers» como despedida británica) siguen devolviendo `null`, salvo `cheers` que v1 ya trata como agradecimiento.
- El módulo no recuerda turnos anteriores: no sabe si un «de nada» responde a un «gracias» previo.

## Cómo correr las pruebas

Desde la raíz del repo. En este entorno `npx tsx` ya resuelve tsx (v4.23.16) sin tocar `package.json`:

```
npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

También corren con el despojo de tipos de Node 22:

```
node --experimental-strip-types --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

Node v22.24.0. Las 312 pruebas (150 de v1 + 162 de v2) pasaron. Ninguna expectativa de v1 cambió.

## Salida completa de las pruebas

Comando: `npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"`

```
▶ espécimen
  ✔ «Hi» recibe una respuesta cordial en inglés (1.222041ms)
  ✔ «Hi» dictado, sin mayúscula, también responde (0.283076ms)
✔ espécimen (2.242673ms)
▶ saludo · español
  ✔ reconoce «hola» (0.549822ms)
  ✔ reconoce «Hola» (0.213186ms)
  ✔ reconoce «¡Hola!» (0.090775ms)
  ✔ reconoce «HOLA» (0.09307ms)
  ✔ reconoce «  hola  » (0.140381ms)
  ✔ reconoce «hola.» (0.18446ms)
  ✔ reconoce «buenas» (0.2439ms)
  ✔ reconoce «Buenas» (0.184152ms)
  ✔ reconoce «buenos días» (0.125285ms)
  ✔ reconoce «buenos dias» (0.061739ms)
  ✔ reconoce «Buenos días» (0.065165ms)
  ✔ reconoce «buenas tardes» (0.043403ms)
  ✔ reconoce «buenas noches» (0.05279ms)
  ✔ reconoce «buen día» (0.062673ms)
  ✔ reconoce «saludos» (0.043294ms)
  ✔ reconoce «holaaa» (0.039564ms)
  ✔ reconoce «muy buenas» (0.035575ms)
  ✔ reconoce «hola hola» (2.47048ms)
✔ saludo · español (5.28247ms)
▶ saludo · inglés
  ✔ reconoce «hi» (0.289459ms)
  ✔ reconoce «Hi» (0.09994ms)
  ✔ reconoce «HI!» (0.052571ms)
  ✔ reconoce «hello» (0.042725ms)
  ✔ reconoce «Hello.» (0.03887ms)
  ✔ reconoce «hey» (0.03811ms)
  ✔ reconoce «Hey!» (0.039018ms)
  ✔ reconoce «good morning» (0.045905ms)
  ✔ reconoce «Good morning» (0.126876ms)
  ✔ reconoce «good afternoon» (0.078036ms)
  ✔ reconoce «good evening» (0.045976ms)
  ✔ reconoce «hi there» (0.053605ms)
  ✔ reconoce «hello there» (0.051915ms)
  ✔ reconoce «heyyy» (0.039903ms)
  ✔ reconoce «hiii» (0.037925ms)
  ✔ reconoce «greetings» (0.038694ms)
  ✔ reconoce «howdy» (0.057347ms)
✔ saludo · inglés (1.462659ms)
▶ despedida · español
  ✔ reconoce «adiós» (0.184477ms)
  ✔ reconoce «adios» (0.040403ms)
  ✔ reconoce «Adiós!» (0.050688ms)
  ✔ reconoce «nos vemos» (0.037744ms)
  ✔ reconoce «hasta luego» (0.034373ms)
  ✔ reconoce «Hasta luego.» (0.03524ms)
  ✔ reconoce «hasta pronto» (0.035973ms)
  ✔ reconoce «hasta mañana» (0.036053ms)
  ✔ reconoce «hasta manana» (0.082339ms)
  ✔ reconoce «chao» (0.039425ms)
  ✔ reconoce «chau» (0.034943ms)
  ✔ reconoce «me voy» (0.033134ms)
✔ despedida · español (0.815308ms)
▶ despedida · inglés
  ✔ reconoce «bye» (0.213985ms)
  ✔ reconoce «Bye!» (0.044476ms)
  ✔ reconoce «goodbye» (0.036918ms)
  ✔ reconoce «good bye» (0.062063ms)
  ✔ reconoce «see you» (0.073196ms)
  ✔ reconoce «See you.» (0.039005ms)
  ✔ reconoce «see you later» (0.034532ms)
  ✔ reconoce «see ya» (0.035319ms)
  ✔ reconoce «take care» (0.036035ms)
  ✔ reconoce «good night» (0.037637ms)
  ✔ reconoce «I'm off» (0.036999ms)
  ✔ reconoce «im off» (0.031957ms)
✔ despedida · inglés (0.851368ms)
▶ agradecimiento · español
  ✔ reconoce «gracias» (2.137721ms)
  ✔ reconoce «Gracias!» (0.104905ms)
  ✔ reconoce «muchas gracias» (0.046376ms)
  ✔ reconoce «Muchas gracias.» (0.0436ms)
  ✔ reconoce «mil gracias» (0.034482ms)
  ✔ reconoce «gracias por favor» (0.121177ms)
  ✔ reconoce «te lo agradezco» (0.039473ms)
  ✔ reconoce «muchísimas gracias» (0.118136ms)
✔ agradecimiento · español (2.79559ms)
▶ agradecimiento · inglés
  ✔ reconoce «thanks» (0.128022ms)
  ✔ reconoce «Thanks!» (0.035542ms)
  ✔ reconoce «thank you» (0.031056ms)
  ✔ reconoce «Thank you.» (0.030515ms)
  ✔ reconoce «thanks a lot» (0.030541ms)
  ✔ reconoce «thank you so much» (0.032225ms)
  ✔ reconoce «many thanks» (0.029856ms)
  ✔ reconoce «thank you very much» (0.039597ms)
  ✔ reconoce «cheers» (0.039692ms)
✔ agradecimiento · inglés (0.518868ms)
▶ apertura social · español
  ✔ reconoce «¿cómo estás?» (1.904158ms)
  ✔ reconoce «como estas» (0.093493ms)
  ✔ reconoce «Cómo estás» (0.052308ms)
  ✔ reconoce «¿qué tal?» (0.045645ms)
  ✔ reconoce «que tal» (0.041197ms)
  ✔ reconoce «qué tal» (0.037921ms)
  ✔ reconoce «como te va» (0.034851ms)
  ✔ reconoce «cómo te va» (0.048117ms)
  ✔ reconoce «como andas» (0.09223ms)
  ✔ reconoce «todo bien» (0.046917ms)
  ✔ reconoce «¿cómo estamos?» (0.045597ms)
  ✔ reconoce «quiubo» (0.036188ms)
✔ apertura social · español (2.689765ms)
▶ apertura social · inglés
  ✔ reconoce «how are you» (0.157254ms)
  ✔ reconoce «How are you?» (0.040555ms)
  ✔ reconoce «how are you doing» (0.038259ms)
  ✔ reconoce «how's it going» (0.039617ms)
  ✔ reconoce «hows it going» (0.036637ms)
  ✔ reconoce «what's up» (0.035137ms)
  ✔ reconoce «whats up» (0.033363ms)
  ✔ reconoce «how is everything» (0.038561ms)
  ✔ reconoce «how have you been» (0.038876ms)
  ✔ reconoce «how are things» (0.041103ms)
✔ apertura social · inglés (0.670553ms)
▶ turnos mixtos → null
  ✔ null para «Hola, ¿cuánto gasté ayer?» (1.062323ms)
  ✔ null para «hola cuanto gaste ayer» (0.105302ms)
  ✔ null para «Hi, what's my balance?» (0.135261ms)
  ✔ null para «hi whats my balance» (0.052863ms)
  ✔ null para «Gracias, borra ese gasto» (0.0594ms)
  ✔ null para «gracias borra ese gasto» (0.041921ms)
  ✔ null para «Thanks, delete that expense» (0.097573ms)
  ✔ null para «thanks delete that expense» (0.041452ms)
  ✔ null para «Buenos días, ¿cuánto debo?» (0.049175ms)
  ✔ null para «Good morning, how much did I spend?» (0.044302ms)
  ✔ null para «Adiós, guarda 50» (0.040481ms)
  ✔ null para «Bye, save 50» (0.036473ms)
  ✔ null para «¿Cómo estás? ¿Cuál es mi saldo?» (0.054846ms)
  ✔ null para «How are you? What is my balance?» (0.043702ms)
  ✔ null para «Hola 123» (0.032954ms)
  ✔ null para «hello 20» (0.034187ms)
  ✔ null para «gracias, anota el café» (0.044318ms)
  ✔ null para «hello, how are you» (0.037782ms)
  ✔ null para «hola, ¿cómo estás?» (0.099862ms)
  ✔ null para «¿Cuánto gasté ayer?» (0.053205ms)
  ✔ null para «what is my balance» (0.041205ms)
  ✔ null para «» (0.031988ms)
  ✔ null para «   » (0.030416ms)
  ✔ null para «asdf qwer» (0.036265ms)
✔ turnos mixtos → null (2.695412ms)
▶ regla del nombre
  ✔ primer saludo con nombre: el nombre aparece una sola vez (0.240364ms)
  ✔ saludos siguientes: el nombre no aparece (0.103691ms)
  ✔ primera despedida con nombre: el nombre aparece una sola vez (0.150494ms)
  ✔ despedidas siguientes: el nombre no aparece (0.067612ms)
  ✔ sin nombre: no se inventa ninguno (0.147342ms)
  ✔ el nombre no se usa como muleta en gracias ni en apertura (0.087878ms)
✔ regla del nombre (0.923081ms)
▶ repertorio determinista y variado
  ✔ «hola» (saludo) varía y es determinista (0.294467ms)
  ✔ «hola» (saludo, primer saludo) varía y es determinista (0.235505ms)
  ✔ «Hi» (saludo) varía y es determinista (0.10517ms)
  ✔ «Hi» (saludo, primer saludo) varía y es determinista (0.111594ms)
  ✔ «adiós» (despedida) varía y es determinista (0.103199ms)
  ✔ «adiós» (despedida, primera despedida) varía y es determinista (0.117706ms)
  ✔ «bye» (despedida) varía y es determinista (0.127693ms)
  ✔ «gracias» (agradecimiento) varía y es determinista (0.09259ms)
  ✔ «thanks» (agradecimiento) varía y es determinista (0.097183ms)
  ✔ «qué tal» (apertura) varía y es determinista (0.106849ms)
  ✔ «how are you» (apertura) varía y es determinista (0.179659ms)
  ✔ índices negativos también rotan sin azar (0.113609ms)
✔ repertorio determinista y variado (3.691593ms)
▶ idioma: el turno manda, cero fugas
  ✔ «Hi» con sesión en español responde en inglés (0.077295ms)
  ✔ «hola» con sesión en inglés responde en español (0.04221ms)
  ✔ «hey» compartido sigue el idioma de la sesión (0.046149ms)
  ✔ gracias / thanks no cruzan de lengua (0.045813ms)
✔ idioma: el turno manda, cero fugas (0.283761ms)
▶ cerca: sin dígitos ni datos del libro
  ✔ ninguna plantilla del repertorio lleva dígitos ni afirma el libro (0.453628ms)
  ✔ ninguna respuesta viva lleva dígitos ni afirma el libro (6.021332ms)
✔ cerca: sin dígitos ni datos del libro (6.599012ms)
▶ pureza
  ✔ el módulo no usa Math.random ni escribe estado (0.542513ms)
  ✔ la misma entrada congelada no se muta y siempre da lo mismo (0.130623ms)
✔ pureza (0.783692ms)
▶ v2 · buenos deseos · español
  ✔ reconoce «que tengas un buen día» (1.77061ms)
  ✔ reconoce «Que tengas un buen dia» (0.301633ms)
  ✔ reconoce «¡Que tengas un buen día!» (0.178546ms)
  ✔ reconoce «que te vaya bien» (0.101123ms)
  ✔ reconoce «Que te vaya bien.» (0.172656ms)
  ✔ reconoce «que te vaya bieeen» (0.08755ms)
  ✔ reconoce «pásala bien» (0.144045ms)
  ✔ reconoce «pasala bien» (0.143781ms)
  ✔ reconoce «Pásala bien!» (0.261701ms)
  ✔ reconoce «cuídate» (0.326663ms)
  ✔ reconoce «cuidate» (0.102003ms)
  ✔ reconoce «Cuídate.» (0.059842ms)
  ✔ reconoce «cuidateee» (0.043353ms)
  ✔ reconoce «pásalo bien» (1.46011ms)
  ✔ reconoce «que estés bien» (0.13789ms)
  ✔ reconoce «que tengas un lindo día» (0.085042ms)
  ✔ reconoce «disfruta tu día» (0.061174ms)
  ✔ reconoce «que te vaya muy bien» (0.060254ms)
✔ v2 · buenos deseos · español (7.006072ms)
▶ v2 · buenos deseos · inglés
  ✔ reconoce «have a nice day» (0.482802ms)
  ✔ reconoce «Have a nice day!» (0.201204ms)
  ✔ reconoce «have a nice day.» (0.065562ms)
  ✔ reconoce «have a good one» (0.062666ms)
  ✔ reconoce «Have a good one.» (0.05846ms)
  ✔ reconoce «have a good oneee» (0.05845ms)
  ✔ reconoce «enjoy your day» (0.085364ms)
  ✔ reconoce «Enjoy your day!» (0.063639ms)
  ✔ reconoce «enjoy your day» (0.061851ms)
  ✔ reconoce «have a good day» (0.064547ms)
  ✔ reconoce «have a great day» (0.060409ms)
  ✔ reconoce «have a lovely day» (0.05467ms)
  ✔ reconoce «enjoy the rest of your day» (0.084419ms)
  ✔ reconoce «all the best» (0.05589ms)
  ✔ «take care» sigue en despedida (0.132741ms)
✔ v2 · buenos deseos · inglés (1.927039ms)
▶ v2 · respuesta al agradecimiento · español
  ✔ reconoce «de nada» (0.253942ms)
  ✔ reconoce «De nada!» (0.144922ms)
  ✔ reconoce «DE NADA» (0.065825ms)
  ✔ reconoce «de nadaaa» (0.055321ms)
  ✔ reconoce «no hay de qué» (0.067356ms)
  ✔ reconoce «no hay de que» (0.055007ms)
  ✔ reconoce «No hay de qué.» (0.064265ms)
  ✔ reconoce «a la orden» (0.0572ms)
  ✔ reconoce «A la orden!» (0.056291ms)
  ✔ reconoce «a la orden.» (0.060001ms)
  ✔ reconoce «no hay problema» (0.058361ms)
  ✔ reconoce «no es nada» (0.052559ms)
  ✔ reconoce «con gusto» (0.052477ms)
✔ v2 · respuesta al agradecimiento · español (1.319643ms)
▶ v2 · respuesta al agradecimiento · inglés
  ✔ reconoce «you're welcome» (0.272852ms)
  ✔ reconoce «youre welcome» (0.057895ms)
  ✔ reconoce «You're welcome!» (0.060082ms)
  ✔ reconoce «you are welcome» (0.055078ms)
  ✔ reconoce «no problem» (0.05401ms)
  ✔ reconoce «No problem.» (0.052897ms)
  ✔ reconoce «no problemmm» (0.052944ms)
  ✔ reconoce «anytime» (0.052457ms)
  ✔ reconoce «Anytime!» (0.055373ms)
  ✔ reconoce «anytime.» (0.057767ms)
  ✔ reconoce «don't mention it» (0.060026ms)
  ✔ reconoce «dont mention it» (0.053211ms)
  ✔ reconoce «no worries» (0.051508ms)
  ✔ reconoce «my pleasure» (0.051805ms)
✔ v2 · respuesta al agradecimiento · inglés (1.260414ms)
▶ v2 · felicitación · español
  ✔ reconoce «felicidades» (0.21655ms)
  ✔ reconoce «Felicidades!» (0.083546ms)
  ✔ reconoce «FELICIDADES» (0.056434ms)
  ✔ reconoce «felicidadeees» (0.082999ms)
  ✔ reconoce «felicitaciones» (0.0572ms)
  ✔ reconoce «Felicitaciones.» (0.058249ms)
  ✔ reconoce «enhorabuena» (0.053806ms)
  ✔ reconoce «¡Enhorabuena!» (0.054479ms)
  ✔ reconoce «muchas felicidades» (0.055311ms)
  ✔ reconoce «te felicito» (0.066121ms)
  ✔ reconoce «en hora buena» (0.065271ms)
✔ v2 · felicitación · español (1.145982ms)
▶ v2 · felicitación · inglés
  ✔ reconoce «congrats» (0.229921ms)
  ✔ reconoce «Congrats!» (0.065263ms)
  ✔ reconoce «CONGRATS» (0.061348ms)
  ✔ reconoce «congratsss» (0.061995ms)
  ✔ reconoce «congratulations» (0.06361ms)
  ✔ reconoce «Congratulations.» (0.063583ms)
  ✔ reconoce «congrats to you» (0.063437ms)
  ✔ reconoce «congratulations to you» (0.062746ms)
  ✔ reconoce «many congratulations» (0.116655ms)
✔ v2 · felicitación · inglés (1.015207ms)
▶ v2 · disculpa · español
  ✔ reconoce «perdón» (0.540963ms)
  ✔ reconoce «perdon» (0.198818ms)
  ✔ reconoce «Perdón!» (0.068709ms)
  ✔ reconoce «PERDON» (0.057252ms)
  ✔ reconoce «perdonnn» (0.065407ms)
  ✔ reconoce «disculpa» (0.072002ms)
  ✔ reconoce «Disculpa.» (0.061081ms)
  ✔ reconoce «perdón por eso» (0.064917ms)
  ✔ reconoce «perdon por eso» (0.065079ms)
  ✔ reconoce «discúlpame» (0.069249ms)
  ✔ reconoce «perdóname» (0.059134ms)
  ✔ reconoce «lo siento» (0.129476ms)
  ✔ reconoce «mil disculpas» (0.055068ms)
✔ v2 · disculpa · español (1.82287ms)
▶ v2 · disculpa · inglés
  ✔ reconoce «sorry» (0.239837ms)
  ✔ reconoce «Sorry!» (0.055121ms)
  ✔ reconoce «SORRY» (0.050812ms)
  ✔ reconoce «sorryyy» (0.123267ms)
  ✔ reconoce «my bad» (0.054195ms)
  ✔ reconoce «My bad.» (0.063104ms)
  ✔ reconoce «sorry about that» (0.055824ms)
  ✔ reconoce «Sorry about that!» (0.056734ms)
  ✔ reconoce «I'm sorry» (0.136639ms)
  ✔ reconoce «im sorry» (0.072036ms)
  ✔ reconoce «i am sorry» (0.058449ms)
  ✔ reconoce «so sorry» (0.056399ms)
  ✔ reconoce «apologies» (0.052852ms)
✔ v2 · disculpa · inglés (1.365138ms)
▶ v2 · turnos mixtos de las familias nuevas → null
  ✔ null para «que tengas un buen día y dime el saldo» (0.333866ms)
  ✔ null para «have a nice day, what is my balance» (0.073498ms)
  ✔ null para «de nada, borra ese gasto» (0.150263ms)
  ✔ null para «you're welcome, delete that expense» (0.077661ms)
  ✔ null para «felicidades, ¿cuánto gasté?» (0.064316ms)
  ✔ null para «congrats, how much did I spend?» (0.044322ms)
  ✔ null para «perdón, anota el café» (0.047791ms)
  ✔ null para «sorry, save 50» (0.039637ms)
  ✔ null para «cuídate 123» (0.040915ms)
  ✔ null para «have a nice day 20» (0.037268ms)
  ✔ null para «felicidades Oscar» (0.044252ms)
  ✔ null para «sorry Faro» (0.039616ms)
✔ v2 · turnos mixtos de las familias nuevas → null (2.902112ms)
▶ v2 · dos familias en un turno → null
  ✔ null para «hola felicidades» (0.234885ms)
  ✔ null para «gracias de nada» (0.055541ms)
  ✔ null para «thanks anytime» (0.041603ms)
  ✔ null para «adiós cuídate» (0.043796ms)
  ✔ null para «bye have a nice day» (0.043186ms)
  ✔ null para «perdón gracias» (0.038887ms)
  ✔ null para «sorry thanks» (0.036482ms)
  ✔ null para «felicidades y gracias» (0.036454ms)
  ✔ null para «congrats and thanks» (0.038087ms)
  ✔ null para «have a nice day, take care» (0.041596ms)
  ✔ null para «que te vaya bien, hasta luego» (0.041466ms)
  ✔ null para «hello sorry» (0.03555ms)
  ✔ null para «how are you congrats» (0.037718ms)
  ✔ null para «de nada, hasta luego» (0.03735ms)
✔ v2 · dos familias en un turno → null (1.824306ms)
▶ v2 · el nombre no entra en las cuatro familias nuevas
  ✔ «que tengas un buen día» no usa el nombre aunque primerSaludo y primeraDespedida (0.211801ms)
  ✔ «have a nice day» no usa el nombre aunque primerSaludo y primeraDespedida (0.169953ms)
  ✔ «de nada» no usa el nombre aunque primerSaludo y primeraDespedida (0.063867ms)
  ✔ «you're welcome» no usa el nombre aunque primerSaludo y primeraDespedida (0.048604ms)
  ✔ «felicidades» no usa el nombre aunque primerSaludo y primeraDespedida (0.044782ms)
  ✔ «congrats» no usa el nombre aunque primerSaludo y primeraDespedida (0.042042ms)
  ✔ «perdón» no usa el nombre aunque primerSaludo y primeraDespedida (0.045578ms)
  ✔ «sorry» no usa el nombre aunque primerSaludo y primeraDespedida (0.041485ms)
✔ v2 · el nombre no entra en las cuatro familias nuevas (0.79723ms)
▶ v2 · rotación determinista de las familias nuevas
  ✔ «que tengas un buen día» (buenosDeseos) varía y es determinista (1.571654ms)
  ✔ «have a nice day» (buenosDeseos) varía y es determinista (0.143054ms)
  ✔ «de nada» (respuestaGracias) varía y es determinista (0.111297ms)
  ✔ «you're welcome» (respuestaGracias) varía y es determinista (0.090514ms)
  ✔ «felicidades» (felicitacion) varía y es determinista (0.076867ms)
  ✔ «congrats» (felicitacion) varía y es determinista (0.074739ms)
  ✔ «perdón» (disculpa) varía y es determinista (0.079897ms)
  ✔ «sorry» (disculpa) varía y es determinista (0.072637ms)
✔ v2 · rotación determinista de las familias nuevas (2.34078ms)
▶ v2 · cierre de sesión
  ✔ sin cierre, «buenas noches» sigue siendo saludo (0.1487ms)
  ✔ sin cierre, «good night» sigue siendo despedida (0.066554ms)
  ✔ con cierre, «buenas noches» se contesta como despedida (0.068174ms)
  ✔ con cierre, «good night» se contesta como despedida (0.052683ms)
  ✔ con cierre, las variantes dictadas de noche también cierran (0.12075ms)
  ✔ con cierre y primeraDespedida, el nombre entra una sola vez (0.209834ms)
  ✔ con cierre y despedida posterior, el nombre no aparece (0.061339ms)
  ✔ con cierre, primerSaludo no teje el nombre en «buenas noches» (0.043403ms)
  ✔ cierre no mueve otras formas de noche ajenas al encargo ni el resto del censo (0.062004ms)
✔ v2 · cierre de sesión (0.965259ms)
▶ v2 · cerca: dígitos, libro y voz inglesa
  ✔ ninguna plantilla lleva dígitos ni afirma el libro (0.246261ms)
  ✔ ninguna plantilla inglesa suena a calco ni lleva dígitos (0.290973ms)
  ✔ ninguna respuesta viva de las formas nuevas lleva dígitos ni afirma el libro (1.025221ms)
  ✔ con cierre, las respuestas de noche tampoco llevan dígitos ni libro (0.147361ms)
✔ v2 · cerca: dígitos, libro y voz inglesa (1.796885ms)
▶ v2 · idioma de las familias nuevas
  ✔ el turno exclusivo manda aunque la sesión hable otra lengua (0.090256ms)
✔ v2 · idioma de las familias nuevas (0.129054ms)
ℹ tests 312
ℹ suites 30
ℹ pass 312
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 282.284849
```
