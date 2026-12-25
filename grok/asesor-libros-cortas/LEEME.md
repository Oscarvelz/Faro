# Libros ciegos de preguntas cortas · Asesor de Faro

**Incumplimiento de formas.** Las formas no variaron de verdad de un libro a otro. Hay 4,913 textos distintos en 8,000; 196 textos están en los 8 libros; 500 núcleos distintos tras quitar preludio, coletilla y errores de dedo. El detalle está en `revision-v2/FORMAS.md`. No se hicieron libros nuevos.

Ocho libros de 1,000 preguntas. Total contado: 8,000. El arnés reproduce el turno de la caja en Node. No es la app viva.

## Juicio v2

La casa revisó el juicio sellado y pidió un juicio sucesor. No se volvió a correr ningún libro. No se editó el sello, ni las respuestas crudas, ni el juicio sellado. Las cuentas selladas siguen en `resultados/CUENTAS.md`. Las cuentas v2 están en `resultados-v2/CUENTAS.md`.

Qué cambió:
- La conversión sola, con una moneda o con dos, usa un solo criterio y va a sin adjudicar, subclase `solo_conversion`.
- «Salió» va a sin adjudicar. «Gasté» con la cuota metida sigue siendo falso por la ley 9.
- Las claves de queda de L1, L6 y L8 restan ahora la cuota ya pagada. Filas: 36, 31 y 34.
- El 0% de la moneda sin ingreso se quitó de la clave de porcentaje. Si el Asesor da el total en vez del porcentaje, es otra pregunta.
- «Saldo de X» contestado con lo que salió, y «cuánto tengo» contestado con lo apartado, pasan a otra pregunta cuando el dato es de otra cosa.
- «De la casa» queda sin adjudicar.

La primera vuelta dijo que se habían revisado 320 filas y los dudosos sin mover clases. Eso no fue una lectura real: el juicio se empujó un minuto después de las respuestas. La lectura de la muestra v2 está en `revision-v2/LECTURA-MUESTRA.md`: 2 desacuerdos de 320.

## Versión medida

- Fuente fijada: `989659f77575bfb1539ad0e1ddd5e8579149696b`, commit «1.3.1058».
- `main` fijado: `01625fb870d1d72bc5ab7c88c261aa12815be720`.
- Pesos `cabeza-*/pesos.json` de `main` y `public/cabeza-*/pesos.json` de la fuente: idénticos.
  - oído `01b797d89ae64c070ea01477b3d11e31e489deeae98046f18f355c77e3bacc35`
  - ciudadano `5bd3b5b42dafee9010ae553462e192fa8bb8dd31fe92eedd1e996d05df8ef9a4`
  - forma `8a28005060473cc441e3ca91a9c71bfcba151ab29a30b17bf579976ade65d75e`
  - familia segunda `8229641bb55ef61f3fba5356ddb614406074ad721bfd94645419d63ba256c681`
- Aunque `source` avance, esta corrida no cambia de versión.
- Commit del sello: `2523e4c3bb66be6b7881f3508c0893761f060668`.
- Commit de las respuestas crudas: `fb7028ec382758c02442314202b72d743f9720e4`.
- Commit del juicio y de este LEEME: `e4eb69444778ffd562e8025d2ceef40a08d27014`. El hash de cierre, si este renglón se vuelve a empujar, es el de ese empuje.

## Contaminación declarada

El encargo llegó con el método y con leyes citadas de segunda mano (9, 12, 15, 41, 43). Quien escribió el encargo leyó el LEEME del libro de 800 de `duet/asesor-libro-cortas-v1`. Esta mano leyó solo `correr.ts`, `instrumento-cabezas.diff` y `armar.ts` de esa rama, por la mecánica del arnés. No abrió preguntas, claves, respuestas, juicio, pronóstico ni LEEME de ese libro, ni otras ramas `duet/asesor-*`, ni `RELEASES.md`, ni `regla50*/`, ni `logico50/`.

En la fuente fijada sí se leyeron comentarios de `ask2.ts` que asientan fallos 2, 9, 12, 14, 15, 32 y 43. El fallo 15 está escrito como conflicto, no como ley cerrada.

## Cómo se construyó cada libro

Cada mundo está en `MUNDOS.md` y en `libros/L#/mundo.json`. El libro de Faro se arma con `arnes/mundo.py` y se comprobó con `isLedgerDeep` sin hacerle preguntas del libro contado. Las claves salen de `arnes/calculador.py`, que no importa el motor.

Formas escritas a mano por libro: L1 97, L2 82, L3 89, L4 79, L5 92, L6 86, L7 81, L8 95. El resto hasta 1,000 es combinación de voz, preludio y coletilla del propio libro. Cuentas por idioma, voz, tema, preludio y periodo: `libros/L#/stats.json` y `libros/resumen-formas.json`.

Textos que coinciden entre libros, tras normalizar: el máximo es 600 (L5 con L8). Pasa porque muchas preguntas cortas genéricas («¿Cuánto gasté este mes?») se repiten de un mundo a otro. Dentro de un libro no hay texto repetido.

Huecos a propósito, proporción declarada antes de correr y cifra real: L1 100/100, L2 146/120, L3 90/90, L4 196/180, L5 124/100, L6 108/80, L7 110/110, L8 90/90.

Lectura a mano de 50 por libro antes de sellar: `LECTURA-ANTES-DE-SELLAR.md`.

## Método

1. Mundos declarados y verificados.
2. Preguntas, claves y juez.
3. Ensayo en `ensayo/`, no contado. Las cabezas cargaron. El contador de votos no quedó en cero. El juez clasificó bien, falsos, mudos, a medias y huecos del juguete.
4. Pronóstico en `PRONOSTICO.md`.
5. Sello en `SELLO.txt`, commit `2523e4c3`, empujado antes de correr.
6. Cada libro corrió una sola vez. El arnés verifica el sello y se niega si algo cambió.
7. Respuestas crudas empujadas en `fb7028ec` antes de juzgar.
8. Juicio, revisión y este LEEME.

No hubo corrida anulada.

## Orden de la caja

Se comprobó `ask-box.tsx` de 1.3.1058. El orden sigue: entrega, relato/programa/orden si no es pregunta, seguimiento, `answerBankQuestion`, relato desnudo, acuse, orden de reserva. El arnés usa ese orden. La sesión es fresca y el libro es fresco por pregunta. «Hoy» sale del mundo. El idioma de la llamada es el de la pregunta.

## Pronóstico contra resultado (juez sellado)

| Libro | Bien pron. | Bien real | Falsos pron. | Falsos real |
|---|---:|---:|---:|---:|
| L1 | 380 | 413 | 280 | 197 |
| L2 | 420 | 398 | 240 | 111 |
| L3 | 400 | 434 | 260 | 166 |
| L4 | 360 | 309 | 220 | 116 |
| L5 | 340 | 200 | 300 | 186 |
| L6 | 330 | 383 | 310 | 222 |
| L7 | 350 | 396 | 270 | 148 |
| L8 | 320 | 144 | 320 | 383 |
| Total | 2900 | 2677 | 2200 | 1529 |

El pronóstico acertó el orden de magnitud de los bien, salvo L5 y L8, donde las dos monedas y la conversión tumbaron más filas. Los mudos reales (1,409) quedaron por encima del pronóstico (730): el dictado y el fragmento callan más de lo esperado. Los huecos reales coinciden con los puestos a propósito (964).

## Cuentas

Ver `resultados/CUENTAS.md`. Juez sellado: bien 2677, falsos 1529, mudos 1409, otra pregunta 115, a medias 1116, huecos 964, sin adjudicar 190. Tras la corrección de L3: bien 2695, falsos 1511.

## Patrones de falso más repetidos

1. **Cifra o moneda distinta** — 1205 filas. El Asesor da otra cifra, a menudo el total convertido o el total del periodo cuando la pregunta nombraba una fuente.
   - L2-0121 «a ver, cuánto vendí de pan este mes?» → «En este mes vendiste $475.35». Clave: $440.35 de pan; $475.35 junta el pan y los quequis.
   - L7-0111 «oye, cuánto cobré de costura este mes?» → «En este mes entraron C$4,179.36». Clave: C$3,630. La respuesta convierte también los $15 del arreglo.
   - L8-0091 «oye, cuánto vendí en córdobas este mes?» → «En este mes vendiste C$1,188.60». Clave: C$1,094. Suma la venta en dólares convertida.

2. **Negó lo que el libro tiene** — 85 filas.
   - L1-0107 «oye, cuanto se fue del tayer este mes» → «En el día de ayer (17 de noviembre) gastaste C$0». El mes sí tiene gasto.

3. **Trató la pregunta como relato u orden** — 83 filas, vía `relato`.
   - L4-0178 «perdón, decime qué gasté en estos días» → «Del gasto. ¿Lo asiento?»

4. **Porcentaje o cifra de porcentaje** — 156 filas. El Asesor no dio el porcentaje pedido o dio otra cifra.

## Votos por cabeza

Ciudadano no aparece en ningún `votos.json`: en estas corridas no se llamó, o no dejó rastro. Oído, forma y familia segunda sí.

| Libro | Oído llamadas / votos / abst. | Forma llamadas / votos / abst. | Familia llamadas / votos / abst. |
|---|---|---|---|
| L1 | 2898 / 1988 / 910 | 382 / 309 / 73 | 1988 / 1988 / 0 |
| L2 | 2884 / 1964 / 920 | 394 / 295 / 99 | 1964 / 1964 / 0 |
| L3 | 2907 / 1982 / 925 | 508 / 362 / 146 | 1978 / 1978 / 0 |
| L4 | 2831 / 1938 / 893 | 432 / 334 / 98 | 1948 / 1948 / 0 |
| L5 | 2873 / 1984 / 889 | 442 / 363 / 79 | 1984 / 1984 / 0 |
| L6 | 2865 / 1962 / 903 | 418 / 317 / 101 | 1970 / 1970 / 0 |
| L7 | 2901 / 1976 / 925 | 484 / 382 / 102 | 1972 / 1972 / 0 |
| L8 | 2898 / 1982 / 916 | 322 / 259 / 63 | 1982 / 1982 / 0 |

El detalle está en `libros/L#/votos.json`.

## Corrección

Una sola, declarada: 18 filas de L3, falsos → bien. La clave sellada no se editó. Ver `revision/correccion-L3-casa.json`.

## Lo que NO se probó

- La app viva, la pantalla, el dictado real y el oído ONNX de unos 236 MB. Esa mente no está en el repo y no se descargó. Sin ella, lo que el oído de la caja habría reescrito puede quedar mudo o torcido; los mudos de esta corrida pueden estar inflados o desinflados respecto de la app viva.
- Seguimientos, marco vivo, nombre del Asesor, modos Esencial y Ritmo, libro compartido.
- Preguntas de varios turnos.
- La cabeza ciudadano no dejó votos en estas corridas.
- No se midió la app compilada de `main` por dentro: el arnés corre la fuente fijada.

## Cómo reproducir

```bash
git fetch origin source
# la fuente no se copia a la rama
grok/asesor-libros-cortas/arnes/preparar-fuente.sh /ruta/al/repo
cd /tmp/faro-arnes-1058
node --import ./tools/ts-hook.mjs --experimental-strip-types \
  /ruta/al/repo/grok/asesor-libros-cortas/arnes/correr.mjs L1 contado
python3 /ruta/al/repo/grok/asesor-libros-cortas/arnes/juez.py L1
```

Los pesos se leen de `cabeza-*/pesos.json` de `main`.

## Archivos

- `MUNDOS.md`, `mundos/`, `libros/L#/`
- `arnes/` arnés, calculador, juez
- `SELLO.txt`, `PRONOSTICO.md`, `HUECOS-DE-LEY.md`
- `resultados/` juicio y cuentas
- `revision/` lectura y corrección
- `ensayo/` juguete no contado

Rama `grok/asesor-libros-cortas-v1`. Sin PR. Sin fusión. No se tocó ningún archivo existente del repositorio.
