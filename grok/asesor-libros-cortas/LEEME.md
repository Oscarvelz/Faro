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

## Pronóstico contra resultado

| Libro | Bien pron. | Bien sellado | Falsos pron. | Falsos sellado | Bien v4 | Falsos v4 |
|---|---:|---:|---:|---:|---:|---:|
| L1 | 380 | 413 | 280 | 197 | 404 | 42 |
| L2 | 420 | 398 | 240 | 111 | 398 | 15 |
| L3 | 400 | 434 | 260 | 166 | 407 | 33 |
| L4 | 360 | 309 | 220 | 116 | 354 | 22 |
| L5 | 340 | 200 | 300 | 186 | 200 | 39 |
| L6 | 330 | 383 | 310 | 222 | 383 | 61 |
| L7 | 350 | 396 | 270 | 148 | 355 | 11 |
| L8 | 320 | 144 | 320 | 383 | 144 | 121 |
| Total | 2900 | 2677 | 2200 | 1529 | 2645 | 344 |

El pronóstico acertó el orden de magnitud de los bien sellados, salvo L5 y L8, donde las dos monedas y la conversión tumbaron más filas. Los mudos sellados (1,409) quedaron por encima del pronóstico (730): el dictado y el fragmento callan más de lo esperado.

La v4 no se compara limpia con el pronóstico: 1,973 filas quedaron apartadas en sin adjudicar. El pronóstico no apartaba esas filas. Los bien no cambian de la v3 a la v4.

## Cuentas

Ver `resultados/CUENTAS.md`. Juez sellado: bien 2677, falsos 1529, mudos 1409, otra pregunta 115, a medias 1116, huecos 964, sin adjudicar 190. Tras la corrección de L3: bien 2695, falsos 1511.

## Patrones de falso de la v4

Total de falsos v4: 344. La casa esperaba 347 y cuota metida 82. El resumen del mes aparece en 22 filas, no en 19. Las 3 de más son L1-0131, L1-0132 y L1-0133: «tell me how much did the shop spend this month» → «In this month: C$9,782.49 came in and C$18,775 went out». La regla las manda a sin adjudicar, hueco «salió». Si esas 3 se quedaran en falsos, la cuota sería 82 y los falsos 347.

1. **Cuota metida en el gasto** — 79 filas. L1 21, L6 22, L8 36.
   - L1 «el gasto este mes» → «Este mes: gastaste C$18,775». La cuota de C$4,200 va dentro.

2. **Trató la pregunta como relato u orden** — 92 filas. L1 3, L2 15, L3 8, L4 22, L5 5, L6 19, L7 11, L8 9.
   - L4-0178 «perdón, decime qué gasté en estos días» → «Del gasto. ¿Lo asiento?»

3. **Negó una cuenta que sí está** — 89 filas. L1 18, L3 22, L5 10, L6 20, L8 19. Entran las 16 de «The X account is not in your book».
   - L3 «how much is in Dolares Guardados?» → «The Dolares Guardados account is not in your book».

4. **Periodo** — 57 filas. L3 3, L5 6, L8 48. «mach», dedo de «much», lo leyó como marzo.
   - L8 «oye, how mach did the stall spentt this month» → «March 2026: you spent C$4,124.46».

5. **Negó lo que el libro tiene** — 18 filas. L5 9, L8 9.
   - L8 «de cuánto es la cuota de Prestamo del Puesto?» → «La cuota no vive en tu libro».

6. **C$0 en remesas** — 9 filas, L5. Quino mandó $220.
   - L5 «how much came in from Remesa de Hermano Quino this month?» → «C$0 came in this month under remittances».

## La misma pregunta, dos cifras

En L8, «¿Cuánto gasté este mes?» → «En este mes gastaste C$4,124.46» y aparta la cuota de C$5,493.65. «el gasto este mes» → «Este mes: gastaste C$9,618.11», con la cuota dentro. El par limpio, sin nombre de oficio:

- L1. «¿Cuánto gasté este mes?» → C$14,575, y aparta la cuota de C$4,200. «el gasto este mes» → C$18,775, con Creditos C$4,200 dentro.
- L6. «¿Cuánto gasté este mes?» → $553.83, y aparta la cuota de $95. «el gasto este mes» → $648.83, con Creditos $95 dentro.
- L8. «¿Cuánto gasté este mes?» → C$4,124.46, y aparta la cuota de C$5,493.65. «el gasto este mes» → C$9,618.11, con Creditos C$5,493.65 dentro.

## Clave de «tengo» en L7

La clave v2 de L7 sumaba dos veces los C$600 apartados el 9 de julio: una en los C$1,200 de ahorro y otra en la resta del mes. La clave correcta es C$1,030 + $15. Convertida da C$1,579.36, lo que dijo el Asesor. `libros/L7/claves-v4.json` corrige las 37 claves `tengo` de L7. Las claves v2 no se tocaron.

L2 y L4 tampoco tienen cuentas. En los dos el ahorro es cero y lo apartado del mes es cero, así que el doble conteo es cero. La clave de «tengo» de L2 sigue en $87.85 y la de L4 en C$2,405 + $12.

## Coletilla pegada

22 filas. L3 9, L5 4, L7 9. La coletilla cambió la pregunta y la clave la ignoró. Ejemplo: «how much did I spend this month de la tela» → C$380 en Tela y hilo. Es defecto del libro. No es hueco de ley.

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

## Cronología

1. **Sellado.** `SELLO.txt` en `2523e4c3`, antes de correr. Juicio sellado en `resultados/`. Después de las respuestas hubo una corrección de 18 filas de L3, falsos → bien, sin editar la clave sellada. Ver `revision/correccion-L3-casa.json`.
2. **v2.** La casa revisó el juicio sellado. Juicio sucesor en `resultados-v2/`, sello `SELLO-v2.txt`, commit `ec7e8328`. No se volvió a correr.
3. **v3.** Juicio en `resultados-v3/`, juez `arnes/juez_v3.py`, sello `SELLO-v3.txt`, commit `74121c56`. No se volvió a correr.
4. **v4.** Esta ronda. Juicio en `resultados-v4/`, juez `arnes/juez_v4.py`, sello `SELLO-v4.txt`. Clave sucesora `libros/L7/claves-v4.json`. No se volvió a correr. No se tocaron claves v2, respuestas ni juicios ya empujados.

**Archivo sellado tocado.** `HUECOS-DE-LEY.md` está en `SELLO.txt`. La revisión v2 pidió actualizarlo sin ver que estaba sellado, y el hash dejó de cuadrar. Se restauró byte a byte desde `2523e4c3`. La lista actual está en `HUECOS-DE-LEY-v2.md`.

`sha256sum -c SELLO.txt`, corrido desde esta carpeta:

```
HUECOS-DE-LEY.md: OK
LECTURA-ANTES-DE-SELLAR.md: OK
MUNDOS.md: OK
PRONOSTICO.md: OK
arnes/__pycache__/calculador.cpython-312.pyc: OK
arnes/__pycache__/generar.cpython-312.pyc: OK
arnes/__pycache__/mundo.cpython-312.pyc: OK
arnes/calculador.py: OK
arnes/correr.mjs: OK
arnes/generar.py: OK
arnes/juez.py: OK
arnes/mundo.py: OK
arnes/preparar-fuente.sh: OK
arnes/verificar.py: OK
ensayo/claves.json: OK
ensayo/libro.json: OK
ensayo/mundo.json: OK
ensayo/preguntas.json: OK
libros/L1/claves.json: OK
libros/L1/libro.json: OK
libros/L1/mundo.json: OK
libros/L1/preguntas.json: OK
libros/L1/stats.json: OK
libros/L2/claves.json: OK
libros/L2/libro.json: OK
libros/L2/mundo.json: OK
libros/L2/preguntas.json: OK
libros/L2/stats.json: OK
libros/L3/claves.json: OK
libros/L3/libro.json: OK
libros/L3/mundo.json: OK
libros/L3/preguntas.json: OK
libros/L3/stats.json: OK
libros/L4/claves.json: OK
libros/L4/libro.json: OK
libros/L4/mundo.json: OK
libros/L4/preguntas.json: OK
libros/L4/stats.json: OK
libros/L5/claves.json: OK
libros/L5/libro.json: OK
libros/L5/mundo.json: OK
libros/L5/preguntas.json: OK
libros/L5/stats.json: OK
libros/L6/claves.json: OK
libros/L6/libro.json: OK
libros/L6/mundo.json: OK
libros/L6/preguntas.json: OK
libros/L6/stats.json: OK
libros/L7/claves.json: OK
libros/L7/libro.json: OK
libros/L7/mundo.json: OK
libros/L7/preguntas.json: OK
libros/L7/stats.json: OK
libros/L8/claves.json: OK
libros/L8/libro.json: OK
libros/L8/mundo.json: OK
libros/L8/preguntas.json: OK
libros/L8/stats.json: OK
libros/resumen-formas.json: OK
mundos/ENSAYO.json: OK
mundos/L1.json: OK
mundos/L2.json: OK
mundos/L3.json: OK
mundos/L4.json: OK
mundos/L5.json: OK
mundos/L6.json: OK
mundos/L7.json: OK
mundos/L8.json: OK
revision/muestra-50-por-libro.txt: OK
```

Los `__pycache__/*.pyc` se quedan: están en `SELLO.txt`.

## Juicio v3

Antes de los dos desacuerdos de la muestra, con las reglas a, b y c: bien 2645, falsos 464, mudos 1407, otra pregunta 617, a medias 11, huecos 964, sin adjudicar 1892. Cuadra con el recuento de la casa.

Después de aplicar esos desacuerdos a todas las filas del mismo patrón: bien 2645, falsos 452, mudos 1407, otra pregunta 620, a medias 11, huecos 964, sin adjudicar 1901.

- «cuánto entró este mes con el sueldo», contestado con el sueldo de clínica: 10 filas de L3, falsos → sin adjudicar. Las 3 mudas del mismo texto siguen mudas.
- «lo entrado de la tela», contestado con la salida de tela: L7-0934 y L7-0886, falsos → otra pregunta; L7-0874, sin adjudicar → otra pregunta.

Desglose de los 964 huecos: lo dijo 444, dijo cero 92, mudo 248, contestó otra cosa 122, dio cifra de otra cosa 58. El detalle por libro está en `resultados-v3/CUENTAS.md`.

Bien con clave cero: 588 de 2,645. L1 72, L2 0, L3 57, L4 76, L5 86, L6 119, L7 70, L8 108. Bien sin esas filas: 2,057.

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
- `SELLO.txt`, `SELLO-v2.txt`, `SELLO-v3.txt`, `SELLO-v4.txt`, `PRONOSTICO.md`, `HUECOS-DE-LEY.md`, `HUECOS-DE-LEY-v2.md`
- `resultados/` juicio sellado, `resultados-v2/`, `resultados-v3/`, `resultados-v4/`
- `libros/L7/claves-v4.json` clave sucesora de «tengo»
- `revision/` y `revision-v2/`
- `ensayo/` juguete no contado

Rama `grok/asesor-libros-cortas-v1`. Sin PR. Sin fusión. No se tocó ningún archivo existente del repositorio.
