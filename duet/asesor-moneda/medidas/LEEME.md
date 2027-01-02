# Las dos medidas que pidió la casa: el tiempo y los votos

Commits nuevos sobre e5c5208, en la misma rama. **No cambian ni una línea de `src/`**: lo que la casa juzgó sigue igual.
Motor medido: el de e5c5208. «Antes» es el mismo motor con la segunda vuelta apagada, no otra versión.

## Veredicto

- **Tiempo: medido en esta máquina, falta tu teléfono.** 1.77 veces, de 1.72 a 1.80 en cinco corridas.
- **Votos: salió mal.** La segunda vuelta cuenta de más: OÍDO +77 % y FAMILIA +74 % en los siete libros con dos monedas. Ninguna respuesta cambia por eso; lo que se infla es el contador.
- **Propuesta, sin aplicar:** `propuesta-un-voto.patch` deja los votos de más en 0 y no cambia ninguna de las 10,639 salidas de mis corridas. Espera la palabra de Oscar.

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

**No hay medida de teléfono todavía, ni una aproximación.** Frenar esta CPU solo multiplicaría los milisegundos por el freno que yo eligiera, así que no lo hice.
`telefono/index.html` corre la misma medida (`mide.mjs`) dentro de Chrome, con el mismo motor y el libro inventado. Es otra página: no abre Faro ni puede leer sus datos. No lleva las cabezas, que aquí no movieron la razón.

1. Abrir la página en el Chrome del Android, tocar **Medir** y dejar la pantalla encendida unos dos minutos.
2. Tocar **Copiar** y pegar el resultado en el chat.

La casa puede armarla desde el clon: `node duet/asesor-moneda/medidas/telefono/arma.mjs` (usa el esbuild de la app, o `ESBUILD=ruta`) escribe `telefono/motor.js`, y luego se abre `index.html`.
La probé en un navegador simulado (jsdom), donde corrió entera y dio 1.73. No la abrí en un navegador de verdad.

## 2. Votos

`node duet/asesor-moneda/medidas/votos.mjs --cada 8`. Carga las cuatro cabezas y los dos oídos de `public/`, que cargaron sin tropiezo. La mente descargable no corre aquí y no es una de las cuatro.

**Libros con dos monedas de las pruebas anteriores** (1 dos veces, 2, 3, 5, superficie y adversario). Llamadas a cada cabeza:

| cabeza | 857ca86 | e5c5208 | de más | con la propuesta |
|---|---:|---:|---:|---:|
| OÍDO | 4,941 | 8,756 | **+77 %** | 4,941 |
| FORMA | 1,179 | 1,267 | +7 % | 1,179 |
| FAMILIA | 6,480 | 11,256 | **+74 %** | 6,480 |
| CIUDADANO | 1 | 1 | 0 | 1 |

En los libros 4, conversaciones y mezclado, 0 de más.
**Frases de los bancos de la casa** (una de cada 8, 644 turnos, libro de prueba): OÍDO 653 → 1,049, FORMA 139 → 140, FAMILIA 655 → 1,050, CIUDADANO 0. Con todo en una sola moneda: 3 llamadas de más en OÍDO y 3 en FAMILIA, por frases que nombran la otra.
El voto que viaja en la respuesta servida (`sombraFamilia`) es el mismo en los 644 turnos.

### La causa y la propuesta

La segunda vuelta vuelve a preguntar a las cabezas lo mismo. Las cabezas leen el texto y los nombres del libro, nunca la tasa, así que votarían igual.
La propuesta les presta en la segunda vuelta el voto de la primera: 23 líneas más y 12 menos en `ask2.ts`. Medida en una copia:

- Votos de más: 0 en las cuatro cabezas, en los 11 libros y en los 644 turnos de los bancos.
- Salidas que cambian: 0 de 10,639.
- Pruebas de la casa: 5,215 bien y 36 mal, las mismas; las propias, 36 de 36.
- Tiempo: 1.73 veces con cabezas (1.67 a 1.74, 3 corridas). No lo arregla, porque lo caro no son las cabezas.

Se aplica con `git apply duet/asesor-moneda/medidas/propuesta-un-voto.patch`.

## Pronóstico contra resultado (`PRONOSTICO.md`, commit a140600, antes de medir)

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

## Dos cosas para integrar

- **Cinco puertas de ley 41 viajan en e5c5208**, no en 857ca86: una cosa entre dos meses, la diferencia y el «cuántas veces» entre dos cosas, «¿es el doble?», el segundo o tercer gasto, y lo que costó el mes en «¿cuánto debería ganar?». Mientras la calculada espere, esas cinco siguen dando lo anotado solo convertido.
- **Los conteos del libro 2 de la otra sesión no son míos ni de esta rama.** Falsos 128 a 58 y bien 497 a 567 salen de `INFORME-11.md`, dentro de `faro-asesor-libro2-personas-nuevas-viva-y-cura-2027-01-02.zip`: 1,000 preguntas nuevas, la 1.3.1186 contra 857ca86, con su propio juez.
  Los de esta rama son otros: 113 a 32 y 665 a 747 con las preguntas viejas del libro 2 (`../LEEME.md`), y 58 a 58 y 567 a 593 al pasar de 857ca86 a e5c5208 con las preguntas de esa sesión (`../calculadas/LEEME.md`).

## Lo que no verifiqué

Un teléfono, la página en un navegador real, la app en pantalla y la mente descargable. La casa no ha repetido ninguna de estas medidas.
