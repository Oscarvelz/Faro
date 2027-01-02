# Cordialidad del Asesor · grok/cordialidad

Módulo autocontenido, puro y sin estado que reconoce un turno de trato social y, si el turno es una forma social pura, devuelve una respuesta cálida y breve. Si el turno trae cualquier otra cosa, devuelve `null` para que el resto del sistema lo atienda. No está conectado al Asesor: esta tajada no toca `src/` ni ningún archivo existente.

Esta es la **tercera tajada y el cierre de la familia**. Parte de `grok/cordialidad-v2` (primera y segunda tajadas, sin fusionar) y vive en `grok/cordialidad-v3`.

## Qué se construyó

| Archivo | Qué hace |
|---|---|
| `tipos.ts` | Tipos de entrada: `Idioma`, `Familia` (ahora diez), `ContextoCordial` (incluye `cierre?`), `FormaDetectada`. |
| `normalizar.ts` | Normalización para dictado: minúsculas, sin acentos, sin `¿¡` ni puntuación, letras alargadas exprimidas. Nombre usable e índice entero. |
| `formas.ts` | Censo cerrado de formas puras en español e inglés, detección, regla de idioma y familia efectiva cuando `cierre` es verdadero. |
| `repertorio.ts` | Listas de respuestas por familia e idioma, con y sin nombre. Rotación por índice. Voz inglesa revisada. |
| `cordialidad.ts` | Boca del módulo: `responderCordialidad(texto, contexto)`. |
| `index.ts` | Reexporta la API pública. |
| `cordialidad.test.ts` | 150 pruebas de v1, sin cambiar expectativas. |
| `cordialidad.v2.test.ts` | 162 pruebas de la segunda tajada, sin cambiar expectativas. |
| `cordialidad.v3.test.ts` | Pruebas de la tercera tajada. |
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

## Qué cambió en v3

1. **Pieza 0 · voz inglesa de `respuestaGracias`.** En el repertorio inglés de esa familia, «Of course.» ocupaba la silla equivocada: ante «you're welcome» sonaba a acuse de un favor, no a gratitud. Se sustituyó por «Thank you.». Ninguna prueba de v1 ni de v2 fijaba la cadena «Of course.» (solo exigían que la respuesta saliera del repertorio), así que no hubo que mover expectativas. El cambio queda marcado en el comentario de `repertorio.ts`, en `cordialidad.v3.test.ts` y aquí. «Of course.» sigue en el repertorio inglés de `agradecimiento`, donde sí es silla correcta: ahí se responde a un «thanks».
2. **Pieza 1 · familia `chequeo`.** Turnos puros de presencia o de dictado: «¿me escuchas?», «¿me oyes?», «¿estás ahí?», «¿sigues ahí?», «probando», «probando probando», «can you hear me?», «are you there?», «you still there», «testing», «testing testing», más variantes naturales y dictadas.
3. **Pieza 2 · familia `deseoOcasion`.** Turnos puros de deseo de ocasión: «feliz cumpleaños», «feliz navidad», «feliz año nuevo», «próspero año nuevo», «felices fiestas», «happy birthday», «merry christmas», «happy new year», «happy holidays», más variantes naturales y dictadas.
4. **Pieza 3 · profundidad del repertorio.** Las diez familias tienen al menos cuatro líneas distintas por idioma. En la práctica cada lista tiene seis. `saludo` y `despedida` también tienen seis líneas con nombre, para que la rotación no se quede corta ni repita en índices consecutivos.

Las 312 pruebas anteriores (150 de v1 + 162 de v2) siguen verdes. Ninguna expectativa previa cambió.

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

1. Unicode NFD y se quitan las marcas de acento (`adiós` → `adios`, `cómo` → `como`, `cuídate` → `cuidate`, `perdón` → `perdon`, `cumpleaños` → `cumpleanos`, `próspero` → `prospero`).
2. Minúsculas.
3. Se quitan apóstrofos (`I'm sorry` → `im sorry`, `you're welcome` → `youre welcome`, `don't mention it` → `dont mention it`, `season's greetings` → `seasons greetings`).
4. Se sustituye por espacio la puntuación `¿?¡!.,;:…` y comillas.
5. Espacios simples y recorte.
6. Letras repetidas tres o más veces se exprimen a una (`holaaa` → `hola`, `sorryyy` → `sorry`, `probandooo` → `probando`). Los dobles se conservan para no romper `hello`.

Así entran las formas dictadas: sin `¿`/`¡`, sin mayúscula inicial, con puntuación de más o de menos, y sin tildes.

### Rechazo del turno mixto

Tras normalizar, el turno entero tiene que coincidir con **una** forma del censo cerrado. Se admite quitar solo muletillas de una lista cerrada (`pues`, `please`, `por favor`, y al inicio `bueno`/`well`/`so`) si lo que queda sigue siendo una forma pura.

Cualquier palabra de más — pregunta, orden, cifra, hecho, otra familia social — hace que el módulo devuelva `null`. Dos familias en el mismo turno («hola me escuchas», «felicidades feliz cumpleaños», «bye happy holidays») también devuelven `null`.

Nunca se traga una pregunta real.

### Las dos familias nuevas

Misma regla de pureza que v1 y v2: el turno entero tiene que ser la forma social. El nombre de la persona **no** se usa, aunque `primerSaludo` y `primeraDespedida` vengan verdaderos.

| Familia | Formas de entrada (ejemplos) | Cómo se contesta |
|---|---|---|
| Chequeo | «¿me escuchas?», «¿estás ahí?», «probando», «can you hear me?», «are you there?», «testing testing» | Presencia breve: «Te escucho.», «Aquí estoy, te leo.», «Loud and clear.», «I'm here, I can hear you.» |
| Deseo de ocasión | «feliz cumpleaños», «feliz navidad», «happy birthday», «merry christmas», «happy holidays» | Eco cálido y genérico: «¡Igualmente, muchas felicidades!», «Thank you, and the same to you!» |

Cada familia e idioma tiene seis líneas distintas. La rotación sigue el índice.

### Cercas propias de `deseoOcasion`

- El módulo **nunca** lee el reloj. No hay `Date` en el código de producción.
- Ninguna respuesta afirma qué día es, ni de quién es la ocasión, ni nombra la fiesta. El eco es genérico («Igualmente», «Same to you») precisamente para no inventar un calendario.
- Un vocativo («feliz cumpleaños Oscar», «happy holidays Faro») no es forma pura: `null`.
- Un turno mixto («feliz cumpleaños, ¿cuánto gasté?», «happy new year, show my expenses») es `null`.

### Cercas propias de `chequeo`

- El nombre no entra, ni en el primer saludo ni en la primera despedida.
- «¿me escuchas? cuánto gasté» y «testing, what's my balance» son `null`.
- Formas con cifra («testing 1 2 3») quedan fuera: el detector rechaza cualquier dígito.

### Dónde vive «take care», y el traslado de «cuídate» / «que te vaya bien»

Se conserva el criterio de v2:

- **`take care` sigue en `despedida`.**
- **`cuídate` y `que te vaya bien` siguen en `buenosDeseos`.**
- «adiós cuídate» sigue siendo `null`.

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

Las familias nuevas son exclusivas de idioma: «¿me escuchas?» responde en español aunque la sesión esté en inglés; «testing» responde en inglés aunque la sesión esté en español.

### Rotación

Cada familia e idioma tiene una lista de al menos cuatro líneas distintas (hoy, seis). El índice se reduce así:

```
i = ((trunc(indice) % n) + n) % n
```

Índices consecutivos `i` e `i + 1` producen líneas distintas. El mismo índice produce siempre la misma línea. No hay `Math.random()` ni estado interno. El primer saludo y la primera despedida con nombre usan una lista aparte, también rotatoria y con seis líneas.

### Nombre

- Primer saludo (`primerSaludo === true`) y nombre usable: el nombre se teje **una vez**.
- Primera despedida (`primeraDespedida === true`) y nombre usable: el nombre se teje **una vez**. Con `cierre: true`, «buenas noches» y «good night» cuentan como despedida para esta regla.
- Saludos y despedidas posteriores: sin nombre.
- Agradecimiento, apertura social, buenos deseos, respuesta al agradecimiento, felicitación, disculpa, chequeo y deseo de ocasión: nunca llevan el nombre.
- Sin nombre, nombre vacío o nombre con dígitos: se responde sin nombre.

### Cercas de contenido

Ninguna línea del repertorio lleva dígitos, afirma saldo, gasto, libro u otro dato del ledger, ni afirma una fecha o una ocasión. Las disculpas se contestan con gracia social, nunca con cifras ni con el libro. Los deseos de ocasión se contestan con un eco genérico, nunca con el calendario.

### Voz inglesa

Se revisó cada línea en inglés. Los calcos de v2 siguen fuera (`I am here`, `I am listening`, `Whenever you are ready`, `You are welcome`, `I will be here when you return`, `Here, glad to talk`). En v3 se corrigió además la silla de `respuestaGracias`: «Thank you.» sustituye a «Of course.». Las líneas nuevas de `chequeo` y `deseoOcasion` usan contracciones naturales (`I'm here`, `That's kind of you`).

## Supuestos

- El llamador ya sabe si es el primer saludo o la primera despedida de la sesión y pasa los flags.
- El llamador avanza `indice` tras cada respuesta social, si quiere que el repertorio se turne.
- El llamador pasa `cierre: true` cuando la sesión está en cierre. Si omite el flag, «buenas noches» sigue siendo saludo y «good night» sigue siendo despedida.
- Un vocativo («hola Faro», «me escuchas Oscar», «feliz cumpleaños Oscar») no es forma pura: devuelve `null`. El nombre de la persona entra por el contexto, no por el texto.
- Dos familias sociales en el mismo turno no son una forma pura: `null`.
- El módulo no está cableado al motor de `src/lib/faro`. Esta entrega solo deja la carpeta `grok/cordialidad/`.
- `main` hoy guarda el compilado de la app; el código fuente vive en `source`. Los archivos nuevos no tocan ninguno de los dos.
- `take care of yourself` no entra al censo: se deja fuera para no rozar `take care`, que sigue en despedida.
- «excuse me» no entra en disculpa: suele pedir atención, no pedir perdón.
- «testing 1 2 3» no entra: lleva dígitos. «testing one two», sin cifras, sí entra como chequeo.
- El eco de un deseo de ocasión no nombra la fiesta, para no afirmar el calendario.

## Huecos

- El módulo no distingue un «buenas noches» de llegada de uno de salida si el llamador no pasa `cierre`.
- No hay repertorio nocturno propio («que descanses»): el cierre reutiliza las líneas de despedida.
- Formas regionales no censadas («que Dios te bendiga», «cheers» como despedida británica) siguen devolviendo `null`, salvo `cheers` que v1 ya trata como agradecimiento.
- El módulo no recuerda turnos anteriores: no sabe si un «de nada» responde a un «gracias» previo, ni si un «feliz cumpleaños» va dirigido a la persona o a un tercero.
- No hay deseo de ocasión para el santo, el aniversario ni otras fiestas no censadas: un «feliz santo» sigue devolviendo `null`.
- El chequeo no distingue un micrófono de una presencia: «probando» y «¿estás ahí?» comparten repertorio.

## Cómo correr las pruebas

Desde la raíz del repo. En este entorno `npx tsx` ya resuelve tsx (v4.23.16) sin tocar `package.json`:

```
npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

También corren con el despojo de tipos de Node 22:

```
node --experimental-strip-types --test --test-reporter=spec "grok/cordialidad/*.test.ts"
```

Node v22.24.0. Las 461 pruebas (150 de v1 + 162 de v2 + 149 de v3) pasaron. Ninguna expectativa de v1 ni de v2 cambió.

## Salida completa de las pruebas

Comando: `npx tsx --test --test-reporter=spec "grok/cordialidad/*.test.ts"`

```
▶ espécimen
  ✔ «Hi» recibe una respuesta cordial en inglés (1.323992ms)
  ✔ «Hi» dictado, sin mayúscula, también responde (0.373431ms)
✔ espécimen (2.788155ms)
▶ saludo · español
  ✔ reconoce «hola» (0.63622ms)
  ✔ reconoce «Hola» (0.217817ms)
  ✔ reconoce «¡Hola!» (0.107354ms)
  ✔ reconoce «HOLA» (0.107804ms)
  ✔ reconoce «  hola  » (0.172542ms)
  ✔ reconoce «hola.» (0.223908ms)
  ✔ reconoce «buenas» (0.280826ms)
  ✔ reconoce «Buenas» (0.230112ms)
  ✔ reconoce «buenos días» (0.113382ms)
  ✔ reconoce «buenos dias» (0.065684ms)
  ✔ reconoce «Buenos días» (9.849452ms)
  ✔ reconoce «buenas tardes» (0.389037ms)
  ✔ reconoce «buenas noches» (0.116677ms)
  ✔ reconoce «buen día» (0.111201ms)
  ✔ reconoce «saludos» (0.076596ms)
  ✔ reconoce «holaaa» (0.075119ms)
  ✔ reconoce «muy buenas» (0.066233ms)
  ✔ reconoce «hola hola» (0.068268ms)
✔ saludo · español (16.844477ms)
▶ saludo · inglés
  ✔ reconoce «hi» (0.43189ms)
  ✔ reconoce «Hi» (0.143481ms)
  ✔ reconoce «HI!» (0.069595ms)
  ✔ reconoce «hello» (0.05526ms)
  ✔ reconoce «Hello.» (0.050097ms)
  ✔ reconoce «hey» (0.052714ms)
  ✔ reconoce «Hey!» (0.069253ms)
  ✔ reconoce «good morning» (0.063374ms)
  ✔ reconoce «Good morning» (0.128498ms)
  ✔ reconoce «good afternoon» (0.127817ms)
  ✔ reconoce «good evening» (0.075769ms)
  ✔ reconoce «hi there» (0.054921ms)
  ✔ reconoce «hello there» (0.069191ms)
  ✔ reconoce «heyyy» (0.078212ms)
  ✔ reconoce «hiii» (0.056661ms)
  ✔ reconoce «greetings» (0.053953ms)
  ✔ reconoce «howdy» (0.051843ms)
✔ saludo · inglés (2.026125ms)
▶ despedida · español
  ✔ reconoce «adiós» (0.247563ms)
  ✔ reconoce «adios» (0.058075ms)
  ✔ reconoce «Adiós!» (0.05423ms)
  ✔ reconoce «nos vemos» (0.05136ms)
  ✔ reconoce «hasta luego» (0.051325ms)
  ✔ reconoce «Hasta luego.» (0.050504ms)
  ✔ reconoce «hasta pronto» (0.050149ms)
  ✔ reconoce «hasta mañana» (0.050959ms)
  ✔ reconoce «hasta manana» (0.166899ms)
  ✔ reconoce «chao» (0.061489ms)
  ✔ reconoce «chau» (0.049224ms)
  ✔ reconoce «me voy» (0.049119ms)
✔ despedida · español (1.17814ms)
▶ despedida · inglés
  ✔ reconoce «bye» (0.223462ms)
  ✔ reconoce «Bye!» (0.056687ms)
  ✔ reconoce «goodbye» (0.050147ms)
  ✔ reconoce «good bye» (0.048188ms)
  ✔ reconoce «see you» (0.080018ms)
  ✔ reconoce «See you.» (0.048599ms)
  ✔ reconoce «see you later» (0.04756ms)
  ✔ reconoce «see ya» (0.048668ms)
  ✔ reconoce «take care» (0.052266ms)
  ✔ reconoce «good night» (0.060322ms)
  ✔ reconoce «I'm off» (0.089914ms)
  ✔ reconoce «im off» (0.071277ms)
✔ despedida · inglés (1.144382ms)
▶ agradecimiento · español
  ✔ reconoce «gracias» (3.784681ms)
  ✔ reconoce «Gracias!» (0.106384ms)
  ✔ reconoce «muchas gracias» (0.054796ms)
  ✔ reconoce «Muchas gracias.» (0.050013ms)
  ✔ reconoce «mil gracias» (0.057086ms)
  ✔ reconoce «gracias por favor» (0.169176ms)
  ✔ reconoce «te lo agradezco» (0.050082ms)
  ✔ reconoce «muchísimas gracias» (0.145621ms)
✔ agradecimiento · español (4.613792ms)
▶ agradecimiento · inglés
  ✔ reconoce «thanks» (0.192253ms)
  ✔ reconoce «Thanks!» (0.057992ms)
  ✔ reconoce «thank you» (0.043455ms)
  ✔ reconoce «Thank you.» (0.05741ms)
  ✔ reconoce «thanks a lot» (0.040999ms)
  ✔ reconoce «thank you so much» (0.032402ms)
  ✔ reconoce «many thanks» (0.055583ms)
  ✔ reconoce «thank you very much» (0.067787ms)
  ✔ reconoce «cheers» (0.060174ms)
✔ agradecimiento · inglés (0.813564ms)
▶ apertura social · español
  ✔ reconoce «¿cómo estás?» (1.178548ms)
  ✔ reconoce «como estas» (0.097412ms)
  ✔ reconoce «Cómo estás» (0.055106ms)
  ✔ reconoce «¿qué tal?» (0.050515ms)
  ✔ reconoce «que tal» (0.059864ms)
  ✔ reconoce «qué tal» (0.057018ms)
  ✔ reconoce «como te va» (0.049866ms)
  ✔ reconoce «cómo te va» (0.054065ms)
  ✔ reconoce «como andas» (0.127153ms)
  ✔ reconoce «todo bien» (0.083423ms)
  ✔ reconoce «¿cómo estamos?» (0.070939ms)
  ✔ reconoce «quiubo» (0.052082ms)
✔ apertura social · español (2.199727ms)
▶ apertura social · inglés
  ✔ reconoce «how are you» (0.290298ms)
  ✔ reconoce «How are you?» (0.076738ms)
  ✔ reconoce «how are you doing» (0.065071ms)
  ✔ reconoce «how's it going» (0.062678ms)
  ✔ reconoce «hows it going» (0.057089ms)
  ✔ reconoce «what's up» (0.054928ms)
  ✔ reconoce «whats up» (0.046427ms)
  ✔ reconoce «how is everything» (0.053909ms)
  ✔ reconoce «how have you been» (0.070156ms)
  ✔ reconoce «how are things» (0.082433ms)
✔ apertura social · inglés (1.142385ms)
▶ turnos mixtos → null
  ✔ null para «Hola, ¿cuánto gasté ayer?» (0.612608ms)
  ✔ null para «hola cuanto gaste ayer» (0.106022ms)
  ✔ null para «Hi, what's my balance?» (0.155359ms)
  ✔ null para «hi whats my balance» (0.05687ms)
  ✔ null para «Gracias, borra ese gasto» (0.063312ms)
  ✔ null para «gracias borra ese gasto» (0.086574ms)
  ✔ null para «Thanks, delete that expense» (2.014451ms)
  ✔ null para «thanks delete that expense» (0.136193ms)
  ✔ null para «Buenos días, ¿cuánto debo?» (0.105982ms)
  ✔ null para «Good morning, how much did I spend?» (0.11067ms)
  ✔ null para «Adiós, guarda 50» (0.061848ms)
  ✔ null para «Bye, save 50» (0.053291ms)
  ✔ null para «¿Cómo estás? ¿Cuál es mi saldo?» (0.0743ms)
  ✔ null para «How are you? What is my balance?» (0.125382ms)
  ✔ null para «Hola 123» (0.195589ms)
  ✔ null para «hello 20» (0.116319ms)
  ✔ null para «gracias, anota el café» (0.083231ms)
  ✔ null para «hello, how are you» (0.05659ms)
  ✔ null para «hola, ¿cómo estás?» (0.054162ms)
  ✔ null para «¿Cuánto gasté ayer?» (0.072417ms)
  ✔ null para «what is my balance» (0.063772ms)
  ✔ null para «» (0.081841ms)
  ✔ null para «   » (0.0673ms)
  ✔ null para «asdf qwer» (0.058868ms)
✔ turnos mixtos → null (5.307264ms)
▶ regla del nombre
  ✔ primer saludo con nombre: el nombre aparece una sola vez (0.351098ms)
  ✔ saludos siguientes: el nombre no aparece (1.486313ms)
  ✔ primera despedida con nombre: el nombre aparece una sola vez (0.302314ms)
  ✔ despedidas siguientes: el nombre no aparece (0.149079ms)
  ✔ sin nombre: no se inventa ninguno (0.190149ms)
  ✔ el nombre no se usa como muleta en gracias ni en apertura (0.129441ms)
✔ regla del nombre (2.835448ms)
▶ repertorio determinista y variado
  ✔ «hola» (saludo) varía y es determinista (0.499364ms)
  ✔ «hola» (saludo, primer saludo) varía y es determinista (0.360069ms)
  ✔ «Hi» (saludo) varía y es determinista (0.240735ms)
  ✔ «Hi» (saludo, primer saludo) varía y es determinista (0.239563ms)
  ✔ «adiós» (despedida) varía y es determinista (0.155505ms)
  ✔ «adiós» (despedida, primera despedida) varía y es determinista (0.238654ms)
  ✔ «bye» (despedida) varía y es determinista (0.143642ms)
  ✔ «gracias» (agradecimiento) varía y es determinista (0.144974ms)
  ✔ «thanks» (agradecimiento) varía y es determinista (0.144824ms)
  ✔ «qué tal» (apertura) varía y es determinista (0.150511ms)
  ✔ «how are you» (apertura) varía y es determinista (5.875524ms)
  ✔ índices negativos también rotan sin azar (0.199678ms)
✔ repertorio determinista y variado (8.79326ms)
▶ idioma: el turno manda, cero fugas
  ✔ «Hi» con sesión en español responde en inglés (0.141455ms)
  ✔ «hola» con sesión en inglés responde en español (0.115705ms)
  ✔ «hey» compartido sigue el idioma de la sesión (0.111012ms)
  ✔ gracias / thanks no cruzan de lengua (0.092531ms)
✔ idioma: el turno manda, cero fugas (0.605885ms)
▶ cerca: sin dígitos ni datos del libro
  ✔ ninguna plantilla del repertorio lleva dígitos ni afirma el libro (0.768079ms)
  ✔ ninguna respuesta viva lleva dígitos ni afirma el libro (10.232947ms)
✔ cerca: sin dígitos ni datos del libro (11.119329ms)
▶ pureza
  ✔ el módulo no usa Math.random ni escribe estado (0.79966ms)
  ✔ la misma entrada congelada no se muta y siempre da lo mismo (0.182926ms)
✔ pureza (1.086575ms)
▶ v2 · buenos deseos · español
  ✔ reconoce «que tengas un buen día» (2.266604ms)
  ✔ reconoce «Que tengas un buen dia» (0.39956ms)
  ✔ reconoce «¡Que tengas un buen día!» (0.31414ms)
  ✔ reconoce «que te vaya bien» (0.17452ms)
  ✔ reconoce «Que te vaya bien.» (0.270373ms)
  ✔ reconoce «que te vaya bieeen» (0.159392ms)
  ✔ reconoce «pásala bien» (0.188917ms)
  ✔ reconoce «pasala bien» (0.246512ms)
  ✔ reconoce «Pásala bien!» (0.437562ms)
  ✔ reconoce «cuídate» (0.555449ms)
  ✔ reconoce «cuidate» (0.124205ms)
  ✔ reconoce «Cuídate.» (0.070294ms)
  ✔ reconoce «cuidateee» (0.208752ms)
  ✔ reconoce «pásalo bien» (0.122282ms)
  ✔ reconoce «que estés bien» (0.072369ms)
  ✔ reconoce «que tengas un lindo día» (0.097615ms)
  ✔ reconoce «disfruta tu día» (0.067565ms)
  ✔ reconoce «que te vaya muy bien» (0.055249ms)
✔ v2 · buenos deseos · español (14.46841ms)
▶ v2 · buenos deseos · inglés
  ✔ reconoce «have a nice day» (0.575784ms)
  ✔ reconoce «Have a nice day!» (0.205335ms)
  ✔ reconoce «have a nice day.» (0.064778ms)
  ✔ reconoce «have a good one» (0.062046ms)
  ✔ reconoce «Have a good one.» (0.062718ms)
  ✔ reconoce «have a good oneee» (0.053795ms)
  ✔ reconoce «enjoy your day» (0.041201ms)
  ✔ reconoce «Enjoy your day!» (0.040234ms)
  ✔ reconoce «enjoy your day» (0.040395ms)
  ✔ reconoce «have a good day» (0.044326ms)
  ✔ reconoce «have a great day» (0.052019ms)
  ✔ reconoce «have a lovely day» (0.064595ms)
  ✔ reconoce «enjoy the rest of your day» (0.682797ms)
  ✔ reconoce «all the best» (0.057511ms)
  ✔ «take care» sigue en despedida (0.156353ms)
✔ v2 · buenos deseos · inglés (2.547565ms)
▶ v2 · respuesta al agradecimiento · español
  ✔ reconoce «de nada» (0.190235ms)
  ✔ reconoce «De nada!» (0.137093ms)
  ✔ reconoce «DE NADA» (0.069929ms)
  ✔ reconoce «de nadaaa» (0.055742ms)
  ✔ reconoce «no hay de qué» (0.064524ms)
  ✔ reconoce «no hay de que» (0.096529ms)
  ✔ reconoce «No hay de qué.» (0.074974ms)
  ✔ reconoce «a la orden» (0.055699ms)
  ✔ reconoce «A la orden!» (0.055117ms)
  ✔ reconoce «a la orden.» (0.057303ms)
  ✔ reconoce «no hay problema» (0.056116ms)
  ✔ reconoce «no es nada» (0.048967ms)
  ✔ reconoce «con gusto» (0.049948ms)
✔ v2 · respuesta al agradecimiento · español (1.285556ms)
▶ v2 · respuesta al agradecimiento · inglés
  ✔ reconoce «you're welcome» (0.245133ms)
  ✔ reconoce «youre welcome» (0.042341ms)
  ✔ reconoce «You're welcome!» (0.043128ms)
  ✔ reconoce «you are welcome» (0.047349ms)
  ✔ reconoce «no problem» (0.055169ms)
  ✔ reconoce «No problem.» (0.049007ms)
  ✔ reconoce «no problemmm» (0.04908ms)
  ✔ reconoce «anytime» (0.053699ms)
  ✔ reconoce «Anytime!» (0.056702ms)
  ✔ reconoce «anytime.» (0.066279ms)
  ✔ reconoce «don't mention it» (0.061256ms)
  ✔ reconoce «dont mention it» (0.057876ms)
  ✔ reconoce «no worries» (0.061663ms)
  ✔ reconoce «my pleasure» (0.049716ms)
✔ v2 · respuesta al agradecimiento · inglés (1.197706ms)
▶ v2 · felicitación · español
  ✔ reconoce «felicidades» (0.231616ms)
  ✔ reconoce «Felicidades!» (0.131279ms)
  ✔ reconoce «FELICIDADES» (0.049975ms)
  ✔ reconoce «felicidadeees» (0.04203ms)
  ✔ reconoce «felicitaciones» (0.044798ms)
  ✔ reconoce «Felicitaciones.» (0.058417ms)
  ✔ reconoce «enhorabuena» (0.047005ms)
  ✔ reconoce «¡Enhorabuena!» (0.06927ms)
  ✔ reconoce «muchas felicidades» (0.077678ms)
  ✔ reconoce «te felicito» (0.062021ms)
  ✔ reconoce «en hora buena» (0.080153ms)
✔ v2 · felicitación · español (1.31272ms)
▶ v2 · felicitación · inglés
  ✔ reconoce «congrats» (0.280313ms)
  ✔ reconoce «Congrats!» (0.058801ms)
  ✔ reconoce «CONGRATS» (0.051696ms)
  ✔ reconoce «congratsss» (0.04625ms)
  ✔ reconoce «congratulations» (0.063351ms)
  ✔ reconoce «Congratulations.» (0.086657ms)
  ✔ reconoce «congrats to you» (0.079973ms)
  ✔ reconoce «congratulations to you» (0.07058ms)
  ✔ reconoce «many congratulations» (0.108493ms)
✔ v2 · felicitación · inglés (1.109208ms)
▶ v2 · disculpa · español
  ✔ reconoce «perdón» (0.651682ms)
  ✔ reconoce «perdon» (0.241758ms)
  ✔ reconoce «Perdón!» (0.119443ms)
  ✔ reconoce «PERDON» (0.093964ms)
  ✔ reconoce «perdonnn» (0.075579ms)
  ✔ reconoce «disculpa» (0.071914ms)
  ✔ reconoce «Disculpa.» (0.053498ms)
  ✔ reconoce «perdón por eso» (0.067956ms)
  ✔ reconoce «perdon por eso» (0.077489ms)
  ✔ reconoce «discúlpame» (0.067415ms)
  ✔ reconoce «perdóname» (0.081836ms)
  ✔ reconoce «lo siento» (0.090593ms)
  ✔ reconoce «mil disculpas» (0.084224ms)
✔ v2 · disculpa · español (2.176561ms)
▶ v2 · disculpa · inglés
  ✔ reconoce «sorry» (0.416673ms)
  ✔ reconoce «Sorry!» (0.316098ms)
  ✔ reconoce «SORRY» (0.103375ms)
  ✔ reconoce «sorryyy» (0.059299ms)
  ✔ reconoce «my bad» (0.05899ms)
  ✔ reconoce «My bad.» (0.062845ms)
  ✔ reconoce «sorry about that» (0.075094ms)
  ✔ reconoce «Sorry about that!» (0.05643ms)
  ✔ reconoce «I'm sorry» (0.159431ms)
  ✔ reconoce «im sorry» (0.078899ms)
  ✔ reconoce «i am sorry» (0.088072ms)
  ✔ reconoce «so sorry» (0.069689ms)
  ✔ reconoce «apologies» (0.065918ms)
✔ v2 · disculpa · inglés (1.962321ms)
▶ v2 · turnos mixtos de las familias nuevas → null
  ✔ null para «que tengas un buen día y dime el saldo» (0.45532ms)
  ✔ null para «have a nice day, what is my balance» (0.083336ms)
  ✔ null para «de nada, borra ese gasto» (0.079002ms)
  ✔ null para «you're welcome, delete that expense» (0.080835ms)
  ✔ null para «felicidades, ¿cuánto gasté?» (0.073108ms)
  ✔ null para «congrats, how much did I spend?» (0.059786ms)
  ✔ null para «perdón, anota el café» (0.050585ms)
  ✔ null para «sorry, save 50» (0.069767ms)
  ✔ null para «cuídate 123» (0.059207ms)
  ✔ null para «have a nice day 20» (0.066701ms)
  ✔ null para «felicidades Oscar» (0.083021ms)
  ✔ null para «sorry Faro» (0.053806ms)
✔ v2 · turnos mixtos de las familias nuevas → null (1.642513ms)
▶ v2 · dos familias en un turno → null
  ✔ null para «hola felicidades» (0.258617ms)
  ✔ null para «gracias de nada» (0.054557ms)
  ✔ null para «thanks anytime» (0.051556ms)
  ✔ null para «adiós cuídate» (0.053136ms)
  ✔ null para «bye have a nice day» (0.059149ms)
  ✔ null para «perdón gracias» (0.070243ms)
  ✔ null para «sorry thanks» (0.085626ms)
  ✔ null para «felicidades y gracias» (0.059147ms)
  ✔ null para «congrats and thanks» (0.073355ms)
  ✔ null para «have a nice day, take care» (2.61645ms)
  ✔ null para «que te vaya bien, hasta luego» (0.109574ms)
  ✔ null para «hello sorry» (0.068541ms)
  ✔ null para «how are you congrats» (0.09389ms)
  ✔ null para «de nada, hasta luego» (0.137587ms)
✔ v2 · dos familias en un turno → null (4.168499ms)
▶ v2 · el nombre no entra en las cuatro familias nuevas
  ✔ «que tengas un buen día» no usa el nombre aunque primerSaludo y primeraDespedida (0.373103ms)
  ✔ «have a nice day» no usa el nombre aunque primerSaludo y primeraDespedida (0.168245ms)
  ✔ «de nada» no usa el nombre aunque primerSaludo y primeraDespedida (0.108622ms)
  ✔ «you're welcome» no usa el nombre aunque primerSaludo y primeraDespedida (0.107369ms)
  ✔ «felicidades» no usa el nombre aunque primerSaludo y primeraDespedida (0.081337ms)
  ✔ «congrats» no usa el nombre aunque primerSaludo y primeraDespedida (0.075279ms)
  ✔ «perdón» no usa el nombre aunque primerSaludo y primeraDespedida (0.080388ms)
  ✔ «sorry» no usa el nombre aunque primerSaludo y primeraDespedida (9.337125ms)
✔ v2 · el nombre no entra en las cuatro familias nuevas (10.61234ms)
▶ v2 · rotación determinista de las familias nuevas
  ✔ «que tengas un buen día» (buenosDeseos) varía y es determinista (0.565554ms)
  ✔ «have a nice day» (buenosDeseos) varía y es determinista (0.23542ms)
  ✔ «de nada» (respuestaGracias) varía y es determinista (0.279019ms)
  ✔ «you're welcome» (respuestaGracias) varía y es determinista (0.198894ms)
  ✔ «felicidades» (felicitacion) varía y es determinista (0.143098ms)
  ✔ «congrats» (felicitacion) varía y es determinista (0.1367ms)
  ✔ «perdón» (disculpa) varía y es determinista (0.129645ms)
  ✔ «sorry» (disculpa) varía y es determinista (0.15059ms)
✔ v2 · rotación determinista de las familias nuevas (2.109192ms)
▶ v2 · cierre de sesión
  ✔ sin cierre, «buenas noches» sigue siendo saludo (0.408743ms)
  ✔ sin cierre, «good night» sigue siendo despedida (0.206203ms)
  ✔ con cierre, «buenas noches» se contesta como despedida (0.158217ms)
  ✔ con cierre, «good night» se contesta como despedida (0.136297ms)
  ✔ con cierre, las variantes dictadas de noche también cierran (0.291668ms)
  ✔ con cierre y primeraDespedida, el nombre entra una sola vez (0.377667ms)
  ✔ con cierre y despedida posterior, el nombre no aparece (0.10648ms)
  ✔ con cierre, primerSaludo no teje el nombre en «buenas noches» (0.06064ms)
  ✔ cierre no mueve otras formas de noche ajenas al encargo ni el resto del censo (0.129323ms)
✔ v2 · cierre de sesión (2.194599ms)
▶ v2 · cerca: dígitos, libro y voz inglesa
  ✔ ninguna plantilla lleva dígitos ni afirma el libro (0.416016ms)
  ✔ ninguna plantilla inglesa suena a calco ni lleva dígitos (0.527004ms)
  ✔ ninguna respuesta viva de las formas nuevas lleva dígitos ni afirma el libro (2.059428ms)
  ✔ con cierre, las respuestas de noche tampoco llevan dígitos ni libro (0.321843ms)
✔ v2 · cerca: dígitos, libro y voz inglesa (3.500972ms)
▶ v2 · idioma de las familias nuevas
  ✔ el turno exclusivo manda aunque la sesión hable otra lengua (0.163748ms)
✔ v2 · idioma de las familias nuevas (0.234911ms)
▶ v3 · pieza 0 · voz inglesa de respuestaGracias
  ✔ «Of course.» ya no aparece en respuestaGracias EN (1.848201ms)
  ✔ la silla sustituida habla en voz de gratitud (0.504501ms)
✔ v3 · pieza 0 · voz inglesa de respuestaGracias (3.536872ms)
▶ v3 · chequeo · español
  ✔ reconoce «¿me escuchas?» (0.991281ms)
  ✔ reconoce «me escuchas» (0.292776ms)
  ✔ reconoce «Me escuchas» (0.267284ms)
  ✔ reconoce «ME ESCUCHAS» (0.136611ms)
  ✔ reconoce «me escuchaaas» (0.294602ms)
  ✔ reconoce «¿me oyes?» (0.355297ms)
  ✔ reconoce «me oyes» (0.285293ms)
  ✔ reconoce «Me oyes.» (0.29183ms)
  ✔ reconoce «me oyeees» (0.197833ms)
  ✔ reconoce «¿estás ahí?» (0.188767ms)
  ✔ reconoce «estas ahi» (0.079647ms)
  ✔ reconoce «Estás ahí» (0.049668ms)
  ✔ reconoce «estas ahí?» (0.044922ms)
  ✔ reconoce «¿sigues ahí?» (0.078487ms)
  ✔ reconoce «sigues ahi» (0.047924ms)
  ✔ reconoce «Sigues ahí.» (3.644987ms)
  ✔ reconoce «sigues ahiii» (0.146766ms)
  ✔ reconoce «probando» (1.630739ms)
  ✔ reconoce «Probando!» (0.109014ms)
  ✔ reconoce «PROBANDO» (0.102842ms)
  ✔ reconoce «probandooo» (0.109385ms)
  ✔ reconoce «probando probando» (0.071778ms)
  ✔ reconoce «Probando, probando.» (0.057364ms)
  ✔ reconoce «probando probandooo» (0.043293ms)
  ✔ reconoce «me escuchas bien» (0.042203ms)
  ✔ reconoce «¿me oyes bien?» (0.043763ms)
  ✔ reconoce «estas por ahi» (0.061292ms)
  ✔ reconoce «sigues por ahí» (0.164727ms)
  ✔ reconoce «me estás escuchando» (0.050231ms)
  ✔ reconoce «me estas oyendo» (0.041873ms)
  ✔ reconoce «hay alguien ahí» (0.572484ms)
  ✔ reconoce «me recibes» (0.113771ms)
✔ v3 · chequeo · español (11.711913ms)
▶ v3 · chequeo · inglés
  ✔ reconoce «can you hear me?» (0.51831ms)
  ✔ reconoce «can you hear me» (0.151728ms)
  ✔ reconoce «Can you hear me?» (0.051617ms)
  ✔ reconoce «CAN YOU HEAR ME» (0.041818ms)
  ✔ reconoce «can you hear meee» (0.04792ms)
  ✔ reconoce «are you there?» (0.104292ms)
  ✔ reconoce «are you there» (0.253018ms)
  ✔ reconoce «Are you there.» (0.219917ms)
  ✔ reconoce «are you thereee» (0.075943ms)
  ✔ reconoce «you still there» (0.08125ms)
  ✔ reconoce «You still there?» (0.075841ms)
  ✔ reconoce «you still there.» (0.078291ms)
  ✔ reconoce «testing» (0.085518ms)
  ✔ reconoce «Testing!» (0.090489ms)
  ✔ reconoce «TESTING» (0.048686ms)
  ✔ reconoce «testinggg» (0.064127ms)
  ✔ reconoce «testing testing» (0.059603ms)
  ✔ reconoce «Testing, testing.» (0.068539ms)
  ✔ reconoce «testing testinggg» (0.04252ms)
  ✔ reconoce «are you still there» (0.068617ms)
  ✔ reconoce «still there» (0.036185ms)
  ✔ reconoce «you there?» (0.03664ms)
  ✔ reconoce «do you hear me» (0.052833ms)
  ✔ reconoce «can you hear me now» (0.058259ms)
  ✔ reconoce «is anyone there» (0.059822ms)
  ✔ reconoce «anybody there» (0.044766ms)
✔ v3 · chequeo · inglés (3.077994ms)
▶ v3 · deseo de ocasión · español
  ✔ reconoce «feliz cumpleaños» (0.37565ms)
  ✔ reconoce «Feliz cumpleaños!» (0.082795ms)
  ✔ reconoce «FELIZ CUMPLEAÑOS» (1.809509ms)
  ✔ reconoce «feliz cumpleanos» (0.13605ms)
  ✔ reconoce «feliz cumpleañooos» (0.082138ms)
  ✔ reconoce «feliz navidad» (0.0635ms)
  ✔ reconoce «¡Feliz Navidad!» (0.068392ms)
  ✔ reconoce «feliz navidaaad» (0.060621ms)
  ✔ reconoce «feliz año nuevo» (0.061939ms)
  ✔ reconoce «feliz ano nuevo» (0.066286ms)
  ✔ reconoce «Feliz año nuevo.» (0.064105ms)
  ✔ reconoce «próspero año nuevo» (0.057807ms)
  ✔ reconoce «prospero ano nuevo» (0.053209ms)
  ✔ reconoce «Próspero año nuevo!» (0.054959ms)
  ✔ reconoce «felices fiestas» (0.047829ms)
  ✔ reconoce «¡Felices fiestas!» (0.049091ms)
  ✔ reconoce «felices fiestaaas» (0.046972ms)
  ✔ reconoce «muy feliz cumpleaños» (0.064041ms)
  ✔ reconoce «feliz y próspero año nuevo» (0.062898ms)
  ✔ reconoce «feliz cumple» (0.055886ms)
✔ v3 · deseo de ocasión · español (3.838416ms)
▶ v3 · deseo de ocasión · inglés
  ✔ reconoce «happy birthday» (0.343862ms)
  ✔ reconoce «Happy birthday!» (0.07366ms)
  ✔ reconoce «HAPPY BIRTHDAY» (0.05931ms)
  ✔ reconoce «happy birthdayyy» (0.061222ms)
  ✔ reconoce «merry christmas» (0.060534ms)
  ✔ reconoce «Merry Christmas!» (0.104205ms)
  ✔ reconoce «merry christmas.» (0.069508ms)
  ✔ reconoce «happy new year» (0.054296ms)
  ✔ reconoce «Happy New Year!» (0.057427ms)
  ✔ reconoce «happy new yearrr» (0.066112ms)
  ✔ reconoce «happy holidays» (0.055168ms)
  ✔ reconoce «Happy holidays.» (0.053172ms)
  ✔ reconoce «HAPPY HOLIDAYS» (0.058509ms)
  ✔ reconoce «happy birthday to you» (0.057566ms)
  ✔ reconoce «merry christmas to you» (0.055463ms)
  ✔ reconoce «happy new year to you» (0.054889ms)
  ✔ reconoce «seasons greetings» (0.053048ms)
  ✔ reconoce «season's greetings» (0.056686ms)
✔ v3 · deseo de ocasión · inglés (1.880486ms)
▶ v3 · turnos mixtos de las familias nuevas → null
  ✔ null para «¿me escuchas? cuánto gasté» (0.378734ms)
  ✔ null para «me escuchas cuanto gaste» (0.065326ms)
  ✔ null para «testing, what's my balance» (0.064384ms)
  ✔ null para «testing whats my balance» (0.077009ms)
  ✔ null para «are you there, show my expenses» (0.083505ms)
  ✔ null para «probando, anota el café» (0.06655ms)
  ✔ null para «feliz cumpleaños, ¿cuánto gasté?» (0.202997ms)
  ✔ null para «feliz cumpleanos cuanto gaste» (0.059402ms)
  ✔ null para «happy new year, show my expenses» (0.059527ms)
  ✔ null para «merry christmas, what is my balance» (0.054858ms)
  ✔ null para «feliz navidad 123» (0.049532ms)
  ✔ null para «happy birthday 20» (0.045468ms)
  ✔ null para «me escuchas Oscar» (0.050355ms)
  ✔ null para «testing Faro» (0.054001ms)
  ✔ null para «feliz cumpleaños Oscar» (0.055017ms)
  ✔ null para «happy holidays Faro» (1.434355ms)
✔ v3 · turnos mixtos de las familias nuevas → null (3.168001ms)
▶ v3 · dos familias en un turno → null
  ✔ null para «hola me escuchas» (0.257533ms)
  ✔ null para «hello can you hear me» (0.056971ms)
  ✔ null para «gracias probando» (0.050478ms)
  ✔ null para «thanks testing» (0.050572ms)
  ✔ null para «adiós feliz navidad» (0.057361ms)
  ✔ null para «bye happy holidays» (0.051405ms)
  ✔ null para «felicidades feliz cumpleaños» (0.059932ms)
  ✔ null para «congrats happy birthday» (0.057597ms)
  ✔ null para «feliz navidad y gracias» (0.121348ms)
  ✔ null para «happy new year and thanks» (0.058181ms)
  ✔ null para «me escuchas, ¿cómo estás?» (0.060854ms)
  ✔ null para «are you there, how are you» (0.056941ms)
  ✔ null para «felices fiestas, hasta luego» (0.052239ms)
  ✔ null para «merry christmas, see you» (0.051558ms)
  ✔ null para «testing, you're welcome» (0.053239ms)
  ✔ null para «probando de nada» (0.048885ms)
✔ v3 · dos familias en un turno → null (1.468902ms)
▶ v3 · el nombre no entra en chequeo ni en deseo de ocasión
  ✔ «¿me escuchas?» no usa el nombre aunque primerSaludo y primeraDespedida (0.247922ms)
  ✔ «probando» no usa el nombre aunque primerSaludo y primeraDespedida (0.086944ms)
  ✔ «can you hear me?» no usa el nombre aunque primerSaludo y primeraDespedida (0.087964ms)
  ✔ «testing» no usa el nombre aunque primerSaludo y primeraDespedida (0.067407ms)
  ✔ «feliz cumpleaños» no usa el nombre aunque primerSaludo y primeraDespedida (0.12188ms)
  ✔ «felices fiestas» no usa el nombre aunque primerSaludo y primeraDespedida (0.068007ms)
  ✔ «happy birthday» no usa el nombre aunque primerSaludo y primeraDespedida (0.067526ms)
  ✔ «merry christmas» no usa el nombre aunque primerSaludo y primeraDespedida (0.065829ms)
✔ v3 · el nombre no entra en chequeo ni en deseo de ocasión (1.003269ms)
▶ v3 · rotación determinista de las familias nuevas
  ✔ «¿me escuchas?» (chequeo) varía y es determinista (0.340118ms)
  ✔ «can you hear me?» (chequeo) varía y es determinista (0.283421ms)
  ✔ «feliz cumpleaños» (deseoOcasion) varía y es determinista (0.17129ms)
  ✔ «happy birthday» (deseoOcasion) varía y es determinista (0.144655ms)
✔ v3 · rotación determinista de las familias nuevas (1.054839ms)
▶ v3 · profundidad del repertorio
  ✔ las diez familias tienen al menos cuatro líneas distintas por idioma (20.345479ms)
✔ v3 · profundidad del repertorio (20.477567ms)
▶ v3 · cerca: dígitos, fechas, libro y ocasión
  ✔ ninguna plantilla del repertorio entero lleva dígitos, fechas ni libro (2.201485ms)
  ✔ ninguna plantilla inglesa suena a calco ni afirma fecha u ocasión (0.479913ms)
  ✔ ninguna respuesta viva de las diez familias lleva dígitos, fechas ni libro (36.625263ms)
  ✔ el deseo de ocasión no afirma el día ni de quién es la ocasión (0.460203ms)
✔ v3 · cerca: dígitos, fechas, libro y ocasión (40.029898ms)
▶ v3 · idioma de las familias nuevas
  ✔ el turno exclusivo manda aunque la sesión hable otra lengua (0.132962ms)
✔ v3 · idioma de las familias nuevas (0.199753ms)
▶ v3 · pureza
  ✔ el módulo no usa Date ni Math.random (0.834468ms)
✔ v3 · pureza (0.907718ms)
ℹ tests 461
ℹ suites 43
ℹ pass 461
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 475.854242
```
