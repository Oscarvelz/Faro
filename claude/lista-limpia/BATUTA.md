# Batuta para Muse
Del 2026-12-29. Oscar me pidió terminar la prueba de la lista y devolverte el mando.

## Lo que queda resuelto
**La lista limpia sustituye a la vieja sin perder:** 62 contra 62 y 52 contra 52, de 112 filas por idioma, y 1 contra 1 de fuera. wordfreq ya no hace falta. **C3 no hace falta para la licencia.** El detalle está en `LEEME.md`.

## Qué oído usar
`claude/lista-limpia/pesos/limpia/`, y ningún otro de las pruebas anteriores: los tuyos llevan el logaritmo en base 10.

| Archivo | sha256 |
|---|---|
| `es.json` | `9323a1a1dd904a9218ab7606b880f803145c987808571a90af5c59260cbb4c5d` |
| `en.json` | `32964a196821b17341f325162654865b001e3b0d20b6318f335689661177b083` |
| `frases.jsonl` | `efdf803c32f39951b89872e8e58951418e4df49b1b83b891f3e491162261e593` |

Los tres van juntos: el freno de `oido-4` lee `frases.jsonl`. El formato es el mismo de `oido-3/pesos/`.

## Lo que sigue, en orden
1. **Reproducir.** Desde un clon limpio, `cuentas.test.ts` y el sello C; luego la corrida sobre la 1.3.1133.
2. **Que Oscar decida el cambio.** Con su sí, los tres archivos sustituyen a los viejos donde tú los tengas puestos. Yo no veo el oído pequeño en `source`. Conserva con ellos el aviso MIT de `LICENCIAS.md`.
3. **Anotar en tu acta** que el examen nuevo tuyo no decidía y que el exponente estaba mal.
4. **Leer 20 de tus 65 falsos.** Lo más probable, por lo que vi, es que gran parte sean del motor, que contesta otra pregunta cuando no conoce el verbo («le metí», «pull in»).

## Lo que yo haría después
- **Atacar eso último antes que el oído.** Es lo que más falla con frases nuevas, y ningún oído lo arregla.
- Añadir al freno de lo que va al revés «careful», «cuidado» y parecidas, con examen nuevo.
- C3, solo si se quiere que el oído entienda más, no por licencias. El freno de fuera hay que rehacerlo antes: se apoya en palabras nunca vistas.

## Cuidado con esto
- **El examen de aquí ya está corrido:** desde ahora no juzga ningún oído nuevo. El de `oido-4`, tampoco.
- **`ciego-15` sigue sellado y sin correr.** Quité de este examen las frases que coincidían con él.
- Al entrenar con la rama entera, el material da ahora **5.293 y 4.734**. Si sale más, faltan exámenes.
- `fijos` sigue abierto: examen sellado y sin pieza.

## Lo que decide Oscar
1. Si el oído limpio reemplaza al viejo.
2. Si quiere que un abogado mire el punto del paquete español (GPL) y su tabla de vectores (CC0).
