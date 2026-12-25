# El oído ONNX en el circuito · pronóstico, diseño y reglas, sellados antes de oír ninguna frase

Paquete `oido-afinado4-1-telefono.zip`, que Oscar dio por Drive. El modelo unido da sha256 `a90e611078f8820d4ffe24ef084910ed9d7dc56b0c2d3e4575efaf6252053530`, el mismo que dice su LEEME; `decidir.ts` es idéntico al de la app. El modelo **no se sube al repo**: es privado y pesa 245 MB.

## No es a ciegas
Antes de escribir esto leí `oir`, `decidir`, `mapa`, el cableado de `ask-box.tsx`, el LEEME del paquete y la lista de preguntas canónicas. También conozco los mudos de los dos libros. No he oído ninguna frase.

## Cómo entra (leído en el código)
Solo si el motor calla (`unknown`), y ni es acuse ni orden de reserva. Oye la frase sin muletillas y decide:
- **ÚNICA** (6 familias): hace sola la **pregunta canónica** de la familia y enseña «Entendí: …».
- **TARJETAS** (hasta 3): enseña las canónicas para que la persona toque una.
- **NO ENTENDÍ**: sigue mudo.

En ningún caso contesta la frase de la persona: contesta la canónica, con el mes, el concepto y los montos que esa traiga.

## Pronóstico
El de `PRONOSTICO.md` (T4) decía: recupera del 10 al 30 % de los mudos y mete del 1 al 5 % de falsos nuevos. Ahora, sabiendo lo de arriba, digo (en % de los turnos callados):

| | ÚNICA | TARJETAS | NO ENTENDÍ | contesta bien solo | alguna tarjeta sirve |
|---|---:|---:|---:|---:|---:|
| este libro (370) | 2–20 | 45–80 | 10–45 | 0–3 | 0–10 |
| ×12 (9,696) | 2–12 | 60–85 | 8–30 | 0–3 | 5–20 |

## Reglas
- Se corren otra vez todos los turnos del libro (y del ×12, las sesiones con algún turno callado) con el oído puesto. Una ÚNICA cambia el hilo y puede mover los turnos siguientes; esos también se rejuzgan. Las tarjetas no se tocan: el hilo sigue como estaba.
- **ÚNICA** se juzga con la clave de la fila y el mismo juez. Si no sale bien:
  - calculadora, conversor, contrafactual: la cifra sale de un ejemplo que la persona no dijo → **falso**;
  - acciones: el envío a mamá que nadie pidió → **falso**;
  - faro-mismo, promedio: **otra pregunta**.
- **TARJETAS** → **pregunta de vuelta**. Aparte se toca cada tarjeta en una copia de la sesión: *sirve* si alguna respuesta sale bien con la clave.
- Solo puede salir bien, o servir, una canónica que pregunte lo mismo que la fila (tabla `IGUAL` del juez). El piloto enseñó por qué: «¿dónde anoto un préstamo?» → «¿Dónde veo mis recompensas?» pasaba por buena porque la respuesta nombra «Debo».
- **NO ENTENDÍ**, o familias sin puente: se queda la clase que tenía.
- Un «a ver» que recibe una ÚNICA: otra pregunta o falso, según la familia; nunca bien.
- Los huecos N1 siguen siendo hueco, con lo que hizo el oído anotado aparte.
- El modelo corre en Node con un hilo. Se comprueba contra el WASM que trae la app en `public/oido/`, sobre los mudos del piloto.

## Examen del juez del oído
Las 55 filas calladas del piloto, leídas a mano una por una: 44 reciben tarjetas (42 pasan a pregunta de vuelta y 2 siguen en hueco), 3 una ÚNICA (las tres «¿dónde anoto un préstamo?» → recompensas: otra pregunta) y 8 siguen mudas. Solo sirve una tarjeta en dos: «¿qué me espera en enero?» y «¿qué viene el próximo mes?», con la agenda. El juez da eso mismo, y no cambia ninguna otra fila.

Node contra el WASM de la app: misma familia en 46 de 46 textos y probabilidades iguales hasta la tercera cifra.
