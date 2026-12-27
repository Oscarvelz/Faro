# `mi-libro`: cuándo empecé, cuánto llevo y qué fue lo primero

Motor **1.3.1085**, libros sintéticos, sobre `../que-cambio`. Preguntas sobre el libro mismo, que casi todas quedaban sin respuesta: desde qué día anoto, cuántos meses, cuántas cosas, cuál fue la primera y cuánto he gastado desde entonces.

## Veredicto
**Pasa, y justo:** se pedían 24 de 30 y hay 24 en cada idioma. Es PROPUESTA; la casa reproduce y decide.

| Por idioma | pedía | motor | antes | **con esto** |
|---|---|---|---|---|
| Español, 30 con clave | 24 | 1 | 1 | **24** |
| Inglés, 30 con clave | 24 | 1 | 1 | **24** |
| Falsos | 0 | 1 y 0 | 1 y 0 | **0 y 0** |
| Trampas que cambian, de 22 | 0 | | | **0 y 0** |
| Filas guardadas, de 14,104 | 0 a peor | | | 4 cambian, sin clave, a mejor |
| Turnos guardados, de 6,224 | 0 a peor | | | **0** |
| Cruce, 12,950 preguntas | 0 a peor | | | 9 cambian, sin clave, leídas |

| Se pregunta | Contesta |
|---|---|
| ¿desde cuándo estoy apuntando todo? | Lo primero anotado en tu libro es del 2 de diciembre de 2025. Son 15 meses, contando este, que va a medias. |
| ¿cuántos ingresos he registrado en total? | En tu libro hay 75 ingresos anotados hasta hoy, desde el 2 de diciembre de 2025. |
| how much have I spent on coffee since I started? | Since your book starts, on December 1, 2025, through today, you spent C$5,682 on "Coffee", over 62 expenses. |

## Lo que falla, 12
- **Ocho quedan mudas:** «¿desde qué fecha hay datos en mi libro?», «¿cuánto tiempo llevo usando esta app?», «¿hace cuánto que empecé a apuntar?», «how long have I been using this app?», «what's the first entry I ever made?» y las de «desde que abrí el libro» y «desde que uso Faro».
- **Tres reciben otra cosa:** «muéstrame mi primera anotación» (los gastos de este mes, del motor) y «what day did I start recording my expenses?» (el primer gasto, no el primer día del libro; ahí es defendible, porque pregunta por gastos).
  La tercera es «what was the first thing I got paid for?»: el motor contesta como si preguntara por una cuenta pagada.
- **De esas doce, una no es fallo:** «how many weeks have I been keeping this book?» da «63 full weeks and 2 days», que es lo cierto. El juez busca «63 weeks» juntas y la deja a medias. No lo toco después de correr; queda en 24.

## Lo que salió mal
- **A las palabras selladas les faltaban «abrir el libro» y «desde que uso Faro».** Lo vi con el examen ya escrito y no las añadí: cuestan tres aciertos.

## Lo que hay que saber
- **Lo primero del libro no es cuándo empezó a usar la app:** si anotó cosas viejas, la fecha es la de la cosa. Por eso dice «lo primero anotado… es del». Pero «desde que empecé» también se responde con esa fecha.
- El examen y las palabras son de la misma mano.
- Los libros de prueba empiezan todos el 1 o el 2 de diciembre de 2025: la variedad de fechas es poca.

## Sigue
Lo que falta arriba, con palabras nuevas y examen nuevo.


## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Las filas y las charlas se miden con el atajo de `../ha-subido`: donde la pieza no contesta, no se repite la cuenta.
