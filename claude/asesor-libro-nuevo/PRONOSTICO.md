# Pronóstico · escrito antes de leer los mecanismos y antes de correr

Versión que se mide: **main 1.3.1060**, fuente `60f16436b3d89f09764f7c657be8f88301a8773d`.
Escrito el 2026-12-25 hacia las 05:10 UTC. Este archivo se empuja solo, sin libro ni claves, para que la hora del remoto lo pruebe. No se edita después: lo que cambie va al LEEME.

## Qué NO es a ciegas (se declara aquí, no al final)

Del libro ×12 (sobre la 1.3.1059) ya conozco: el camino entero de `ask()` en la caja, el texto de la confirmación de la libreta, los tipos de `relato.ts`, el encabezado de `ask2.ts` (el marco del seguimiento: «period1» y «compare2», las pocas llamadas a la cabeza CIUDADANO) y unas 95,000 respuestas del motor. Por eso:
- **T1 (cadenas)**: a medias ciego. Sé que hay un marco de un solo paso y un hilo; no he leído cómo hereda.
- **T4 (oído)**: sé que en la caja el oído es una mente ONNX de 236 MB que se baja con sesión y que solo se consulta cuando el motor calla.
- **T6 (dos actos y una pregunta)**: sé que un turno pasa primero por la puerta de pregunta y que, si es pregunta, el relato no se intenta.
- **T2, T3, T5, T7 y T8**: a ciegas. No he leído cómo se comparte un libro, qué cambian Esencial y Ritmo, cómo se responde el futuro, el borde de año ni los libros archivados.
- No he abierto RELEASES, curas, ni el diff entre 1.3.1059 y 1.3.1060.

## Pronóstico por territorio (porcentaje de sus filas)

| | territorio | bien | falso | mudo | a medias | otra pregunta |
|---|---|---:|---:|---:|---:|---:|
| T1 | cadenas largas de lectura | 35–55 | 15–30 | 8–22 | 2–8 | 8–20 |
| T2 | libro compartido | 15–35 | 10–25 | 25–45 | 0–8 | 10–30 |
| T3 | modos Esencial y Ritmo | 55–75 | 6–16 | 5–15 | 2–10 | 4–14 |
| T4 | dictado con el oído | no sé si podré correrlo | | | | |
| T5 | futuro y planes | 15–35 | 15–35 | 20–40 | 2–10 | 10–25 |
| T6 | dos actos y una pregunta | 0–10 | 15–35 | 2–15 | 40–70 | 3–15 |
| T7 | tiempo relativo cruzando mes y año | 35–55 | 18–35 | 8–22 | 1–8 | 8–20 |
| T8 | segundo libro y archivados | 5–20 | 25–50 | 15–35 | 0–5 | 15–40 |

T4: apuesto a que el archivo del oído no será alcanzable desde aquí. Si lo es, recupera del 10 al 30 % de los mudos y mete del 1 al 5 % de falsos nuevos.

## Especies que espero encontrar (apuestas, con probabilidad)

1. **La corrección que resetea** (70 %): «no, digo en noviembre» corrige el periodo pero pierde el filtro que venía de antes.
2. **El hilo que revive** (50 %): tras cambiar de tema y volver con «¿y el mes pasado?», contesta sobre el tema viejo o sobre el penúltimo.
3. **La pregunta que se traga los actos** (80 %): «gasté 200 en gasolina y 90 en café, ¿cuánto me queda?» contesta o asienta una cosa y no dice que dejó la otra.
4. **La cifra que ignora lo recién dictado** (60 %): contesta «te quedan X» sin avisar que X no incluye los dos gastos del mismo turno.
5. **El otro libro contestado con este** (75 %): «¿cuánto gasté en el libro de la tienda?» sirve la cifra del libro abierto.
6. **El futuro contestado en pasado** (65 %): «¿cuánto voy a gastar el mes que viene?» sirve lo gastado este mes sin decirlo.
7. **El enero sin año pasado** (45 %): en enero, «el mes pasado», «en noviembre» o «hace dos meses» caen en el año en curso, vacío.
8. **La persona del otro** (55 %): «¿cuánto gastó mi esposa?» en libro compartido sirve el total de los dos, o busca un gasto en «esposa».
9. **La promesa que el modo no cumple** (40 %): en Esencial o Ritmo la respuesta manda a una puerta que ese modo no tiene.
10. **La misma pregunta, dos cifras según el modo** (30 %).
