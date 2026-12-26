# `lineas`: mis piezas contaban líneas que no cuentan

Motor **1.3.1082**, libros sintéticos. **Propuesto; la casa reproduce y adjudica.**

**El defecto es mío y es grave.** `../preguntas/comun.ts`, de donde leen el libro casi todas mis piezas, solo miraba si la línea está activa. Así que:
- sumaba lo que está en el **Archivo** y lo que pasa entre cuentas propias;
- contaba como gasto lo guardado en **ahorros**, contra la **ley 10**;
- no veía las **compras** ni las **suscripciones**, que son gasto.

Ningún examen mío lo vio porque ninguno de mis libros lleva esas líneas. **Todas las cuentas de vetas anteriores valen solo para libros sin ellas.**

## Cómo se mide
5,798 preguntas de todos mis exámenes, contestadas en el libro de siempre y en una copia con líneas que no deben mover nada. Se cuenta cuántas respuestas cambian. No hace falta clave.

## Cuenta
Copias abiertas, con las que construí. Respuestas de mis piezas que cambian:

| Copia | motor solo | sin cura | **con cura** | qué queda |
|---|---|---|---|---|
| Archivo | 28 | 824 | **20** | `quién`: total que escribe el motor |
| quitada | 164 | 822 | **58** | casi todo lo escribe el motor |
| entre cuentas, activa | 850 | 1,474 | **761** | «te queda»: cifra del motor |
| ahorro | 1,145 | 1,297 | **822** | lo que queda baja, como debe; y el motor nombra lo apartado |
| compras y suscripciones | 66 | 1,329 | **7** | 5 de `agenda`, 2 de `cargo` |

Copias del **examen**, una sola corrida:

| Copia | motor solo | sin cura | **con cura** |
|---|---|---|---|
| `mezcla` | 104 | 1,538 | **27** |
| `mezcla-ahorro` | 1,241 | 2,090 | **854**, y **0** en las piezas que cuentan lo gastado |

**La puerta no pasa.** En `mezcla` pedía 10 o menos sin contar `cargo`, y son **25**:
- **20 de `quién`** («¿a quién le mando más?»). Mi pieza solo reescribe la pregunta; el total lo escribe el motor, que suma los envíos del Archivo y al lado da un ritmo que no los suma: «$4,296 en total, con un ritmo de $197 por mes». Va a especímenes.
- **5 de `agenda`**: es **mía**. `../agenda/manos.ts` busca pagos programados en líneas que empiecen por `expense`, y no ve una suscripción. Sigue en `../lineas-2`.

Las otras dos partes de la puerta pasan. **Lo guardado:** cambian 2 de 14,104 filas y 0 de 6,224 turnos. Las dos filas («¿desde cuándo pago Vidora?») pasan de una respuesta a otra pregunta a la buena: era una suscripción que mi pieza no veía.

## Cómo se integra
Son dos archivos: `comun.ts` en lugar de `../preguntas/comun.ts`, y `recibidas.ts` en lugar de `../cruces/recibidas.ts`. Los originales están sellados y no los toco; `hook.mjs` pone los míos en su sitio al cargar, y así se midió. **Sin esta cura, mis piezas no deben integrarse.**

## Lo que salió mal
- **Escribí la cura antes del sello A**, y la corrí sobre las copias abiertas. Está dicho en `REGLAS.md`; por eso juzgan las otras dos.
- Mientras corría el examen copié al árbol de medida el de `../entro-2`: sin cura son 5,798 preguntas y con cura 5,897. No cambia la cuenta de las piezas, pero no son el mismo conjunto.
- Mi «quitada» lleva solo la marca `archived`, que hoy la app acompaña de inactiva. Es de libros viejos.

## Lo no probado
Libros con tarjetas. Una línea pagada por otra persona (`fundedBy`), que el motor trata aparte: mis piezas no la distinguen.

## Pronóstico contra resultado
Sin cura, más de 1,500 en las dos: 1,538 y 2,090. **Con cura en `mezcla`, 5 o menos: 25. Fallé.** En `mezcla-ahorro`, 0 y entre 700 y 900: 0 y 854. Motor, menos de 150: 104. **La puerta pasa: no pasa.** Lo que temía es lo que pasó: una pieza que lee el libro por su cuenta.
```
N="node --import ../asesor-libro-nuevo/hook.mjs --experimental-strip-types --no-warnings"; C="node --import ../lineas/hook.mjs --experimental-strip-types --no-warnings"
EX=1 PARTE=0…3 TROZOS=<carpeta> $N corre.ts; EX=1 TROZOS=<carpeta> $N corre.ts        # sin cura
CURA=1 EX=1 PARTE=0…3 TROZOS=<carpeta> $C corre.ts; CURA=1 EX=1 TROZOS=<carpeta> $C corre.ts   # con cura
PARTE=0…3 TROZOS=<carpeta> $N viejo.ts; CURA=1 PARTE=0…3 TROZOS=<carpeta> $C viejo.ts; TROZOS=<carpeta> $N viejo.ts
```
