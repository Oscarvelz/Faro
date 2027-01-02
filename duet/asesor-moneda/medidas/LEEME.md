# Las dos medidas que pidió la casa, y el arreglo de los votos

Commits nuevos sobre e5c5208, en la misma rama. Uno solo toca `src/`: efe063e, el arreglo de los votos, que Oscar aprobó el 2 de enero de 2027 («Sí, aplícalo»).
Las secciones 1 y 2 miden el motor de e5c5208, antes del arreglo; la 3, el de efe063e. «Antes» es el mismo motor con la segunda vuelta apagada, no otra versión.

## Veredicto

- **Tiempo: medido en las dos partes.** En esta máquina, 1.77 veces, de 1.72 a 1.80 en cinco corridas. En el teléfono de Oscar, 1.68 veces (88 a 147 ms), en una sola corrida y sin las cabezas.
- **Votos: salió mal en e5c5208, y está arreglado en efe063e.** La segunda vuelta contaba de más: OÍDO +77 % y FAMILIA +74 % en los siete libros con dos monedas. Ninguna respuesta cambiaba por eso; lo que se inflaba era el contador.
- **Con el arreglo puesto:** 0 votos de más en las cuatro cabezas y 0 salidas distintas de 10,639.

## 1. Tiempo

`node duet/asesor-moneda/medidas/tiempo.mjs` (con `--cabezas`, carga los pesos de `public/`). Corre en cualquier clon, sin instalar nada, con node 22. Tarda unos 5 minutos.
Son 15 frases de la casa en español e inglés sobre `libro-prueba.ts`, 6 vueltas cada una, alternando cuál va primero, en 5 procesos nuevos. Cada número es el promedio de las medianas por frase; al lado, la corrida más baja y la más alta.

| | antes | después | razón |
|---|---:|---:|---:|
| Dos monedas, sin cabezas | 102 ms (98 a 127) | 181 ms (173 a 225) | **1.77** (1.72 a 1.80) |
| Dos monedas, con cabezas | 105 ms (100 a 114) | 185 ms (174 a 203) | **1.77** (1.71 a 1.78) |
| Una moneda, sin cabezas | 112 ms (98 a 132) | 115 ms (99 a 133) | 1.01 (1.00 a 1.03) |
| Una moneda, con cabezas | 112 ms (103 a 120) | 112 ms (104 a 121) | 1.00 (0.98 a 1.05) |

La frase más lenta con el aviso: 248 ms. El «119 a 202 ms» del informe anterior salió de un guion suelto con 9 frases que no guardé; este lo reemplaza.
Se mide la respuesta del motor, no el dibujo en la pantalla ni la primera respuesta en frío.

### En un teléfono

Oscar la corrió en su teléfono el 2 de enero de 2027 y pegó este resultado en el chat. Va textual:

> Faro, tiempo del Asesor en el teléfono. Dos monedas: 88 ms → 147 ms, 1,68 veces; la más lenta 202 ms. Una moneda: 130 ms → 131 ms, 1,01 veces. Linux; Android 10; K; wv; Chrome 159; 8 núcleos.

Cómo leerlo:

- **Es una sola corrida**, con 4 vueltas por frase en dos monedas y 2 en una. No hay dispersión entre corridas: no sé cuánto cambiaría al repetirla.
- **Sin las cabezas.** La página no las lleva.
- **Corrió en una vista web dentro de una app** («wv»), no en Chrome abierto aparte.
- **«Android 10; K» es el texto genérico que da Chrome.** No dice ni la versión ni el modelo del teléfono, así que aquí no se afirman.
- **Las dos filas no se comparan entre sí en milisegundos.** El libro de una moneda se mide después del otro, y salió más lento (130 contra 88 ms) sin que yo sepa por qué. La razón sí se sostiene, porque cada frase se mide con y sin aviso por turnos.
- **No hubo pronóstico para el teléfono.** El de `PRONOSTICO.md` era para esta máquina.

`telefono/index.html` corre la misma medida (`mide.mjs`) dentro del navegador, con el mismo motor y el libro inventado. Es otra página: no abre Faro ni puede leer sus datos. No lleva las cabezas, que aquí no movieron la razón.

Para repetirla:

1. Abrir la página en el Chrome del Android, tocar **Medir** y dejar la pantalla encendida unos dos minutos.
2. Tocar **Copiar** y pegar el resultado en el chat.

La casa puede armarla desde el clon: `node duet/asesor-moneda/medidas/telefono/arma.mjs` (usa el esbuild de la app, o `ESBUILD=ruta`) escribe `telefono/motor.js`, y luego se abre `index.html`.
La probé en un navegador simulado (jsdom), donde corrió entera y dio 1.73. Yo no la abrí en un navegador de verdad; la corrida de Oscar es la única.

## 2. Votos

`node duet/asesor-moneda/medidas/votos.mjs --cada 8`. Carga las cuatro cabezas y los dos oídos de `public/`, que cargaron sin tropiezo. La mente descargable no corre aquí y no es una de las cuatro.

**Libros con dos monedas de las pruebas anteriores** (1 dos veces, 2, 3, 5, superficie y adversario). Llamadas a cada cabeza:

| cabeza | 857ca86 | e5c5208 | de más | efe063e |
|---|---:|---:|---:|---:|
| OÍDO | 4,941 | 8,756 | **+77 %** | 4,941 |
| FORMA | 1,179 | 1,267 | +7 % | 1,179 |
| FAMILIA | 6,480 | 11,256 | **+74 %** | 6,480 |
| CIUDADANO | 1 | 1 | 0 | 1 |

En los libros 4, conversaciones y mezclado, 0 de más.
**Frases de los bancos de la casa** (una de cada 8, 644 turnos, libro de prueba): OÍDO 653 → 1,049, FORMA 139 → 140, FAMILIA 655 → 1,050, CIUDADANO 0. Con todo en una sola moneda: 3 llamadas de más en OÍDO y 3 en FAMILIA, por frases que nombran la otra.
El voto que viaja en la respuesta servida (`sombraFamilia`) es el mismo en los 644 turnos.

## 3. El arreglo: un voto por pregunta (efe063e)

La segunda vuelta volvía a preguntar a las cabezas lo mismo. Las cabezas leen el texto y los nombres del libro, nunca la tasa, así que votarían igual.
Ahora la segunda vuelta toma prestado el voto de la primera: 23 líneas más y 12 menos en `ask2.ts`. El préstamo se borra al empezar cada pregunta.

Medido con el commit ya puesto, en un clon limpio, contra e5c5208:

- **Votos de más:** 0 en las cuatro cabezas, en los 11 libros y en los 644 turnos de los bancos. OÍDO, FORMA, FAMILIA y CIUDADANO vuelven a las cuentas de 857ca86 libro por libro.
- **Salidas que cambian:** 0 de 10,639 en los libros, y 0 en las frases selladas de las calculadas (12 corridas). Juicios que cambian: 0.
- **Pruebas de la casa:** 5,215 bien y 36 mal, las mismas por nombre. Propias: 36 de 36.
- **Bancos de la casa:** 2,348 bien de 2,569, los mismos fila por fila. Veinte bancos no corren en mi clon, ni antes ni después.
- **Tiempo, dos monedas:** 1.75 veces sin cabezas (1.72 a 1.76) y 1.73 con ellas (1.73 a 1.76), 5 corridas cada una; 135 a 233 ms y 135 a 235 ms. La máquina iba más lenta que en la sección 1, así que se compara la razón y no los milisegundos. No lo arregla, porque lo caro no son las cabezas.
- **Tiempo, una moneda:** 1.00 sin cabezas (0.99 a 1.01) y 1.00 con ellas (1.00 a 1.01).

Apagarlo es revertir efe063e: ningún otro commit toca `src/` después de e5c5208.

## 4. Con qué se junta

- **Con `duet/asesor-queda-v1` (f15e63f):** junta sin choques. Con las dos juntas, las pruebas de la casa dan 5,215 bien y 36 mal, las mismas por nombre; las propias de las tres piezas, 45 de 45; votos de más, 0 en los 644 turnos de los bancos. No corrí los libros con las dos juntas.
- **Con `duet/central-queda-v1` (b59916b), que corrige a f15e63f:** junta sin choques. Las pruebas de la casa dan 5,204 bien y 47 mal, las mismas por nombre que b59916b sola; las propias de las cuatro piezas, 51 de 51; votos de más, 0 en 258 turnos. No corrí los libros.
- **Con la 1.3.1188 (`source` en 22a7380):** la casa ya integró ahí la moneda asentada, con el mismo `ask2.ts` de 857ca86. Juntar la rama entera choca, porque la asentada llegaría dos veces. La pieza calculada sola entra limpia así:
  `git diff 857ca86 efe063e -- src | git apply --index`
  Comprobado en un clon: 5,220 bien y 31 mal en las pruebas de la casa, las mismas por nombre que la 1.3.1188 sola; las propias, 36 de 36. No corrí ahí los libros ni los bancos.

## Pronóstico contra resultado (`PRONOSTICO.md`, commit a140600, antes de medir e5c5208)

| medida | pronóstico (banda) | resultado | |
|---|---|---:|---|
| Razón, dos monedas, sin / con cabezas | 1.7 (1.5–2.0) | 1.77 / 1.77 | dentro |
| Razón, una moneda | 1.00 (0.95–1.06) | 1.01 / 1.00 | dentro |
| ms antes / después | 120 (80–170) / 200 (130–290) | 102 / 181 | dentro |
| Diferencia entre corridas | 0.15 (0–0.4) | 0.08 | dentro |
| OÍDO de más, libros / bancos | +50 % (20–90) | +77 % / +61 % | dentro |
| FORMA de más, libros / bancos | +30 % (5–70) | +7 % / **+1 %** | **fallé en los bancos** |
| FAMILIA de más, libros / bancos | +65 % (45–90) | +74 % / +60 % | dentro |
| CIUDADANO: llamadas | 0 | **1, antes y después** | **fallé**, ninguna de más |
| Voto servido que cambia | 0 | 0 | dentro |
| Una moneda, de más | 0 (0–5 %) | 0.5 % | dentro |

Del arreglo (`PRONOSTICO.md`, tercera parte; no era ciego, ya lo había medido en una copia):

| medida | pronóstico (banda) | resultado | |
|---|---|---:|---|
| Votos de más, cada cabeza | 0 | 0 | dentro |
| Salidas que cambian | 0 | 0 | dentro |
| Filas de los bancos que cambian | 0 | 0 | dentro |
| Pruebas de la casa / propias | las mismas / 36 de 36 | las mismas / 36 de 36 | dentro |
| Tiempo, dos monedas, sin / con cabezas | 1.7 (1.5–1.9) | 1.75 / 1.73 | dentro |
| Tiempo, una moneda, sin / con cabezas | 1.00 (0.95–1.06) | 1.00 / 1.00 | dentro |
| Choques con `duet/asesor-queda-v1` | 0 | 0 | dentro |

## Qué trae la pieza calculada sola, desde 857ca86

- **8 commits:** 007b0af, e5c5208, a140600, 2767dc5, 38cd074, efe063e, ca34f88 y el último, que solo cambia este informe.
- **Archivos de `src/` que ya existían: 2.** `ask2.ts` y `moneda-asentada.ts`. Nuevos: 2, `moneda-calculada.ts` y su prueba.
- **Fuera de `src/`:** solo la carpeta `duet/asesor-moneda/`.

## Dos cosas para integrar

- **Cinco puertas de ley 41 viajan en e5c5208**, no en 857ca86: una cosa entre dos meses, la diferencia y el «cuántas veces» entre dos cosas, «¿es el doble?», el segundo o tercer gasto, y lo que costó el mes en «¿cuánto debería ganar?». Mientras la calculada espere, esas cinco siguen dando lo anotado solo convertido.
- **Los conteos del libro 2 de la otra sesión no son míos ni de esta rama.** Falsos 128 a 58 y bien 497 a 567 salen de `INFORME-11.md`, dentro de `faro-asesor-libro2-personas-nuevas-viva-y-cura-2027-01-02.zip`: 1,000 preguntas nuevas, la 1.3.1186 contra 857ca86, con su propio juez.
  Los de esta rama son otros: 113 a 32 y 665 a 747 con las preguntas viejas del libro 2 (`../LEEME.md`), y 58 a 58 y 567 a 593 al pasar de 857ca86 a e5c5208 con las preguntas de esa sesión (`../calculadas/LEEME.md`).

## Lo que no verifiqué

El teléfono con el arreglo puesto o con las cabezas cargadas, una segunda corrida en él, Chrome abierto aparte, la app en pantalla y la mente descargable. La casa no ha repetido ninguna de estas medidas.
