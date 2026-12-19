# Calculadora de Faro · primera tajada (duet/calculadora)

Módulo autocontenido que hace la aritmética dictada que no necesita el libro: el porcentaje de una cifra, la fracción de una cifra y las operaciones de dos cifras, **sobre las cifras que trae la frase misma**, con la operación leída y su paso declarados. **Nunca lee el libro, nunca asienta, nunca escribe, nunca encadena, nunca devuelve infinito.** Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Uso

```ts
import { calcular } from './duet/calculadora/calculadora.ts';
const r = calcular('¿Cuánto es el 15 por ciento de 2.300?', 'es');
// r.estado === 'calculado'     → r.operacion, r.operandos, r.leido, r.resultado (2 decimales), r.redondeado,
//                                r.exacto ('345', '100/3'), r.moneda, r.paso, r.cifras, r.declaraciones, r.resumen
//   r.paso === '15 por ciento de 2.300 = 0,15 × 2.300 = 345'
// r.estado === 'falta_dato'    → r.operacion, r.faltante, r.leido ('2.300 entre …'), r.detalle
// r.estado === 'no_reconocida' → r.razon, r.dueno ('derivadas' | 'contrafactual' | 'quien_llama'), r.motivo
```

`calcular(frase: string, idioma: 'es' | 'en'): Resultado`. Lanza `TypeError` si la frase no es texto o el idioma no es 'es' ni 'en'. El idioma lo da quien llama y decide dos cosas: el vocabulario que se lee y los separadores de las cifras.

## Las formas

| Forma | Español | Inglés | Paso declarado |
|---|---|---|---|
| Porcentaje de una cifra | «el 15 por ciento de 2.300», «el 15% de 2.300», «el 15 por cien de 2.300» | «20 percent of 450», «20% of 450», «20 per cent of 450» | `15 por ciento de 2.300 = 0,15 × 2.300 = 345` |
| Fracción de una cifra | «la mitad de 450», «un tercio de 900», «la cuarta parte de 1.000», «tres cuartos de 800», «dos tercios de 900», «las dos terceras partes de 900» | «half of 450», «a third of 900», «two thirds of 900», «a quarter of 1,000», «three quarters / three fourths of 800» | `tres cuartos de 800 = 800 × 3 ÷ 4 = 600` |
| Suma | «120 más 35» | «120 plus 35» | `120 más 35 = 120 + 35 = 155` |
| Resta | «500 menos 125» | «500 minus 125» | `500 menos 125 = 500 - 125 = 375` |
| Multiplicación | «15 por 3», «15 multiplicado por 3» | «15 times 3», «15 multiplied by 3» | `15 por 3 = 15 × 3 = 45` |
| División | «2300 entre 4», «2.300 dividido entre 4», «2.300 dividido por 4» | «2300 divided by 4» | `2.300 entre 4 = 2.300 ÷ 4 = 575` |

Con o sin signos de interrogación, con o sin tildes, en mayúsculas o minúsculas: todas las pruebas de forma corren la frase con signos, sin signos y dictada.

`leido` y `paso` usan palabras canónicas («entre» aunque la frase dijera «dividido por»; «times» aunque dijera «multiplied by») y las cifras escritas con los separadores del idioma.

## Las cercas

1. **Una sola operación por frase.** Dos o más («el 15 por ciento de 2.300 más 50», «120 más 35 más 10», «half of 450 minus 25») salen `no_reconocida`, razón `cadena`, dueño `quien_llama`, con el número de operaciones y cuáles son: «este módulo no encadena; quien llama decide».
2. **División por cero** → `falta_dato`, faltante `divisor_distinto_de_cero`. El resultado no lleva campo `resultado`: ni infinito ni cero.
3. **Porcentaje o fracción sin base en la frase** («el 15 por ciento de mis ingresos», «la mitad de mi sueldo», «qué porcentaje de mis ingresos se va en comida») → `no_reconocida`, razón `base_fuera_de_la_frase`, con el dueño según el verbo (ver «Fronteras»).
4. **Operación nombrada con un operando de menos** → `falta_dato`: `base` («el 15 por ciento», «la mitad de»), `porcentaje` («el por ciento de 2.300»), `primer_operando` («entre 4»), `segundo_operando` («2.300 entre»). `leido` muestra lo que sí se leyó, con «…» en el hueco.
5. **Redondeo declarado.** El resultado va a dos decimales. Si el valor exacto no cabe, `redondeado: true`, el paso termina en «(redondeado a dos decimales)» y una declaración da el valor exacto como fracción («100/3»).
6. **Nada se asienta ni se escribe.** Ninguna fuente del módulo importa `node:fs`, red ni almacenamiento (hay prueba). Sin estado: la misma frase da el mismo resultado, en objetos nuevos.

## Decisiones y supuestos (los marco porque la ley de la casa no los dice)

1. **Redondeo: la mitad lejos del cero** (0,125 → 0,13; −0,005 → −0,01). El encargo dice «dos decimales» y no dice el modo. Es mi elección; si la casa quiere otro (por ejemplo, al par), es una línea en `exacto.ts` (`redondear2`).
2. **Aritmética exacta.** Toda cuenta se hace en fracciones de enteros (`BigInt`), sin coma flotante; el número de JavaScript se arma al final desde los centésimos. Por eso 0,125 redondea a 0,13 y no a 0,12.
3. **Cómo se escribe el resultado:** sin decimales si es entero («345»); si no, siempre con dos («33,33», «22,50»). Los operandos en el paso llevan sus decimales exactos, sin ceros de relleno («2.300,5»). El factor del porcentaje se escribe exacto («0,15», «0,2», «0,125»).
4. **«por» frente a «por ciento»** (español). «por ciento» y «por cien» son porcentaje; «por» solo, «multiplicado por», son multiplicación. Excepción: si tras «por ciento» / «por cien» sigue un número que continúa el ciento («15 por ciento veinte», «15 por cien mil»), es multiplicación (15 × 120; 15 × 100.000). «por cien» leído como porcentaje se declara en el resultado. «dividido por» es división.
5. **Una cifra suelta no se calla.** Si la frase trae una cifra que no es operando («Tengo 500, ¿cuánto es 120 más 35?»), sale `no_reconocida`, razón `cifra_suelta`, nombrando la cifra. Elegí no responder antes que dejar una cifra fuera en silencio.
6. **Moneda.** Si las cifras nombran una moneda («$», «C$», «dólares», «córdobas»…), el resultado la lleva en `moneda` y se declara que no se convirtió nada. Dos monedas distintas → `no_reconocida`, razón `dos_monedas`: la cuenta necesitaría una tasa y la calculadora no convierte. No razona unidades: «20 dólares entre 4 dólares» saldría en USD.
7. **Resultado negativo** («125 menos 500» = −375): se da tal cual, con declaración. Los operandos no pueden ser negativos (ver límites).
8. **La forma inversa** («¿qué porcentaje es 345 de 2.300?», «what percent of 2,300 is 345?») no está en el encargo: sale `no_reconocida`, razón `forma_fuera_del_encargo`. Queda para la ley de la casa.
9. **Un lado que no es cifra de la frase** en una operación de dos cifras («mi sueldo menos 125», «compré café por 300») → `no_reconocida`, razón `operando_fuera_de_la_frase`, **sin dueño nombrado**: el encargo nombra el dueño solo para el porcentaje sin base, y «más/menos/por» con una palabra del libro puede ser de varios hermanos. Hueco marcado.
10. **Vocabulario estricto por idioma.** Con idioma 'en', «120 más 35» no dicta operación (`sin_operacion`); con 'es', «120 plus 35» tampoco. Los dígitos y «%» no tienen idioma; los separadores sí.

## La lectura de cifras: alcance exacto y límites

**Dígitos** (`leerDigitos` en `cifras.ts`):
- Español: punto de miles en grupos de tres exactos, coma decimal: `2300`, `2.300`, `2.300,50`, `12,5`, `1.000.000`, `0,125`.
- Inglés: coma de miles, punto decimal: `2300`, `2,300`, `2,300.50`, `12.5`, `1,000,000`, `0.125`.
- **Ambigua, no se lee** (`no_reconocida`, razón `cifra_ambigua`, nombrando la cifra): el separador decimal del idioma con tres dígitos exactos detrás y parte entera distinta de 0 («2,300» en español, «2.300» en inglés), porque es la cifra de miles al modo del otro idioma; y cualquier combinación con los dos separadores al modo del otro idioma («2,300.50» en español, «2.300,50» en inglés) o grupos mal formados («12.3456» en español).
- **Tolerancia declarada:** el separador de miles del idioma con uno o dos dígitos detrás no puede ser de miles y se lee como decimal («12.5» en español = 12,5; «12,5» en inglés = 12.5); igual con parte entera 0 («0.150» en español). El resultado lo declara.
- Signo de moneda pegado o suelto delante (`$2,300`, `US$100`, `C$ 2.300`, `€50`) y palabra de moneda detrás («2.300 córdobas», «50 euros»).
- Dígitos con «mil / millón / millones» o «thousand / million» detrás: «3 mil» = 3.000, «2,5 millones», «3 mil quinientos» = 3.500, «2 thousand», «1.5 million».

**Palabras** (`leerPalabras`):
- Español: cero a nueve, diez a veintinueve (con «veintiún»), decenas con «y» («treinta y cinco»), cien / ciento / doscientos… novecientos (y femeninos), «mil», «millón / millones». Hasta 999.999.999 en la forma regular. «un» y «una» solos son artículo, no cifra; «uno» solo es 1. Sin «y» entre decena y unidad («treinta cinco») son dos cifras (y la frase sale por `cifra_suelta` o sin operación).
- Inglés: zero a nineteen, decenas (con guion: «twenty-five»), «hundred», «thousand», «million», «a / an» como uno solo delante de hundred/thousand/million, «and» tras hundred o thousand («one hundred and twenty-five»). «a» y «an» solos son artículo.
- Fracciones: denominadores de 2 a 10 (medio/mitad, tercio, cuarto, quinto… décimo; «tercera parte»… «décima parte»; half, third, quarter/fourth… tenth), numerador en palabra (uno a diez) o en dígitos («3 cuartos»). La fracción tiene que ir seguida de «de/del/of» o del final de la frase; si no, no es fracción («el cuarto pago», «a third payment»).

**Límites (no se leen, y la frase sale por la puerta de no reconocido):**
- Decimales en palabras («doce con cincuenta», «dos y medio», «two point five»).
- Símbolos de operación (`+`, `-`, `x`, `*`, `/`, `=` como operador, «15 x 3», «2300/4»), «veces», fracciones con barra («3/4 de 800»).
- Operandos negativos («menos 50 más 3»): «menos» siempre es resta.
- Separador de miles con espacio («2 300»), miles de millones, ordinales, «k» («2k»), números romanos.
- Denominadores de fracción mayores que 10 («un doceavo»).

**Lo copiado** (declarado): `normalizar` y `esSupuesto` (con sus expresiones) en `texto.ts` son copia sin cambios de `duet/comparaciones/texto.ts` (rama duet/comparaciones-v1, bb9baad), que a su vez las copia de `duet/derivadas/texto.ts`. La lectura de cifras **no** es copia: la de las derivadas (`leerNumero`, rama -v2) lee igual los dos separadores sin mirar el idioma, y este encargo pide resolverlos por idioma, así que la escribí nueva.

## Fronteras

Línea de alcance: los contrafactuales suponen, las derivadas miden el libro, las comparaciones enfrentan dos cifras del libro, la calculadora opera sobre las cifras que trae la frase.

- **Contrafactuales.** Un supuesto fuerte («si hubiera…», «si no hubiera…», «si dejo de…», «if I had…», «if I hadn't…», «if I stop…») sale primero, razón `supuesto`, dueño `contrafactual`, aunque la frase traiga cifras («Si hubiera ahorrado el 15 por ciento de 2.300…»).
- **Porcentaje o fracción con la base en el libro**, dueño **según el verbo**: con una marca de supuesto débil («si ahorro…», «tendría», «if I save…», «would») → `contrafactual`; sin ella → `derivadas`. Es mi lectura de «según el verbo»; la casa puede afinarla. Las marcas débiles no sacan del módulo una frase cuyas cifras están todas en la frase («what would be 15 percent of 2,300» se calcula).
- **Comparaciones y derivadas.** Sus frases («¿Gasté más en comida o en transporte?», «¿Cuánto gasto en café por semana?», «¿Cuánto más gasté este mes…?») no traen una operación con cifras a los dos lados: salen `no_reconocida` aquí (13 frases en `frontera.test.ts`).
- **En el otro sentido**, 6 frases de la calculadora pasadas por `responderDerivada`, `responderContrafactual` y `responderComparacion` no dan cifra en ninguno (18 pruebas). Esos tres módulos no están en main: en la rama, esas 18 pruebas se saltan con su motivo; las corrí en una copia conjunta sin subir, con las carpetas de las ramas duet/derivadas-v2 (ee10f7d), duet/contrafactual-v3 (821ed9b) y duet/comparaciones-v1 (bb9baad). `frontera.test.ts` es el único archivo que los toca, solo por import dinámico.

## Archivos

| Archivo | Qué hace |
|---|---|
| `calculadora.ts` | La boca del módulo: `calcular(frase, idioma)`. Supuesto, cifras ambiguas, forma inversa, conteo de operaciones (cadena), lados de la operación, cifras sueltas, monedas, faltas, la cuenta exacta, el paso y las declaraciones. |
| `cifras.ts` | Lectura de la frase en piezas: dígitos por idioma, palabras en los dos idiomas, cifras mixtas, monedas, fracciones, «por ciento» / «percent», operadores. |
| `exacto.ts` | Aritmética exacta en fracciones de enteros, redondeo a dos decimales (mitad lejos del cero) y formato por idioma. |
| `texto.ts` | `normalizar` y `esSupuesto` (copias declaradas). |
| `tipos.ts` | Tipos de entrada y de salida. |
| `ayuda-prueba.ts` | Ayudas de las pruebas (variantes con signos, sin signos y dictada; lectores de resultado). |
| `calculadora.test.ts` | 191 pruebas: cada forma en los dos idiomas con signos, sin signos y dictada; redondeo; negativos; cifras en palabras; «por» frente a «por ciento»; moneda. |
| `cercas.test.ts` | 98 pruebas: cadena, división por cero, porcentaje sin base hacia su dueño, supuesto fuerte, faltas de operando, las razones de no reconocido, separadores y tolerancia, sin estado, sin infinito, autocontenido, sin disco ni red. |
| `cifras.test.ts` | 72 pruebas de la lectura de cifras sola. |
| `frontera.test.ts` | 31 pruebas de frontera (18 se saltan sin los módulos hermanos). |
| `PRONOSTICO.md` | El pronóstico, registrado y subido en su propio commit (afa2b4b) antes de correr nada. |
| `LEEME.md` | Este archivo. |

Ningún archivo fuera de `duet/calculadora/`. Sin dependencias nuevas; sin tocar `package.json` (no existe en main).

## Lo que corrí

- **Pronóstico** (afa2b4b, 19:31 UTC, antes de correr nada): 392 pruebas; en la rama 374 pasan, 18 se saltan, 0 fallan; en la copia conjunta 392 pasan; `tsc --strict` 0 errores.
- **Primera corrida en la rama:** 392 pruebas, 374 pasan, 18 saltadas, 0 fallan. **En la copia conjunta:** 392 pasan, 0 fallan, 0 saltadas. Igual al pronóstico.
- **`tsc --strict`:** la primera corrida, con `--module nodenext`, dio 3 errores TS1470 («import.meta no se permite en salida CommonJS») en dos archivos de prueba: sin `package.json` en el repo, `nodenext` trata los `.ts` como CommonJS. No es un error de tipos del módulo, pero no cumple el pronóstico tal como lo escribí. Con `--module esnext --moduleResolution bundler`: 0 errores. TypeScript 5.9.3, instalado en una carpeta temporal fuera del repo.
- **Después del pronóstico cambié una cosa del código:** el motivo de la cadena nombraba las operaciones como «%» y «mas»; ahora dice «por ciento», «más», «la mitad». Volví a correr todo: mismos números (374/18/0 en la rama, 392/0/0 en la copia conjunta, tsc 0).
- Comando: `npx tsx --test "duet/calculadora/*.test.ts"` desde la raíz del repo. tsx 4.23.16, node 22.24.0.

**Lo que no verifiqué:** no corrí el módulo dentro de la app (main tiene solo la app compilada; ningún archivo de la app llama a `calcular`); no medí con bancos sellados de la casa; la lista de formas en palabras es la que probé, no todas las posibles.

## Salida completa de las pruebas (rama, reporte spec)

```
▶ porcentaje de una cifra nombrada en la frase
  ✔ «¿Cuánto es el 15 por ciento de 2.300?» = 345 (5.57519ms)
  ✔ «Cuánto es el 15 por ciento de 2.300» = 345 (0.931347ms)
  ✔ «cuanto es el 15 por ciento de 2.300» = 345 (0.278445ms)
  ✔ «¿Cuánto es el 20 por ciento de 450?» = 90 (7.294352ms)
  ✔ «Cuánto es el 20 por ciento de 450» = 90 (0.29653ms)
  ✔ «cuanto es el 20 por ciento de 450» = 90 (0.131626ms)
  ✔ «¿Cuánto es el 15% de 2.300?» = 345 (0.282527ms)
  ✔ «Cuánto es el 15% de 2.300» = 345 (0.309543ms)
  ✔ «cuanto es el 15% de 2.300» = 345 (0.353731ms)
  ✔ «What is 20 percent of 450?» = 90 (0.595552ms)
  ✔ «What is 20 percent of 450» = 90 (0.298174ms)
  ✔ «what is 20 percent of 450» = 90 (0.105689ms)
  ✔ «What is 15 percent of 2,300?» = 345 (0.147469ms)
  ✔ «What is 15 percent of 2,300» = 345 (0.10639ms)
  ✔ «what is 15 percent of 2,300» = 345 (0.071948ms)
  ✔ «What's 20% of 450?» = 90 (0.130124ms)
  ✔ «What's 20% of 450» = 90 (0.064061ms)
  ✔ «what's 20% of 450» = 90 (0.05432ms)
  ✔ «What is 20 per cent of 450?» = 90 (0.060658ms)
  ✔ «What is 20 per cent of 450» = 90 (0.053275ms)
  ✔ «what is 20 per cent of 450» = 90 (0.050822ms)
✔ porcentaje de una cifra nombrada en la frase (18.318405ms)
▶ fracción de una cifra
  ✔ «¿Cuánto es la mitad de 450?» = 225 (0.312912ms)
  ✔ «Cuánto es la mitad de 450» = 225 (0.149684ms)
  ✔ «cuanto es la mitad de 450» = 225 (0.069815ms)
  ✔ «¿Cuánto es un tercio de 900?» = 300 (0.112193ms)
  ✔ «Cuánto es un tercio de 900» = 300 (0.091401ms)
  ✔ «cuanto es un tercio de 900» = 300 (0.057004ms)
  ✔ «¿Cuánto es la cuarta parte de 1.000?» = 250 (0.077739ms)
  ✔ «Cuánto es la cuarta parte de 1.000» = 250 (0.060466ms)
  ✔ «cuanto es la cuarta parte de 1.000» = 250 (1.780194ms)
  ✔ «¿Cuánto son tres cuartos de 800?» = 600 (0.195839ms)
  ✔ «Cuánto son tres cuartos de 800» = 600 (0.085768ms)
  ✔ «cuanto son tres cuartos de 800» = 600 (0.066579ms)
  ✔ «¿Cuánto son dos tercios de 900?» = 600 (0.065119ms)
  ✔ «Cuánto son dos tercios de 900» = 600 (0.160626ms)
  ✔ «cuanto son dos tercios de 900» = 600 (0.128957ms)
  ✔ «¿Cuánto son las dos terceras partes de 900?» = 600 (0.078548ms)
  ✔ «Cuánto son las dos terceras partes de 900» = 600 (0.060128ms)
  ✔ «cuanto son las dos terceras partes de 900» = 600 (0.051276ms)
  ✔ «What is half of 450?» = 225 (0.074379ms)
  ✔ «What is half of 450» = 225 (0.059486ms)
  ✔ «what is half of 450» = 225 (0.055179ms)
  ✔ «What is a third of 900?» = 300 (0.060682ms)
  ✔ «What is a third of 900» = 300 (0.062474ms)
  ✔ «what is a third of 900» = 300 (0.05825ms)
  ✔ «What is two thirds of 900?» = 600 (0.061161ms)
  ✔ «What is two thirds of 900» = 600 (0.126049ms)
  ✔ «what is two thirds of 900» = 600 (0.064377ms)
  ✔ «What is a quarter of 1,000?» = 250 (0.074951ms)
  ✔ «What is a quarter of 1,000» = 250 (0.061214ms)
  ✔ «what is a quarter of 1,000» = 250 (0.056897ms)
  ✔ «What is three quarters of 800?» = 600 (0.062572ms)
  ✔ «What is three quarters of 800» = 600 (0.059109ms)
  ✔ «what is three quarters of 800» = 600 (0.054671ms)
  ✔ «What is three fourths of 800?» = 600 (0.060453ms)
  ✔ «What is three fourths of 800» = 600 (0.055929ms)
  ✔ «what is three fourths of 800» = 600 (0.054418ms)
✔ fracción de una cifra (5.248269ms)
▶ operaciones de dos cifras
  ✔ «¿Cuánto es 2300 entre 4?» = 575 (0.427769ms)
  ✔ «Cuánto es 2300 entre 4» = 575 (0.104973ms)
  ✔ «cuanto es 2300 entre 4» = 575 (1.897058ms)
  ✔ «¿Cuánto es 15 por 3?» = 45 (0.185666ms)
  ✔ «Cuánto es 15 por 3» = 45 (0.082839ms)
  ✔ «cuanto es 15 por 3» = 45 (0.070703ms)
  ✔ «¿Cuánto es 120 más 35?» = 155 (0.120849ms)
  ✔ «Cuánto es 120 más 35» = 155 (0.067096ms)
  ✔ «cuanto es 120 mas 35» = 155 (0.081915ms)
  ✔ «¿Cuánto es 500 menos 125?» = 375 (0.104715ms)
  ✔ «Cuánto es 500 menos 125» = 375 (0.069411ms)
  ✔ «cuanto es 500 menos 125» = 375 (0.060288ms)
  ✔ «¿Cuánto es 2.300 dividido entre 4?» = 575 (0.092967ms)
  ✔ «Cuánto es 2.300 dividido entre 4» = 575 (0.070922ms)
  ✔ «cuanto es 2.300 dividido entre 4» = 575 (0.059599ms)
  ✔ «¿Cuánto es 2.300 dividido por 4?» = 575 (0.061172ms)
  ✔ «Cuánto es 2.300 dividido por 4» = 575 (0.058682ms)
  ✔ «cuanto es 2.300 dividido por 4» = 575 (0.058942ms)
  ✔ «¿Cuánto es 15 multiplicado por 3?» = 45 (0.064634ms)
  ✔ «Cuánto es 15 multiplicado por 3» = 45 (0.127939ms)
  ✔ «cuanto es 15 multiplicado por 3» = 45 (0.061423ms)
  ✔ «What is 2300 divided by 4?» = 575 (0.077192ms)
  ✔ «What is 2300 divided by 4» = 575 (0.060761ms)
  ✔ «what is 2300 divided by 4» = 575 (0.056252ms)
  ✔ «What is 15 times 3?» = 45 (0.062129ms)
  ✔ «What is 15 times 3» = 45 (0.124558ms)
  ✔ «what is 15 times 3» = 45 (0.072939ms)
  ✔ «What is 120 plus 35?» = 155 (0.072601ms)
  ✔ «What is 120 plus 35» = 155 (0.064847ms)
  ✔ «what is 120 plus 35» = 155 (0.055331ms)
  ✔ «What is 500 minus 125?» = 375 (0.105952ms)
  ✔ «What is 500 minus 125» = 375 (0.075778ms)
  ✔ «what is 500 minus 125» = 375 (5.351871ms)
  ✔ «What is 15 multiplied by 3?» = 45 (0.104548ms)
  ✔ «What is 15 multiplied by 3» = 45 (0.066219ms)
  ✔ «what is 15 multiplied by 3» = 45 (0.052363ms)
✔ operaciones de dos cifras (10.917366ms)
▶ el redondeo se declara: dos decimales, la mitad lejos del cero
  ✔ «¿Cuánto es 100 entre 3?» = 33.33 (0.256959ms)
  ✔ «Cuánto es 100 entre 3» = 33.33 (0.078599ms)
  ✔ «cuanto es 100 entre 3» = 33.33 (0.053703ms)
  ✔ «What is 100 divided by 3?» = 33.33 (0.056125ms)
  ✔ «What is 100 divided by 3» = 33.33 (0.047272ms)
  ✔ «what is 100 divided by 3» = 33.33 (0.045376ms)
  ✔ «¿Cuánto es 2 entre 3?» = 0.67 (0.050412ms)
  ✔ «Cuánto es 2 entre 3» = 0.67 (0.045524ms)
  ✔ «cuanto es 2 entre 3» = 0.67 (0.045338ms)
  ✔ «What is 1 divided by 8?» = 0.13 (0.047713ms)
  ✔ «What is 1 divided by 8» = 0.13 (0.10457ms)
  ✔ «what is 1 divided by 8» = 0.13 (0.065507ms)
  ✔ «¿Cuánto es un tercio de 100?» = 33.33 (0.063492ms)
  ✔ «Cuánto es un tercio de 100» = 33.33 (0.050206ms)
  ✔ «cuanto es un tercio de 100» = 33.33 (0.091961ms)
  ✔ «¿Cuánto es el 12,5 por ciento de 333?» = 41.63 (0.159738ms)
  ✔ «Cuánto es el 12,5 por ciento de 333» = 41.63 (0.098998ms)
  ✔ «cuanto es el 12,5 por ciento de 333» = 41.63 (0.062758ms)
  ✔ «¿Cuánto es 0 menos 0,005?» = -0.01 (0.07749ms)
  ✔ «Cuánto es 0 menos 0,005» = -0.01 (0.055404ms)
  ✔ «cuanto es 0 menos 0,005» = -0.01 (0.052977ms)
  ✔ «¿Cuánto es 45 entre 4?» = 11.25 (6.38667ms)
  ✔ «Cuánto es 45 entre 4» = 11.25 (0.147615ms)
  ✔ «cuanto es 45 entre 4» = 11.25 (0.068941ms)
  ✔ «What is 45 divided by 2?» = 22.5 (0.060599ms)
  ✔ «What is 45 divided by 2» = 22.5 (0.050825ms)
  ✔ «what is 45 divided by 2» = 22.5 (0.049665ms)
  ✔ el redondeo trae su declaración con el valor exacto; el exacto no la trae (0.164268ms)
  ✔ un resultado negativo se da tal cual y se declara (0.08354ms)
✔ el redondeo se declara: dos decimales, la mitad lejos del cero (8.947286ms)
▶ cifras en palabras, en los dos idiomas
  ✔ «¿Cuánto es el quince por ciento de dos mil trescientos?» = 345 (0.319014ms)
  ✔ «Cuánto es el quince por ciento de dos mil trescientos» = 345 (0.094012ms)
  ✔ «cuanto es el quince por ciento de dos mil trescientos» = 345 (0.078987ms)
  ✔ «¿Cuánto es la mitad de cuatrocientos cincuenta?» = 225 (1.062964ms)
  ✔ «Cuánto es la mitad de cuatrocientos cincuenta» = 225 (0.131929ms)
  ✔ «cuanto es la mitad de cuatrocientos cincuenta» = 225 (0.071329ms)
  ✔ «¿Cuánto es ciento veinte más treinta y cinco?» = 155 (0.088777ms)
  ✔ «Cuánto es ciento veinte más treinta y cinco» = 155 (0.07013ms)
  ✔ «cuanto es ciento veinte mas treinta y cinco» = 155 (0.113614ms)
  ✔ «¿Cuánto es quinientos menos ciento veinticinco?» = 375 (0.115352ms)
  ✔ «Cuánto es quinientos menos ciento veinticinco» = 375 (0.074633ms)
  ✔ «cuanto es quinientos menos ciento veinticinco» = 375 (0.057686ms)
  ✔ «¿Cuánto es dos mil trescientos entre cuatro?» = 575 (0.069435ms)
  ✔ «Cuánto es dos mil trescientos entre cuatro» = 575 (0.058622ms)
  ✔ «cuanto es dos mil trescientos entre cuatro» = 575 (0.053006ms)
  ✔ «¿Cuánto es quince por tres?» = 45 (0.058145ms)
  ✔ «Cuánto es quince por tres» = 45 (0.052814ms)
  ✔ «cuanto es quince por tres» = 45 (0.056554ms)
  ✔ «¿Cuánto es mil entre tres?» = 333.33 (0.055653ms)
  ✔ «Cuánto es mil entre tres» = 333.33 (0.05334ms)
  ✔ «cuanto es mil entre tres» = 333.33 (0.051151ms)
  ✔ «¿Cuánto es 3 mil por 2?» = 6000 (0.069074ms)
  ✔ «Cuánto es 3 mil por 2» = 6000 (0.055792ms)
  ✔ «cuanto es 3 mil por 2» = 6000 (0.09931ms)
  ✔ «¿Cuánto es un millón entre cuatro?» = 250000 (0.071129ms)
  ✔ «Cuánto es un millón entre cuatro» = 250000 (0.059107ms)
  ✔ «cuanto es un millon entre cuatro» = 250000 (0.059397ms)
  ✔ «What is fifteen percent of two thousand three hundred?» = 345 (0.122842ms)
  ✔ «What is fifteen percent of two thousand three hundred» = 345 (0.083944ms)
  ✔ «what is fifteen percent of two thousand three hundred» = 345 (0.062985ms)
  ✔ «What is half of four hundred fifty?» = 225 (0.069055ms)
  ✔ «What is half of four hundred fifty» = 225 (0.054736ms)
  ✔ «what is half of four hundred fifty» = 225 (0.050779ms)
  ✔ «What is one hundred twenty plus thirty-five?» = 155 (0.069151ms)
  ✔ «What is one hundred twenty plus thirty-five» = 155 (0.060246ms)
  ✔ «what is one hundred twenty plus thirty-five» = 155 (0.108073ms)
  ✔ «What is five hundred minus one hundred and twenty-five?» = 375 (0.129622ms)
  ✔ «What is five hundred minus one hundred and twenty-five» = 375 (0.068348ms)
  ✔ «what is five hundred minus one hundred and twenty-five» = 375 (0.059619ms)
  ✔ «What is two thousand three hundred divided by four?» = 575 (0.06426ms)
  ✔ «What is two thousand three hundred divided by four» = 575 (0.06046ms)
  ✔ «what is two thousand three hundred divided by four» = 575 (0.057728ms)
  ✔ «What is fifteen times three?» = 45 (0.05629ms)
  ✔ «What is fifteen times three» = 45 (0.053827ms)
  ✔ «what is fifteen times three» = 45 (0.05137ms)
  ✔ «What is a hundred divided by three?» = 33.33 (0.064637ms)
  ✔ «What is a hundred divided by three» = 33.33 (0.055841ms)
  ✔ «what is a hundred divided by three» = 33.33 (0.054826ms)
  ✔ «What is 3 thousand times 2?» = 6000 (0.119065ms)
  ✔ «What is 3 thousand times 2» = 6000 (0.0752ms)
  ✔ «what is 3 thousand times 2» = 6000 (0.055494ms)
  ✔ la cifra leída en palabras se declara (1.084028ms)
✔ cifras en palabras, en los dos idiomas (6.602689ms)
▶ «por» en español: por (veces) y por ciento (porcentaje)
  ✔ «¿Cuánto es 15 por ciento veinte?» = 1800 (0.18342ms)
  ✔ «Cuánto es 15 por ciento veinte» = 1800 (0.990333ms)
  ✔ «cuanto es 15 por ciento veinte» = 1800 (0.095097ms)
  ✔ «¿Cuánto es quince por ciento veinte?» = 1800 (0.066141ms)
  ✔ «Cuánto es quince por ciento veinte» = 1800 (0.056784ms)
  ✔ «cuanto es quince por ciento veinte» = 1800 (0.049359ms)
  ✔ «¿Cuánto es 15 por cien mil?» = 1500000 (0.121396ms)
  ✔ «Cuánto es 15 por cien mil» = 1500000 (0.063018ms)
  ✔ «cuanto es 15 por cien mil» = 1500000 (0.050852ms)
  ✔ «¿Cuánto es el 15 por cien de 2.300?» = 345 (0.067799ms)
  ✔ «Cuánto es el 15 por cien de 2.300» = 345 (0.056348ms)
  ✔ «cuanto es el 15 por cien de 2.300» = 345 (0.048812ms)
  ✔ «por cien» leído como «por ciento» se declara (0.097354ms)
✔ «por» en español: por (veces) y por ciento (porcentaje) (2.121703ms)
▶ la moneda nombrada viaja con el resultado, sin conversión
  ✔ «el 15 por ciento de 2.300 córdobas» → 345 NIO (0.122292ms)
  ✔ «$2,300 divided by 4» → 575 USD (0.112355ms)
  ✔ «C$ 2.300 entre 4» → 575 NIO (0.101659ms)
  ✔ sin moneda nombrada, moneda es null (0.124135ms)
✔ la moneda nombrada viaja con el resultado, sin conversión (0.524913ms)
▶ una sola operación por frase: la cadena sale con su motivo
  ✔ «¿Cuánto es el 15 por ciento de 2.300 más 50?» (3.741157ms)
  ✔ «Cuánto es el 15 por ciento de 2.300 más 50» (0.996093ms)
  ✔ «¿Cuánto es 120 más 35 más 10?» (0.220754ms)
  ✔ «Cuánto es 120 más 35 más 10» (0.121192ms)
  ✔ «¿Cuánto es la mitad de 450 entre 3?» (0.22022ms)
  ✔ «Cuánto es la mitad de 450 entre 3» (0.105016ms)
  ✔ «¿Cuánto es 15 por 3 por 2 menos 1?» (0.251055ms)
  ✔ «Cuánto es 15 por 3 por 2 menos 1» (0.215263ms)
  ✔ «What is 15 percent of 2,300 plus 50?» (0.460115ms)
  ✔ «What is 15 percent of 2,300 plus 50» (0.655353ms)
  ✔ «What is 15 times 3 times 2?» (0.220413ms)
  ✔ «What is 15 times 3 times 2» (0.157299ms)
  ✔ «What is half of 450 minus 25?» (0.122172ms)
  ✔ «What is half of 450 minus 25» (0.086146ms)
✔ una sola operación por frase: la cadena sale con su motivo (8.759214ms)
▶ la división por cero sale como falta nombrada, nunca infinito ni cero
  ✔ «¿Cuánto es 100 entre 0?» (0.441526ms)
  ✔ «Cuánto es 100 entre 0» (0.200054ms)
  ✔ «¿Cuánto es cien entre cero?» (0.239509ms)
  ✔ «Cuánto es cien entre cero» (0.093509ms)
  ✔ «¿Cuánto es 0 entre 0?» (0.079817ms)
  ✔ «Cuánto es 0 entre 0» (0.06617ms)
  ✔ «¿Cuánto es 2.300 dividido entre 0,00?» (0.173613ms)
  ✔ «Cuánto es 2.300 dividido entre 0,00» (6.377438ms)
  ✔ «What is 100 divided by 0?» (0.236208ms)
  ✔ «What is 100 divided by 0» (0.108994ms)
  ✔ «What is one hundred divided by zero?» (0.08523ms)
  ✔ «What is one hundred divided by zero» (0.06266ms)
✔ la división por cero sale como falta nombrada, nunca infinito ni cero (8.407263ms)
▶ el porcentaje (o la fracción) sin base en la frase sale hacia su dueño
  ✔ «¿Cuánto es el 15 por ciento de mis ingresos?» → derivadas (0.464844ms)
  ✔ «Cuánto es el 15 por ciento de mis ingresos» → derivadas (0.089674ms)
  ✔ «¿Cuánto es el 15% de lo que gasté en noviembre?» → derivadas (0.076869ms)
  ✔ «Cuánto es el 15% de lo que gasté en noviembre» → derivadas (0.061524ms)
  ✔ «¿Cuánto es la mitad de mi sueldo?» → derivadas (0.056784ms)
  ✔ «Cuánto es la mitad de mi sueldo» → derivadas (0.055338ms)
  ✔ «¿Qué porcentaje de mis ingresos se va en comida?» → derivadas (0.052533ms)
  ✔ «Qué porcentaje de mis ingresos se va en comida» → derivadas (0.047552ms)
  ✔ «What is 15 percent of my income?» → derivadas (0.176654ms)
  ✔ «What is 15 percent of my income» → derivadas (0.076276ms)
  ✔ «What is half of my paycheck?» → derivadas (0.093324ms)
  ✔ «What is half of my paycheck» → derivadas (0.059517ms)
  ✔ «What percentage of my income goes to food?» → derivadas (0.133467ms)
  ✔ «What percentage of my income goes to food» → derivadas (0.077191ms)
  ✔ «Si ahorro el 15 por ciento de mi sueldo, ¿cuánto es?» → contrafactual (0.090089ms)
  ✔ «Si ahorro el 15 por ciento de mi sueldo, cuánto es» → contrafactual (0.062408ms)
  ✔ «¿Cuánto tendría si guardo la mitad de mis ingresos?» → contrafactual (0.085843ms)
  ✔ «Cuánto tendría si guardo la mitad de mis ingresos» → contrafactual (0.057914ms)
  ✔ «If I save 15 percent of my salary, how much is that?» → contrafactual (0.06197ms)
  ✔ «If I save 15 percent of my salary, how much is that» → contrafactual (0.076783ms)
✔ el porcentaje (o la fracción) sin base en la frase sale hacia su dueño (2.259062ms)
▶ un supuesto fuerte es de los contrafactuales, aunque traiga cifras
  ✔ «Si hubiera ahorrado el 15 por ciento de 2.300, ¿cuánto tendría?» (0.11117ms)
  ✔ «Si no hubiera gastado 120 más 35, ¿cuánto tendría?» (0.081868ms)
  ✔ «If I had saved half of 450, how much would I have?» (0.041601ms)
✔ un supuesto fuerte es de los contrafactuales, aunque traiga cifras (0.295ms)
▶ la operación nombrada con un operando de menos sale como falta
  ✔ «¿Cuánto es el 15 por ciento?» → falta base (0.286769ms)
  ✔ «Cuánto es el 15 por ciento» → falta base (0.105566ms)
  ✔ «¿Cuánto es el 15 por ciento de?» → falta base (0.115675ms)
  ✔ «Cuánto es el 15 por ciento de» → falta base (0.070116ms)
  ✔ «¿Cuánto es el por ciento de 2.300?» → falta porcentaje (0.103177ms)
  ✔ «Cuánto es el por ciento de 2.300» → falta porcentaje (0.067469ms)
  ✔ «¿Cuánto es la mitad de?» → falta base (0.055914ms)
  ✔ «Cuánto es la mitad de» → falta base (0.047578ms)
  ✔ «¿Cuánto es 2300 entre?» → falta segundo_operando (0.053388ms)
  ✔ «Cuánto es 2300 entre» → falta segundo_operando (0.086145ms)
  ✔ «¿Cuánto es entre 4?» → falta primer_operando (0.048563ms)
  ✔ «Cuánto es entre 4» → falta primer_operando (0.043323ms)
  ✔ «What is 20 percent?» → falta base (0.049416ms)
  ✔ «What is 20 percent» → falta base (0.044497ms)
  ✔ «What is half of?» → falta base (0.041707ms)
  ✔ «What is half of» → falta base (0.10065ms)
  ✔ «What is 2300 divided by?» → falta segundo_operando (0.07301ms)
  ✔ «What is 2300 divided by» → falta segundo_operando (0.056089ms)
  ✔ «What is plus 35?» → falta primer_operando (0.058079ms)
  ✔ «What is plus 35» → falta primer_operando (0.05276ms)
✔ la operación nombrada con un operando de menos sale como falta (1.902555ms)
▶ lo que la calculadora no toma, con su razón
  ✔ «¿Qué porcentaje es 345 de 2.300?» (es) → forma_fuera_del_encargo (0.306173ms)
  ✔ «What percent of 2,300 is 345?» (en) → forma_fuera_del_encargo (0.077578ms)
  ✔ «¿Cuánto es 2,300 entre 4?» (es) → cifra_ambigua (0.083922ms)
  ✔ «¿Cuánto es 2,300.50 entre 2?» (es) → cifra_ambigua (0.148054ms)
  ✔ «What is 2.300 divided by 4?» (en) → cifra_ambigua (0.09684ms)
  ✔ «What is 2.300,50 divided by 2?» (en) → cifra_ambigua (0.062314ms)
  ✔ «Tengo 500, ¿cuánto es 120 más 35?» (es) → cifra_suelta (0.131638ms)
  ✔ «I have 500, what is 120 plus 35?» (en) → cifra_suelta (0.105793ms)
  ✔ «¿Cuánto es 100 dólares más 50 córdobas?» (es) → dos_monedas (0.087624ms)
  ✔ «What is $100 plus 50 euros?» (en) → dos_monedas (0.099205ms)
  ✔ «¿Cuánto es mi sueldo menos 125?» (es) → operando_fuera_de_la_frase (0.101991ms)
  ✔ «Compré café por 300» (es) → operando_fuera_de_la_frase (0.067837ms)
  ✔ «What is my rent minus 125?» (en) → operando_fuera_de_la_frase (0.110937ms)
  ✔ «¿Cuánto gasté en café?» (es) → sin_operacion (0.056374ms)
  ✔ «Tengo 300 y 400» (es) → sin_operacion (0.053848ms)
  ✔ «How much did I spend on coffee?» (en) → sin_operacion (0.177332ms)
  ✔ «¿Cuánto es 120 más 35?» (en) → sin_operacion (0.081002ms)
  ✔ la cifra ambigua se nombra en el motivo (0.112819ms)
  ✔ la cifra suelta se nombra en el motivo (0.083767ms)
✔ lo que la calculadora no toma, con su razón (2.334876ms)
▶ cifras leídas con los separadores del idioma y su tolerancia declarada
  ✔ «0,125 por 8» = 1 (coma decimal con parte entera 0) (0.381966ms)
  ✔ «12.5 por 2» en español = 25, con la tolerancia declarada (0.189479ms)
  ✔ «12,5 times 2» en inglés = 25, con la tolerancia declarada (0.120765ms)
  ✔ «2.300,50 entre 2» en español = 1.150,25 (0.153461ms)
  ✔ «2,300.50 divided by 2» en inglés = 1,150.25 (0.111912ms)
✔ cifras leídas con los separadores del idioma y su tolerancia declarada (1.058698ms)
▶ nada se asienta ni se escribe; entrada y salida limpias
  ✔ misma frase, mismo resultado, objetos nuevos (sin estado) (1.397701ms)
  ✔ ningún resultado es infinito ni NaN (0.466462ms)
  ✔ idioma inválido o frase que no es texto lanzan TypeError (0.388702ms)
  ✔ el módulo es autocontenido: solo importa de su carpeta y de node: (1.341762ms)
  ✔ ninguna fuente del módulo (fuera de las pruebas) toca el disco ni la red (0.53932ms)
✔ nada se asienta ni se escribe; entrada y salida limpias (4.295968ms)
▶ dígitos en español: punto de miles, coma decimal
  ✔ «2300» → 2300 (0.742164ms)
  ✔ «2.300» → 2300 (0.261449ms)
  ✔ «2.300,50» → 2300.5 (0.116382ms)
  ✔ «12,5» → 12.5 (0.1368ms)
  ✔ «1.000.000» → 1000000 (0.077029ms)
  ✔ «0,125» → 0.125 (0.075253ms)
  ✔ «12.5» → 12.5 (1.283868ms)
  ✔ «2.30» → 2.3 (0.224265ms)
  ✔ «0.150» → 0.15 (0.176559ms)
  ✔ «2,300» → coma_tres (0.219858ms)
  ✔ «2,300.50» → otro_idioma (0.063332ms)
  ✔ «1,234,567» → otro_idioma (0.074638ms)
  ✔ «12.3456» → otro_idioma (0.036641ms)
✔ dígitos en español: punto de miles, coma decimal (4.522549ms)
▶ dígitos en inglés: coma de miles, punto decimal
  ✔ «2300» → 2300 (0.114208ms)
  ✔ «2,300» → 2300 (0.08608ms)
  ✔ «2,300.50» → 2300.5 (0.063521ms)
  ✔ «12.5» → 12.5 (0.031817ms)
  ✔ «1,000,000» → 1000000 (0.02774ms)
  ✔ «0.125» → 0.125 (0.027591ms)
  ✔ «12,5» → 12.5 (0.027775ms)
  ✔ «0,150» → 0.15 (0.027539ms)
  ✔ «2.300» → punto_tres (0.027525ms)
  ✔ «2.300,50» → otro_idioma (0.029238ms)
  ✔ «1.234.567» → otro_idioma (0.031657ms)
✔ dígitos en inglés: coma de miles, punto decimal (0.624399ms)
▶ palabras en español
  ✔ «cero» = 0 (0.848184ms)
  ✔ «uno» = 1 (0.211877ms)
  ✔ «quince» = 15 (0.059974ms)
  ✔ «veintiún» = 21 (0.070652ms)
  ✔ «treinta y cinco» = 35 (0.190882ms)
  ✔ «cien» = 100 (0.065725ms)
  ✔ «ciento veinte» = 120 (0.054661ms)
  ✔ «ciento veinticinco» = 125 (0.049624ms)
  ✔ «cuatrocientos cincuenta» = 450 (0.081592ms)
  ✔ «mil» = 1000 (0.046101ms)
  ✔ «mil quinientos» = 1500 (0.069659ms)
  ✔ «dos mil trescientos» = 2300 (0.089388ms)
  ✔ «veintiún mil» = 21000 (0.052509ms)
  ✔ «cien mil» = 100000 (0.035588ms)
  ✔ «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999 (0.047155ms)
  ✔ «un millón» = 1000000 (0.03896ms)
  ✔ «dos millones trescientos mil» = 2300000 (0.036042ms)
  ✔ «un» y «una» solos son artículo, no cifra (0.176935ms)
  ✔ «treinta cinco» (sin «y») son dos cifras, no treinta y cinco (0.488823ms)
✔ palabras en español (3.011917ms)
▶ palabras en inglés
  ✔ «zero» = 0 (0.17409ms)
  ✔ «one» = 1 (0.065295ms)
  ✔ «fifteen» = 15 (0.032752ms)
  ✔ «twenty-five» = 25 (0.035855ms)
  ✔ «a hundred» = 100 (0.03508ms)
  ✔ «one hundred twenty» = 120 (0.03258ms)
  ✔ «one hundred and twenty-five» = 125 (0.076646ms)
  ✔ «four hundred fifty» = 450 (0.0351ms)
  ✔ «a thousand» = 1000 (0.033015ms)
  ✔ «two thousand three hundred» = 2300 (0.034886ms)
  ✔ «nine hundred ninety-nine thousand» = 999000 (0.034995ms)
  ✔ «one million» = 1000000 (0.031617ms)
  ✔ «a» y «an» solos son artículo, no cifra (1.447288ms)
✔ palabras en inglés (2.245392ms)
▶ cifras mixtas y monedas
  ✔ «3 mil» (es) = 3000  (0.197565ms)
  ✔ «2,5 millones» (es) = 2500000  (0.058439ms)
  ✔ «3 mil quinientos» (es) = 3500  (0.066306ms)
  ✔ «2 thousand» (en) = 2000  (0.037984ms)
  ✔ «1.5 million» (en) = 1500000  (0.038152ms)
  ✔ «$2,300» (en) = 2300 USD (0.058913ms)
  ✔ «US$100» (en) = 100 USD (0.055355ms)
  ✔ «C$ 2.300» (es) = 2300 NIO (0.10007ms)
  ✔ «2.300 córdobas» (es) = 2300 NIO (0.050196ms)
  ✔ «mil dólares» (es) = 1000 USD (0.040335ms)
  ✔ «50 euros» (en) = 50 EUR (0.032897ms)
✔ cifras mixtas y monedas (0.881683ms)
▶ «por» frente a «por ciento»
  ✔ «15 por ciento de 2300» lleva la marca de porcentaje (0.117626ms)
  ✔ «15 por 3» no lleva la marca de porcentaje (0.038299ms)
  ✔ «15 por ciento veinte» no lleva la marca: es 15 por 120 (0.034113ms)
  ✔ «15 porciento de 2300» lleva la marca (0.0319ms)
  ✔ «20 per cent of 450» lleva la marca (0.03208ms)
✔ «por» frente a «por ciento» (0.318867ms)
▶ frontera · las frases de los hermanos no se calculan en la calculadora
  ✔ «¿Cuánto gasto en café por semana?» (3.030288ms)
  ✔ «A este ritmo, ¿cuánto gastaré en comida en un año?» (0.924452ms)
  ✔ «¿Llego a mil dólares para marzo?» (0.28096ms)
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.140001ms)
  ✔ «¿Cuánto más gasté en gasolina este mes que el mes pasado?» (0.186101ms)
  ✔ «How much do I spend on groceries per week?» (0.230977ms)
  ✔ «What share of my income goes to rent?» (0.178225ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (0.256366ms)
  ✔ «Si dejo de gastar en café, ¿cuánto ahorraría en tres meses?» (0.192232ms)
  ✔ «If I hadn't spent on coffee in November, how much would I have?» (0.342919ms)
  ✔ «¿Gasté más en comida o en transporte este mes?» (0.127898ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (0.071374ms)
  ✔ «Did I spend more on food or on transport this month?» (0.065654ms)
✔ frontera · las frases de los hermanos no se calculan en la calculadora (7.780771ms)
▶ frontera · las frases de la calculadora no dan cifra en derivadas
  ﹣ «¿Cuánto es el 15 por ciento de 2.300?» (0.062141ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es la mitad de 450?» (0.028038ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es 2300 entre 4?» (0.025047ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 20 percent of 450?» (0.023007ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is two thirds of 900?» (0.023245ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 120 plus 35?» (0.035668ms) # duet/derivadas/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
✔ frontera · las frases de la calculadora no dan cifra en derivadas (0.371108ms)
▶ frontera · las frases de la calculadora no dan cifra en contrafactual
  ﹣ «¿Cuánto es el 15 por ciento de 2.300?» (0.05461ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es la mitad de 450?» (0.023604ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es 2300 entre 4?» (0.026306ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 20 percent of 450?» (0.023621ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is two thirds of 900?» (0.025215ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 120 plus 35?» (0.09485ms) # duet/contrafactual/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
✔ frontera · las frases de la calculadora no dan cifra en contrafactual (0.326988ms)
▶ frontera · las frases de la calculadora no dan cifra en comparaciones
  ﹣ «¿Cuánto es el 15 por ciento de 2.300?» (0.057151ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es la mitad de 450?» (0.02425ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «¿Cuánto es 2300 entre 4?» (0.02398ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 20 percent of 450?» (0.023872ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is two thirds of 900?» (0.022216ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «What is 120 plus 35?» (0.022322ms) # duet/comparaciones/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
✔ frontera · las frases de la calculadora no dan cifra en comparaciones (0.24823ms)
ℹ tests 392
ℹ suites 25
ℹ pass 374
ℹ fail 0
ℹ cancelled 0
ℹ skipped 18
ℹ todo 0
ℹ duration_ms 355.675288
```
