# Cordialidad del Asesor · grok/cordialidad

Módulo autocontenido, puro y sin estado que reconoce un turno de trato social y, si el turno es una forma social pura, devuelve una respuesta cálida y breve. Si el turno trae cualquier otra cosa, devuelve `null` para que el resto del sistema lo atienda. No está conectado al Asesor: esta tajada no toca `src/` ni ningún archivo existente.

## Qué se construyó

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada: `Idioma`, `Familia`, `ContextoCordial`, `FormaDetectada`. |
| `normalizar.ts` | Normalización para dictado: minúsculas, sin acentos, sin `¿¡` ni puntuación, letras alargadas exprimidas. Nombre usable e índice entero. |
| `formas.ts` | Censo cerrado de formas puras en español e inglés, detección y regla de idioma. |
| `repertorio.ts` | Listas de respuestas por familia e idioma, con y sin nombre. Rotación por índice. |
| `cordialidad.ts` | Boca del módulo: `responderCordialidad(texto, contexto)`. |
| `index.ts` | Reexporta la API pública. |
| `cordialidad.test.ts` | 150 pruebas con `node:test` y `node:assert/strict`. |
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
});
// string cordial, o null si el turno no es trato puro
```

El espécimen del defecto es `"Hi"`: hoy el Asesor responde «Eso todavía no lo sé responder». Este módulo, ante ese turno, devuelve un saludo en inglés.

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

### Normalización

Sobre el texto crudo, en este orden:

1. Unicode NFD y se quitan las marcas de acento (`adiós` → `adios`, `cómo` → `como`).
2. Minúsculas.
3. Se quitan apóstrofos (`I'm off` → `im off`, `how's` → `hows`, `what's` → `whats`).
4. Se sustituye por espacio la puntuación `¿?¡!.,;:…` y comillas.
5. Espacios simples y recorte.
6. Letras repetidas tres o más veces se exprimen a una (`holaaa` → `hola`, `heyyy` → `hey`, `hiii` → `hi`). Los dobles se conservan para no romper `hello`.

Así entran las formas dictadas: sin `¿`/`¡`, sin mayúscula inicial, con puntuación de más o de menos, y sin tildes.

### Rechazo del turno mixto

Tras normalizar, el turno entero tiene que coincidir con **una** forma del censo cerrado. Se admite quitar solo muletillas de una lista cerrada (`pues`, `please`, `por favor`, y al inicio `bueno`/`well`/`so`) si lo que queda sigue siendo una forma pura.

Cualquier palabra de más — pregunta, orden, cifra, hecho, otra familia social — hace que el módulo devuelva `null`. Ejemplos que salen `null`:

- «Hola, ¿cuánto gasté ayer?»
- «Hi, what's my balance?»
- «Gracias, borra ese gasto»
- «hello, how are you» (dos familias en el mismo turno)

Nunca se traga una pregunta real.

### Resolución de idioma (regla exacta, cero fugas)

1. Se detecta la forma sobre el texto normalizado.
2. Si la forma es exclusiva de un idioma (`hola`, `gracias`, `adiós`, `hi`, `thanks`, `bye`, `how are you`…), **ese idioma manda**, aunque `ctx.idioma` diga otra cosa. «Hi» con sesión en español se responde en inglés. «hola» con sesión en inglés se responde en español.
3. Si la forma es compartida — hoy solo `hey` y sus alargues (`heyyy`) —, se usa `ctx.idioma`.
4. La respuesta sale siempre del repertorio del idioma resuelto. No hay plantillas bilingües ni préstamos de la otra lengua.
5. Un turno que mezcla marcas de los dos idiomas no casa con el censo y devuelve `null`.

### Rotación

Cada familia e idioma tiene una lista de al menos dos líneas distintas. El índice se reduce así:

```
i = ((trunc(indice) % n) + n) % n
```

Índices consecutivos `i` e `i + 1` producen líneas distintas. El mismo índice produce siempre la misma línea. No hay `Math.random()` ni estado interno. El primer saludo y la primera despedida con nombre usan una lista aparte, también rotatoria, para que el nombre no rompa la variedad.

### Nombre

- Primer saludo (`primerSaludo === true`) y nombre usable: el nombre se teje **una vez**.
- Primera despedida (`primeraDespedida === true`) y nombre usable: el nombre se teje **una vez**.
- Saludos y despedidas posteriores: sin nombre.
- Agradecimiento y apertura social: nunca llevan el nombre.
- Sin nombre, nombre vacío o nombre con dígitos: se responde sin nombre. Un nombre con dígitos se omite para no meter cifras en la respuesta.

### Cercas de contenido

Ninguna línea del repertorio lleva dígitos ni afirma saldo, gasto, libro u otro dato del ledger. Las aperturas se contestan como trato: «Bien, gracias. ¿Y tú?», «Doing well, thank you. And you?».

## Supuestos

- El llamador ya sabe si es el primer saludo o la primera despedida de la sesión y pasa los flags.
- El llamador avanza `indice` tras cada respuesta social, si quiere que el repertorio se turne.
- `buenas noches` se trata como saludo (igual que el saludo de apertura del Asesor). `good night` se trata como despedida.
- Un vocativo («hola Faro», «buenos días Oscar») no es forma pura: devuelve `null`. El nombre de la persona entra por el contexto, no por el texto.
- Dos familias sociales en el mismo turno («hola, ¿cómo estás?») no son una forma pura: `null`.
- El módulo no está cableado al motor de `src/lib/faro`. Esta entrega solo deja la carpeta `grok/cordialidad/`.
- `main` hoy guarda el compilado de la app; el código fuente vive en `source`. Los archivos nuevos no tocan ninguno de los dos.

## Cómo correr las pruebas

Desde la raíz del repo. En este entorno `npx tsx` ya resuelve tsx (v4.23.16) sin tocar `package.json`:

```
npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

También corren con el despojo de tipos de Node 22:

```
node --experimental-strip-types --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

Node v22.24.0. Las 150 pruebas pasaron.

## Salida completa de las pruebas

Comando: `npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"`

```
▶ espécimen
  ✔ «Hi» recibe una respuesta cordial en inglés (1.182361ms)
  ✔ «Hi» dictado, sin mayúscula, también responde (0.273516ms)
✔ espécimen (2.117431ms)
▶ saludo · español
  ✔ reconoce «hola» (0.459408ms)
  ✔ reconoce «Hola» (0.179313ms)
  ✔ reconoce «¡Hola!» (0.08796ms)
  ✔ reconoce «HOLA» (0.08497ms)
  ✔ reconoce «  hola  » (0.136418ms)
  ✔ reconoce «hola.» (0.191853ms)
  ✔ reconoce «buenas» (0.233ms)
  ✔ reconoce «Buenas» (0.184816ms)
  ✔ reconoce «buenos días» (0.100058ms)
  ✔ reconoce «buenos dias» (0.050965ms)
  ✔ reconoce «Buenos días» (0.041945ms)
  ✔ reconoce «buenas tardes» (0.040393ms)
  ✔ reconoce «buenas noches» (0.035632ms)
  ✔ reconoce «buen día» (0.036244ms)
  ✔ reconoce «saludos» (0.033404ms)
  ✔ reconoce «holaaa» (0.034371ms)
  ✔ reconoce «muy buenas» (0.035417ms)
  ✔ reconoce «hola hola» (0.033556ms)
✔ saludo · español (2.504596ms)
▶ saludo · inglés
  ✔ reconoce «hi» (1.195379ms)
  ✔ reconoce «Hi» (0.116179ms)
  ✔ reconoce «HI!» (0.045207ms)
  ✔ reconoce «hello» (0.038443ms)
  ✔ reconoce «Hello.» (0.037486ms)
  ✔ reconoce «hey» (0.036744ms)
  ✔ reconoce «Hey!» (0.037505ms)
  ✔ reconoce «good morning» (0.036543ms)
  ✔ reconoce «Good morning» (0.096222ms)
  ✔ reconoce «good afternoon» (0.067417ms)
  ✔ reconoce «good evening» (0.041639ms)
  ✔ reconoce «hi there» (0.035004ms)
  ✔ reconoce «hello there» (0.034302ms)
  ✔ reconoce «heyyy» (0.035801ms)
  ✔ reconoce «hiii» (0.036676ms)
  ✔ reconoce «greetings» (0.03671ms)
  ✔ reconoce «howdy» (0.03404ms)
✔ saludo · inglés (2.207084ms)
▶ despedida · español
  ✔ reconoce «adiós» (0.160283ms)
  ✔ reconoce «adios» (0.035393ms)
  ✔ reconoce «Adiós!» (0.034232ms)
  ✔ reconoce «nos vemos» (0.03334ms)
  ✔ reconoce «hasta luego» (0.034575ms)
  ✔ reconoce «Hasta luego.» (0.035245ms)
  ✔ reconoce «hasta pronto» (0.034562ms)
  ✔ reconoce «hasta mañana» (0.033524ms)
  ✔ reconoce «hasta manana» (0.076765ms)
  ✔ reconoce «chao» (0.039184ms)
  ✔ reconoce «chau» (0.035411ms)
  ✔ reconoce «me voy» (0.032509ms)
✔ despedida · español (0.734753ms)
▶ despedida · inglés
  ✔ reconoce «bye» (0.134107ms)
  ✔ reconoce «Bye!» (0.033705ms)
  ✔ reconoce «goodbye» (0.03307ms)
  ✔ reconoce «good bye» (0.032422ms)
  ✔ reconoce «see you» (0.032146ms)
  ✔ reconoce «See you.» (0.047038ms)
  ✔ reconoce «see you later» (0.033487ms)
  ✔ reconoce «see ya» (0.032387ms)
  ✔ reconoce «take care» (0.035566ms)
  ✔ reconoce «good night» (0.035826ms)
  ✔ reconoce «I'm off» (0.033839ms)
  ✔ reconoce «im off» (0.033368ms)
✔ despedida · inglés (0.663437ms)
▶ agradecimiento · español
  ✔ reconoce «gracias» (0.13951ms)
  ✔ reconoce «Gracias!» (0.038026ms)
  ✔ reconoce «muchas gracias» (0.03723ms)
  ✔ reconoce «Muchas gracias.» (0.042863ms)
  ✔ reconoce «mil gracias» (0.03398ms)
  ✔ reconoce «gracias por favor» (0.143897ms)
  ✔ reconoce «te lo agradezco» (0.039028ms)
  ✔ reconoce «muchísimas gracias» (0.116902ms)
✔ agradecimiento · español (0.707276ms)
▶ agradecimiento · inglés
  ✔ reconoce «thanks» (0.134642ms)
  ✔ reconoce «Thanks!» (0.036669ms)
  ✔ reconoce «thank you» (0.034009ms)
  ✔ reconoce «Thank you.» (0.034006ms)
  ✔ reconoce «thanks a lot» (0.033658ms)
  ✔ reconoce «thank you so much» (0.034368ms)
  ✔ reconoce «many thanks» (0.033412ms)
  ✔ reconoce «thank you very much» (0.033918ms)
  ✔ reconoce «cheers» (0.03698ms)
✔ agradecimiento · inglés (0.530688ms)
▶ apertura social · español
  ✔ reconoce «¿cómo estás?» (0.179263ms)
  ✔ reconoce «como estas» (0.046218ms)
  ✔ reconoce «Cómo estás» (0.045489ms)
  ✔ reconoce «¿qué tal?» (0.042351ms)
  ✔ reconoce «que tal» (0.041084ms)
  ✔ reconoce «qué tal» (0.041007ms)
  ✔ reconoce «como te va» (0.042937ms)
  ✔ reconoce «cómo te va» (0.0487ms)
  ✔ reconoce «como andas» (0.09244ms)
  ✔ reconoce «todo bien» (0.077164ms)
  ✔ reconoce «¿cómo estamos?» (0.049233ms)
  ✔ reconoce «quiubo» (0.037692ms)
✔ apertura social · español (0.92774ms)
▶ apertura social · inglés
  ✔ reconoce «how are you» (0.140395ms)
  ✔ reconoce «How are you?» (0.041532ms)
  ✔ reconoce «how are you doing» (0.038547ms)
  ✔ reconoce «how's it going» (0.040186ms)
  ✔ reconoce «hows it going» (0.037639ms)
  ✔ reconoce «what's up» (0.039537ms)
  ✔ reconoce «whats up» (0.037175ms)
  ✔ reconoce «how is everything» (0.036793ms)
  ✔ reconoce «how have you been» (0.037744ms)
  ✔ reconoce «how are things» (0.041148ms)
✔ apertura social · inglés (0.675617ms)
▶ turnos mixtos → null
  ✔ null para «Hola, ¿cuánto gasté ayer?» (0.283153ms)
  ✔ null para «hola cuanto gaste ayer» (0.094845ms)
  ✔ null para «Hi, what's my balance?» (0.104002ms)
  ✔ null para «hi whats my balance» (0.045702ms)
  ✔ null para «Gracias, borra ese gasto» (0.045705ms)
  ✔ null para «gracias borra ese gasto» (0.04619ms)
  ✔ null para «Thanks, delete that expense» (0.120306ms)
  ✔ null para «thanks delete that expense» (0.041189ms)
  ✔ null para «Buenos días, ¿cuánto debo?» (0.048036ms)
  ✔ null para «Good morning, how much did I spend?» (0.049803ms)
  ✔ null para «Adiós, guarda 50» (0.041328ms)
  ✔ null para «Bye, save 50» (0.034562ms)
  ✔ null para «¿Cómo estás? ¿Cuál es mi saldo?» (0.079424ms)
  ✔ null para «How are you? What is my balance?» (0.048314ms)
  ✔ null para «Hola 123» (0.037892ms)
  ✔ null para «hello 20» (0.032547ms)
  ✔ null para «gracias, anota el café» (0.04702ms)
  ✔ null para «hello, how are you» (0.042464ms)
  ✔ null para «hola, ¿cómo estás?» (0.044182ms)
  ✔ null para «¿Cuánto gasté ayer?» (0.041148ms)
  ✔ null para «what is my balance» (0.037607ms)
  ✔ null para «» (0.03377ms)
  ✔ null para «   » (0.035352ms)
  ✔ null para «asdf qwer» (0.039161ms)
✔ turnos mixtos → null (1.841667ms)
▶ regla del nombre
  ✔ primer saludo con nombre: el nombre aparece una sola vez (0.255993ms)
  ✔ saludos siguientes: el nombre no aparece (0.117201ms)
  ✔ primera despedida con nombre: el nombre aparece una sola vez (0.132496ms)
  ✔ despedidas siguientes: el nombre no aparece (0.064759ms)
  ✔ sin nombre: no se inventa ninguno (0.136739ms)
  ✔ el nombre no se usa como muleta en gracias ni en apertura (0.085867ms)
✔ regla del nombre (0.924412ms)
▶ repertorio determinista y variado
  ✔ «hola» (saludo) varía y es determinista (0.338552ms)
  ✔ «hola» (saludo, primer saludo) varía y es determinista (0.195366ms)
  ✔ «Hi» (saludo) varía y es determinista (0.103833ms)
  ✔ «Hi» (saludo, primer saludo) varía y es determinista (0.107019ms)
  ✔ «adiós» (despedida) varía y es determinista (0.10118ms)
  ✔ «adiós» (despedida, primera despedida) varía y es determinista (0.11257ms)
  ✔ «bye» (despedida) varía y es determinista (0.088736ms)
  ✔ «gracias» (agradecimiento) varía y es determinista (0.089154ms)
  ✔ «thanks» (agradecimiento) varía y es determinista (0.09081ms)
  ✔ «qué tal» (apertura) varía y es determinista (0.101393ms)
  ✔ «how are you» (apertura) varía y es determinista (1.492655ms)
  ✔ índices negativos también rotan sin azar (0.114074ms)
✔ repertorio determinista y variado (3.133674ms)
▶ idioma: el turno manda, cero fugas
  ✔ «Hi» con sesión en español responde en inglés (0.162044ms)
  ✔ «hola» con sesión en inglés responde en español (0.041296ms)
  ✔ «hey» compartido sigue el idioma de la sesión (0.042705ms)
  ✔ gracias / thanks no cruzan de lengua (0.040335ms)
✔ idioma: el turno manda, cero fugas (0.354434ms)
▶ cerca: sin dígitos ni datos del libro
  ✔ ninguna plantilla del repertorio lleva dígitos ni afirma el libro (0.418952ms)
  ✔ ninguna respuesta viva lleva dígitos ni afirma el libro (2.362406ms)
✔ cerca: sin dígitos ni datos del libro (2.845096ms)
▶ pureza
  ✔ el módulo no usa Math.random ni escribe estado (0.443063ms)
  ✔ la misma entrada congelada no se muta y siempre da lo mismo (0.105811ms)
✔ pureza (0.615769ms)
ℹ tests 150
ℹ suites 15
ℹ pass 150
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 177.703235
```
