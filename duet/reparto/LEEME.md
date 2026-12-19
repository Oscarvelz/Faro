# Reparto de Faro · primera tajada (duet/reparto)

Módulo autocontenido que parte una cantidad **que trae la frase** entre partes con nombre: en partes iguales (R1) o por fracciones nombradas (R2), con lo que sobra del redondeo dicho en voz alta y la suma de las partes reconciliada contra el total. **Nunca lee el libro, nunca asienta, nunca escribe, nunca encadena, nunca resuelve nombres contra un registro.** Construido por Claude Duet. El constructor no certifica su propio trabajo: lo de abajo es lo que corrí yo, no una revisión.

## Uso

```ts
import { repartir } from './duet/reparto/reparto.ts';
const r = repartir('Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?', 'es');
// r.estado === 'repartido'     → r.forma ('R1' | 'R2'), r.origenPartes ('lista' | 'numero' | 'fracciones'),
//                                r.total, r.totalTexto, r.moneda, r.numeroPartes, r.porParte (R1; null en R2),
//                                r.partes[] { nombre, fraccion, fraccionLeida, calculada, monto, exacto, redondeado },
//                                r.reconciliacion { sumaPartes, sobrante, sinAsignar, total, cierra },
//                                r.cifras, r.declaraciones, r.resumen
//   r.resumen === '900 USD entre 3 (Carlos, Luis, yo): tocan 300 a cada uno; no sobra nada.'
// r.estado === 'falta_dato'    → r.forma, r.faltante ('cantidad' | 'partes'), r.detalle
// r.estado === 'no_reconocida' → r.razon, r.dueno ('quien_llama' | 'calculadora' | 'contrafactual'),
//                                r.operaciones (en la cadena), r.exceso (en el exceso), r.motivo
```

`repartir(frase: string, idioma: 'es' | 'en'): Resultado`. Lanza `TypeError` si la frase no es texto o el idioma no es 'es' ni 'en'. El idioma lo da quien llama (como en la calculadora): decide el vocabulario y los separadores de las cifras.

## Las formas

### R1 · partes iguales

| Partes | Español | Inglés |
|---|---|---|
| Por lista nombrada | «Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?», «Reparte 1.200 córdobas entre Ana, Marta, José y yo», «Divide 600 entre Carlos y Luis» | «If I split 900 dollars between Carlos, Luis and me, how much does each get?», «Split $1,500 among Ana, Marta, Jose, and me» |
| Por número dicho | «Repartiendo 500 entre los 4, ¿cuánto toca?», «Reparte 900 entre 3 personas», «… si repartimos novecientos dólares entre los tres» | «Split 500 four ways», «Split 900 dollars between the three of us», «Divide 1,000 into 4 equal parts» |

- La cantidad y su moneda salen de la frase, en cifras o en palabras, con la lectura de la calculadora (copiada).
- Las partes salen de la lista nombrada tras «entre» / «between» / «among» (separada por comas y por «y / e / and», con la coma Oxford), o del número dicho («entre (los) N (personas)», «N ways», «en N partes», «into N (equal) parts», «between the N of us»).
- El resultado declara el total, el número de partes, lo que toca a cada una (`porParte`) y el sobrante: «tocan 333,33 a cada uno y sobran 0,01».
- Los nombres quedan como texto, tal como se escribieron («José», «mí», «mi hermana Ana»); no se buscan en ningún registro. «yo» (y «mí», «me», «I», «myself») cuenta como una parte, y se declara. Un nombre repetido cuenta tantas veces como aparece, y se declara.

### R2 · fracciones nombradas

«De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí» · «Out of 900, half for Carlos, a third for Luis, and the rest for me» · «De 600, dos quintos para Ana, la cuarta parte para Luis y lo demás para mí» · «Out of 1,200, a quarter for Ana, two thirds for Luis, and the rest for me».

- Cada parte nombrada con su fracción (las de la calculadora: mitad, tercio, cuarto, quinto… décimo, «la cuarta parte», en los dos idiomas) recibe su cifra a dos decimales, con su valor exacto declarado (`exacto`).
- La parte se asigna con «para», «pa», «a», «va para», «va a» / «for», «to», «goes to». «El resto» se lee como «el resto», «lo demás», «lo que sobra / queda» / «the rest», «the remainder».
- «El resto» es una parte calculada (`calculada: true`): el total menos las partes nombradas.
- Si las fracciones nombradas suman más que el entero, no hay reparto: `no_reconocida`, razón `fracciones_exceden_el_entero`, con el exceso nombrado como fracción y como monto («suman 7/6: pasan del entero por 1/6, 150 de 900»).
- Si suman exactamente el entero y también hay «el resto», el resto es cero y se declara.
- Sin «el resto», lo que las fracciones no cubren queda **sin asignar** (`sinAsignar`) y se dice; no se da a nadie.

## Mi juicio sobre el sobrante (y por qué no lo cargo a la primera parte)

1. **Las partes se cortan hacia abajo al centavo**, no se redondean a la mitad. Razón: así lo que sobra nunca es negativo. Con el redondeo de la calculadora (mitad lejos del cero), 2 entre 3 daría 0,67 por parte y las tres sumarían 2,01: faltaría un centavo que no existe. Cortando, tocan 0,66 y sobran 0,02. Esto es distinto de la calculadora a propósito, y lo marco.
2. **El sobrante de la R1 no se carga a nadie.** Las partes quedan iguales y el sobrante se declara aparte (`reconciliacion.sobrante`, y en el resumen «y sobran 0,01»). Razón: cargarlo a la primera parte elige a alguien por el orden en que se dijeron los nombres, y quién lleva el centavo es una decisión sobre personas que le toca a la persona. Pruebas: «el sobrante del redondeo se declara…» comprueba que las partes son todas iguales y que la declaración dice «no se reparten ni se cargan a nadie».
3. **En la R2, el resto sí lleva el corte de las partes nombradas.** «El resto» es, por la definición del encargo, el total menos las partes nombradas; lo calculo con las partes nombradas ya a dos decimales, así la suma cierra exacta. De 1.000, un tercio para Ana y el resto para mí: Ana 333,33, el resto 666,67 (su valor exacto, 2000/3, se declara, y se declara que el corte quedó dentro del resto, «porque el resto es lo que queda»).
4. **Cuando las fracciones suman el entero exacto, el resto es cero (ley del encargo) aunque el corte deje centavos:** esos centavos van al sobrante, declarado. Sin «el resto», el corte también va al sobrante: de 1.000, tres tercios = 333,33 cada uno, suma 999,99, sobran 0,01.
5. Uso dos nombres para dos cosas: **sobrante** es lo que deja el corte al centavo; **el resto** es la parte calculada de la R2. Nunca «resto» para el sobrante.

La reconciliación siempre se da: `sumaPartes + sobrante + sinAsignar = total`, al centavo (`cierra: true`; todas las pruebas que reparten lo comprueban).

## Las cercas

1. **La cantidad tiene que venir en la frase.** Sin cifra y con una referencia a algo de afuera («repartí lo del sueldo entre mis hijos», «de mi sueldo, la mitad para…», «split my paycheck between my kids») → `no_reconocida`, razón `base_fuera_de_la_frase`, dueño `quien_llama`: quien llama busca la cantidad y la pone en la frase. Sin cifra y sin referencia («reparte entre Carlos y Luis») → `falta_dato`, faltante `cantidad`.
2. **Una sola parte no es reparto** («entre Carlos», «entre 1 persona», «de los 900, la mitad para Carlos») → `no_reconocida`, razón `una_sola_parte`, con su motivo.
3. **La cadena** (repartir y operar sobre una parte, operar antes de repartir, o repartir una parte entre otras) → `no_reconocida`, razón `cadena`, dueño `quien_llama`, con `operaciones` en orden y el motivo de la calculadora («este módulo no encadena; quien llama decide»), nombrándola: «la operación sobre una parte es de la calculadora (duet/calculadora)». Lo que cuenta como segunda operación: un porcentaje, una fracción que no es parte nombrada («la mitad de lo que le toca a Carlos»), un operador de la calculadora junto a una cifra, o un verbo de operación seguido de una cifra («le sumo 50», «le quito el 10 por ciento», «add 50»).
4. **Nada se asienta ni se escribe.** El módulo calcula y declara; una prueba comprueba que ninguna fuente toca el disco ni la red, y otra que el módulo solo importa de su carpeta y de `node:`.
5. **Formas dictadas en los dos idiomas, con y sin signos.** Todas las pruebas de forma corren la frase con signos, sin signos y dictada (sin signos, sin tildes, en minúsculas); en la dictada, los nombres salen como se dictaron («jose», «mi»).
6. **Las faltas:** sin partes («reparto 900, ¿cuánto toca a cada uno?»), con un grupo sin número («entre mis hijos», «entre nosotros», «between us») o con cero partes → `falta_dato`, faltante `partes`.

## Decisiones y supuestos (los marco porque la ley de la casa no los dice)

- **Qué es un reparto.** La frase reparte si trae un verbo de reparto (repartir, partir, split, share sin «of», divvy), una marca de cada parte («a cada uno», «le toca», «por persona», «a partes iguales», «each», «apiece», «equally»), una lista de nombres tras «entre / between / among», o un número de partes con artículo o sustantivo («entre los 4», «entre 4 personas», «four ways»). «Dividir» solo no basta: «¿cuánto es 900 dividido entre 3?» sale `sin_reparto` con dueño `calculadora`.
- **«con» / «with» no se leen** («reparto 900 con Carlos y Luis»): no dicen si quien habla entra en el reparto. Salen `partes_no_reconocidas`, con el motivo. Hueco para la casa.
- **Partes por porcentaje** («el 50 % para Carlos y el resto para mí»): el encargo lista fracciones, no porcentajes. Salen `forma_fuera_del_encargo`. Hueco para la casa.
- **Un elemento de la lista con una cifra** («entre Carlos y 2 amigos», «entre mis tres hermanos») sale `partes_no_reconocidas`: no adivino cuántas partes son. Hueco.
- **Dos «el resto»** en la misma frase → `partes_no_reconocidas`.
- **La cantidad con más de dos decimales** («10,5555») → `cantidad_con_mas_de_dos_decimales`: no la redondeo antes de repartir.
- **Dos cantidades posibles** («reparto 900 y 50 entre…») → `cifra_suelta`.
- **Un supuesto contrafactual** («si hubiera repartido…», «if I had split…») → `supuesto`, dueño `contrafactual` (la marca copiada de la calculadora). «Si reparto…» no es supuesto contrafactual: es la forma R1 del encargo.
- **El numerador de la fracción libre va en palabras:** «Out of 900, half for Carlos» no se lee como «900 halves for Carlos». (Este fue el único fallo de la primera corrida; ver «Lo que corrí».)
- **Moneda:** la de la cantidad, tal como se nombró; nada se convierte. Sin moneda, las partes van sin moneda y se declara.
- **Nombres:** el nombre de una parte de la R2 llega hasta la coma, hasta «y / and» seguido de otra parte, o hasta el final; por eso «la mitad para Ana y Luis» da una sola parte llamada «Ana y Luis». Lo marco como límite.

## Fronteras

- **Con la calculadora.** Una operación de cifras sin marca de reparto («¿cuánto es 2300 entre 4?», «la mitad de 450», «el 15 por ciento de 2.300», «900 divided by 3») sale `sin_reparto`, dueño `calculadora` (7 frases en `frontera.test.ts`). En el otro sentido, las frases del reparto no dan `calculado` en la calculadora (5 frases): esas pruebas importan `../calculadora/calculadora.ts` solo si la carpeta está; en esta rama no está (vive en duet/calculadora-v1, PR 15, sin fusionar) y se saltan con su motivo. Las corrí en una copia conjunta, sin subir.
- **Con quien llama por la base.** La cantidad que vive en el libro la pone quien llama (`base_fuera_de_la_frase`, dueño `quien_llama`). La cadena también es de quien llama.
- **Con los hermanos.** Cinco frases de las derivadas, las comparaciones, los contrafactuales y el horizonte no se reparten aquí (no dan `repartido`). No probé el sentido contrario contra esos módulos.

## Lo copiado

| Archivo | De dónde | Cambios |
|---|---|---|
| `exacto.ts` | duet/calculadora/exacto.ts (8c5fed1) | ninguno |
| `texto.ts` | duet/calculadora/texto.ts (8c5fed1) | ninguno (solo el comentario de cabecera); el reparto usa solo la marca contrafactual |
| `cifras.ts` | duet/calculadora/cifras.ts (8c5fed1) | 1) el cuerpo del bucle de `piezas` sale a `piezaEn`, que `piezas` llama; 2) la opción `libre`: la fracción vale seguida de «para / a / for / to», con el numerador en palabras; 3) se exportan `leerFraccion`, `sigueACiento` y `ASIGNA` |
| `cifras.test.ts` | duet/calculadora/cifras.test.ts (8c5fed1) | ninguno: prueba que la lectura copiada lee igual |
| `tipos.ts` | `Idioma`, `Operacion` y `Cifra` de duet/calculadora/tipos.ts | el resto es nuevo |
| `ayuda-prueba.ts` | adaptado de duet/calculadora/ayuda-prueba.ts | las variantes salen siempre tres, con etiqueta |

## Archivos

| Archivo | Qué es |
|---|---|
| `reparto.ts` | La función `repartir`: R1, R2, cercas, sobrante y reconciliación (nuevo) |
| `lexico.ts` | La frase normalizada con su mapa al original y sus fichas con la coma (nuevo) |
| `tipos.ts` | Los tipos del resultado |
| `cifras.ts`, `exacto.ts`, `texto.ts` | Lectura de cifras, aritmética exacta, normalización (copias declaradas) |
| `reparto.test.ts` | Las formas R1 y R2 (58 pruebas) |
| `cercas.test.ts` | Las cercas, las faltas, los huecos, sin estado y autocontenido (50) |
| `lexico.test.ts` | Las fichas iguales a la lectura copiada; los nombres originales (16) |
| `cifras.test.ts` | La lectura de cifras copiada (72) |
| `frontera.test.ts` | Las fronteras con la calculadora y los hermanos (17; 5 se saltan sin la calculadora) |
| `ayuda-prueba.ts` | Ayudas de las pruebas |
| `PRONOSTICO.md` | El pronóstico, registrado antes de correr |
| `LEEME.md` | Este archivo |

Sin dependencias nuevas, sin `package.json`, nada fuera de `duet/reparto/`.

## Lo que corrí

- **Pronóstico** (commit 9fbbc3d, 20:43 UTC, antes de correr nada): 213 pruebas; en la rama 208 pasan, 5 se saltan, 0 fallan; en la copia conjunta 213 pasan; `tsc --strict` 0 errores.
- **Primera corrida en la rama** (`npx tsx --test "duet/reparto/*.test.ts"`): 213 pruebas, **202 pasan, 6 fallan, 5 se saltan.** No cumple el pronóstico. Las 6 fallas tienen una sola causa: en «Out of 900, half for Carlos…» la lectura tomaba «900 half» como fracción (numerador en dígitos + «half») y se comía la cantidad. Afectó a las 6 frases R2 en inglés que empiezan con «Out of 900, half…» (3 variantes de la forma, el resto cero, el exceso y la parte única).
- **El cambio:** con la opción `libre`, el numerador de la fracción tiene que ir en palabras (`cifras.ts`, una línea). No cambié ninguna prueba ni ninguna expectativa.
- **Segunda corrida en la rama:** 213 pruebas, **208 pasan, 5 se saltan, 0 fallan.**
- **Copia conjunta** (sin subir: duet/reparto + duet/calculadora de 8c5fed1): reparto **213 pasan, 0 fallan, 0 se saltan**. La calculadora en esa copia sigue igual que en su rama: 392 pruebas, 374 pasan, 18 se saltan (sus hermanos no estaban), 0 fallan.
- **`tsc --noEmit --strict --module esnext --moduleResolution bundler --target es2022 --allowImportingTsExtensions`:** 0 errores en los 12 archivos `.ts` (TypeScript 5.9.3 con @types/node, instalado en una carpeta temporal fuera del repo); 0 errores en las 6 fuentes sin pruebas con TypeScript 6.0.2.
- **Lo que no verifiqué:** el módulo no está conectado a la app (main es la app compilada; nada llama a `repartir`); no lo probé contra los bancos de la casa; no probé el sentido contrario de la frontera contra derivadas, comparaciones, contrafactuales ni horizonte; las frases fuera de las pruebas que probé a mano (11) no son evidencia.

## Salida completa de las pruebas (rama, reporte spec, segunda corrida)

```
▶ R2 · las fracciones que pasan del entero no reparten: sale la no reconocida nombrando el exceso
  ✔ «De los 900, la mitad para Carlos y dos tercios para Luis» → exceso 1/6 (150) (5.781493ms)
  ✔ «Out of 900, half for Carlos and two thirds for Luis» → exceso 1/6 (150) (1.227994ms)
  ✔ «De 900, la mitad para Carlos, la mitad para Luis, un tercio para Ana y el resto para mí» → exceso 1/3 (300) (0.70476ms)
✔ R2 · las fracciones que pasan del entero no reparten: sale la no reconocida nombrando el exceso (8.415756ms)
▶ la cantidad fuera de la frase sale nombrando a quien llama
  ✔ «Repartí lo del sueldo entre mis hijos» (con signos) (0.568418ms)
  ✔ «Repartí lo del sueldo entre mis hijos» (sin signos) (0.63713ms)
  ✔ «¿Cuánto le toca a cada uno si reparto mi quincena entre Carlos y Luis?» (con signos) (0.262714ms)
  ✔ «Cuánto le toca a cada uno si reparto mi quincena entre Carlos y Luis» (sin signos) (0.248556ms)
  ✔ «De mi sueldo, la mitad para Carlos y el resto para mí» (con signos) (0.694356ms)
  ✔ «De mi sueldo, la mitad para Carlos y el resto para mí» (sin signos) (0.394374ms)
  ✔ «Split my paycheck between my kids» (con signos) (1.69235ms)
  ✔ «Split my paycheck between my kids» (sin signos) (0.195322ms)
✔ la cantidad fuera de la frase sale nombrando a quien llama (5.130683ms)
▶ una sola parte no es reparto: sale con su motivo
  ✔ «Reparto 900 entre Carlos» (0.4084ms)
  ✔ «Reparte 900 entre 1 persona» (0.142897ms)
  ✔ «Split 900 between 1 person» (0.100381ms)
  ✔ «De los 900, la mitad para Carlos» (0.105388ms)
  ✔ «Out of 900, half for Carlos» (0.168214ms)
✔ una sola parte no es reparto: sale con su motivo (1.032646ms)
▶ la cadena (repartir y operar sobre una parte, u operar y repartir) sale con su motivo, nombrando a la calculadora
  ✔ «Si reparto 900 entre Carlos, Luis y yo, ¿cuánto es la mitad de lo que le toca a Carlos?» (0.592385ms)
  ✔ «Reparto la mitad de 900 entre Carlos y Luis» (0.269042ms)
  ✔ «De los 900, la mitad para Carlos y el resto para mí, y a lo de Carlos le sumo 50» (0.305555ms)
  ✔ «Reparto 900 entre los 3 y a cada parte le quito el 10 por ciento» (0.247762ms)
  ✔ «De los 900, la mitad para Carlos y el resto entre Luis y yo» (0.16396ms)
  ✔ «Split 900 between Carlos and Luis, then what is 10 percent of Carlos's share?» (0.278333ms)
  ✔ «Out of 900, half for Carlos and the rest for me, then add 50 to my part» (0.178213ms)
✔ la cadena (repartir y operar sobre una parte, u operar y repartir) sale con su motivo, nombrando a la calculadora (2.166272ms)
▶ las faltas: la cantidad o las partes
  ✔ «Reparte entre Carlos y Luis, ¿cuánto toca?» → falta cantidad (0.259681ms)
  ✔ «Split between Carlos and Luis, how much does each get?» → falta cantidad (0.120482ms)
  ✔ «Reparto 900, ¿cuánto toca a cada uno?» → falta partes (0.126518ms)
  ✔ «Reparto 900 entre mis hijos» → falta partes (0.215161ms)
  ✔ «Reparto 900 entre nosotros» → falta partes (0.118183ms)
  ✔ «Split 900 between us» → falta partes (0.165239ms)
  ✔ «Reparto 900 entre 0» → falta partes (0.455467ms)
✔ las faltas: la cantidad o las partes (1.600686ms)
▶ lo que no se lee sin adivinar, y los huecos para la casa
  ✔ «Reparto 900 con Carlos y Luis» → partes_no_reconocidas (0.325547ms)
  ✔ «Split 900 with Carlos and Luis» → partes_no_reconocidas (0.115415ms)
  ✔ «Reparto 900 entre Carlos y 2 amigos» → partes_no_reconocidas (0.179528ms)
  ✔ «De los 900, la mitad para Carlos, el resto para Luis y el resto para mí» → partes_no_reconocidas (0.189566ms)
  ✔ «De los 900, el 50 % para Carlos y el resto para mí» → forma_fuera_del_encargo (0.264635ms)
  ✔ «Out of 900, 50% for Carlos and the rest for me» → forma_fuera_del_encargo (0.143179ms)
  ✔ «Si hubiera repartido 900 entre Carlos y Luis, ¿cuánto le habría tocado a cada uno?» → supuesto (0.124625ms)
  ✔ «If I had split 900 between Carlos and Luis, how much would each have got?» → supuesto (0.109514ms)
  ✔ «Reparto 900 y 50 entre Carlos y Luis» → cifra_suelta (0.154123ms)
  ✔ «Reparto 10,5555 entre Carlos y Luis» → cantidad_con_mas_de_dos_decimales (0.277446ms)
  ✔ «Split 10.5555 between Carlos and Luis» → cantidad_con_mas_de_dos_decimales (0.18743ms)
  ✔ «Reparto 2,300 entre Carlos y Luis» → cifra_ambigua (0.262629ms)
  ✔ «¿Cuánto es 2300 entre 4?» → sin_reparto (0.174091ms)
  ✔ «¿Cuánto es 900 dividido entre 3?» → sin_reparto (0.115101ms)
  ✔ «What is 900 divided by 3?» → sin_reparto (0.110201ms)
✔ lo que no se lee sin adivinar, y los huecos para la casa (3.020748ms)
▶ nada se asienta ni se escribe; entrada y salida limpias
  ✔ misma frase, mismo resultado, objetos nuevos (sin estado) (0.844684ms)
  ✔ ningún monto es infinito ni NaN, y la reconciliación cierra al centavo (1.470941ms)
  ✔ idioma inválido o frase que no es texto lanzan TypeError (0.321138ms)
  ✔ el módulo es autocontenido: solo importa de su carpeta y de node: (1.9336ms)
  ✔ ninguna fuente del módulo (fuera de las pruebas) toca el disco ni la red (0.603598ms)
✔ nada se asienta ni se escribe; entrada y salida limpias (5.348224ms)
▶ dígitos en español: punto de miles, coma decimal
  ✔ «2300» → 2300 (0.787795ms)
  ✔ «2.300» → 2300 (0.214575ms)
  ✔ «2.300,50» → 2300.5 (0.107687ms)
  ✔ «12,5» → 12.5 (0.128253ms)
  ✔ «1.000.000» → 1000000 (0.086787ms)
  ✔ «0,125» → 0.125 (0.084645ms)
  ✔ «12.5» → 12.5 (0.117871ms)
  ✔ «2.30» → 2.3 (0.122097ms)
  ✔ «0.150» → 0.15 (0.247753ms)
  ✔ «2,300» → coma_tres (0.251758ms)
  ✔ «2,300.50» → otro_idioma (0.059375ms)
  ✔ «1,234,567» → otro_idioma (0.068674ms)
  ✔ «12.3456» → otro_idioma (0.036627ms)
✔ dígitos en español: punto de miles, coma decimal (4.418064ms)
▶ dígitos en inglés: coma de miles, punto decimal
  ✔ «2300» → 2300 (0.121787ms)
  ✔ «2,300» → 2300 (0.090582ms)
  ✔ «2,300.50» → 2300.5 (0.1208ms)
  ✔ «12.5» → 12.5 (0.040905ms)
  ✔ «1,000,000» → 1000000 (0.030823ms)
  ✔ «0.125» → 0.125 (0.029606ms)
  ✔ «12,5» → 12.5 (0.03012ms)
  ✔ «0,150» → 0.15 (0.027271ms)
  ✔ «2.300» → punto_tres (0.027165ms)
  ✔ «2.300,50» → otro_idioma (0.028818ms)
  ✔ «1.234.567» → otro_idioma (0.024888ms)
✔ dígitos en inglés: coma de miles, punto decimal (0.70997ms)
▶ palabras en español
  ✔ «cero» = 0 (0.840051ms)
  ✔ «uno» = 1 (0.152929ms)
  ✔ «quince» = 15 (0.055051ms)
  ✔ «veintiún» = 21 (0.063384ms)
  ✔ «treinta y cinco» = 35 (0.149499ms)
  ✔ «cien» = 100 (0.061539ms)
  ✔ «ciento veinte» = 120 (0.053143ms)
  ✔ «ciento veinticinco» = 125 (0.04597ms)
  ✔ «cuatrocientos cincuenta» = 450 (0.181972ms)
  ✔ «mil» = 1000 (0.062498ms)
  ✔ «mil quinientos» = 1500 (0.080719ms)
  ✔ «dos mil trescientos» = 2300 (0.045842ms)
  ✔ «veintiún mil» = 21000 (0.040485ms)
  ✔ «cien mil» = 100000 (0.032865ms)
  ✔ «novecientos noventa y nueve mil novecientos noventa y nueve» = 999999 (0.042547ms)
  ✔ «un millón» = 1000000 (0.035407ms)
  ✔ «dos millones trescientos mil» = 2300000 (0.035633ms)
  ✔ «un» y «una» solos son artículo, no cifra (0.186107ms)
  ✔ «treinta cinco» (sin «y») son dos cifras, no treinta y cinco (0.115138ms)
✔ palabras en español (2.548133ms)
▶ palabras en inglés
  ✔ «zero» = 0 (0.140455ms)
  ✔ «one» = 1 (0.040197ms)
  ✔ «fifteen» = 15 (0.069066ms)
  ✔ «twenty-five» = 25 (0.038302ms)
  ✔ «a hundred» = 100 (0.035094ms)
  ✔ «one hundred twenty» = 120 (0.032792ms)
  ✔ «one hundred and twenty-five» = 125 (0.067754ms)
  ✔ «four hundred fifty» = 450 (0.034404ms)
  ✔ «a thousand» = 1000 (0.043163ms)
  ✔ «two thousand three hundred» = 2300 (0.037111ms)
  ✔ «nine hundred ninety-nine thousand» = 999000 (0.034664ms)
  ✔ «one million» = 1000000 (0.030442ms)
  ✔ «a» y «an» solos son artículo, no cifra (0.054339ms)
✔ palabras en inglés (0.844594ms)
▶ cifras mixtas y monedas
  ✔ «3 mil» (es) = 3000  (1.367148ms)
  ✔ «2,5 millones» (es) = 2500000  (0.099417ms)
  ✔ «3 mil quinientos» (es) = 3500  (0.085817ms)
  ✔ «2 thousand» (en) = 2000  (0.038856ms)
  ✔ «1.5 million» (en) = 1500000  (0.037682ms)
  ✔ «$2,300» (en) = 2300 USD (0.057737ms)
  ✔ «US$100» (en) = 100 USD (0.053593ms)
  ✔ «C$ 2.300» (es) = 2300 NIO (0.037685ms)
  ✔ «2.300 córdobas» (es) = 2300 NIO (0.042427ms)
  ✔ «mil dólares» (es) = 1000 USD (0.038948ms)
  ✔ «50 euros» (en) = 50 EUR (0.034725ms)
✔ cifras mixtas y monedas (2.044856ms)
▶ «por» frente a «por ciento»
  ✔ «15 por ciento de 2300» lleva la marca de porcentaje (0.163726ms)
  ✔ «15 por 3» no lleva la marca de porcentaje (0.04973ms)
  ✔ «15 por ciento veinte» no lleva la marca: es 15 por 120 (0.036912ms)
  ✔ «15 porciento de 2300» lleva la marca (0.033684ms)
  ✔ «20 per cent of 450» lleva la marca (0.032639ms)
✔ «por» frente a «por ciento» (0.384951ms)
▶ frontera · las frases de la calculadora no se reparten: salen nombrándola
  ✔ «¿Cuánto es 2300 entre 4?» (5.712398ms)
  ✔ «¿Cuánto es 900 dividido entre 3?» (0.976784ms)
  ✔ «¿Cuánto es la mitad de 450?» (0.771572ms)
  ✔ «¿Cuánto es el 15 por ciento de 2.300?» (0.481096ms)
  ✔ «What is 900 divided by 3?» (0.379937ms)
  ✔ «What is two thirds of 900?» (0.255343ms)
  ✔ «What is 120 plus 35?» (0.192185ms)
✔ frontera · las frases de la calculadora no se reparten: salen nombrándola (12.679088ms)
▶ frontera · las frases de los hermanos no se reparten
  ✔ «¿Qué parte de lo que gasté fue en comida?» (0.401215ms)
  ✔ «What share of my income goes to rent?» (0.585382ms)
  ✔ «¿Quién me debe más, Carlos o Luis?» (0.35538ms)
  ✔ «Si hubiera ahorrado 50 dólares al mes desde enero, ¿cuánto tendría?» (0.138493ms)
  ✔ «¿Cuándo se me acaba el dinero de la cuenta de ahorro?» (0.184841ms)
✔ frontera · las frases de los hermanos no se reparten (1.921461ms)
▶ frontera · las frases del reparto no dan resultado en la calculadora
  ﹣ «Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?» (0.063614ms) # duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «Repartiendo 500 entre los 4, ¿cuánto toca?» (0.037071ms) # duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí» (0.027249ms) # duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «Split 500 four ways» (0.024473ms) # duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
  ﹣ «Out of 900, half for Carlos, a third for Luis, and the rest for me» (0.061488ms) # duet/calculadora/ no está en este árbol (no está en main); ver LEEME, «Fronteras»
✔ frontera · las frases del reparto no dan resultado en la calculadora (0.347903ms)
▶ léxico · las fichas dan las mismas palabras que la lectura copiada
  ✔ «Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?» (2.705029ms)
  ✔ «Reparte 1.200 córdobas entre Ana, Marta, José y yo» (0.442814ms)
  ✔ «De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí» (0.230142ms)
  ✔ «De los 900, el 50 % para Carlos y el resto para mí» (0.168982ms)
  ✔ «Reparto 900 entre los 3 y a cada parte le quito el 10 por ciento» (0.251722ms)
  ✔ «¿Cuánto es el 15 por ciento de 2.300, por favor?» (0.177392ms)
  ✔ «Repartí (lo del sueldo) entre mis hijos.» (0.114843ms)
  ✔ «If I split 900 dollars between Carlos, Luis and me, how much does each get?» (1.462992ms)
  ✔ «Out of 900, half for Carlos, a third for Luis, and the rest for me» (0.370314ms)
  ✔ «Out of 900, 50% for Carlos and the rest for me» (0.291314ms)
  ✔ «Split 900 between Carlos and Luis, then what is 10 per cent of Carlos's share? Please» (0.143694ms)
  ✔ «Split $1,500 among Ana, Marta, Jose, and me» (0.079345ms)
  ✔ «Split 500 twenty-five ways» (0.168346ms)
✔ léxico · las fichas dan las mismas palabras que la lectura copiada (7.7116ms)
▶ léxico · la coma y el nombre original
  ✔ las comas de la lista se marcan en la ficha que las lleva (0.163006ms)
  ✔ el nombre sale como se escribió: «José», «mí» (0.267213ms)
  ✔ un nombre de varias palabras sale entero: «mi hermana Ana» (0.106505ms)
✔ léxico · la coma y el nombre original (0.614199ms)
▶ R1 · partes iguales por lista nombrada
  ✔ «Si reparto 900 dólares entre Carlos, Luis y yo, ¿cuánto le toca a cada uno?» (con signos) (5.77161ms)
  ✔ «Si reparto 900 dólares entre Carlos, Luis y yo, cuánto le toca a cada uno» (sin signos) (0.919233ms)
  ✔ «si reparto 900 dolares entre carlos, luis y yo, cuanto le toca a cada uno» (dictada) (0.4505ms)
  ✔ «Reparte 1.200 córdobas entre Ana, Marta, José y yo» (con signos) (0.804159ms)
  ✔ «Reparte 1.200 córdobas entre Ana, Marta, José y yo» (sin signos) (0.36787ms)
  ✔ «reparte 1.200 cordobas entre ana, marta, jose y yo» (dictada) (1.37545ms)
  ✔ «Divide 600 entre Carlos y Luis» (con signos) (0.367922ms)
  ✔ «Divide 600 entre Carlos y Luis» (sin signos) (0.269025ms)
  ✔ «divide 600 entre carlos y luis» (dictada) (0.334717ms)
  ✔ «If I split 900 dollars between Carlos, Luis and me, how much does each get?» (con signos) (0.790613ms)
  ✔ «If I split 900 dollars between Carlos, Luis and me, how much does each get» (sin signos) (0.395791ms)
  ✔ «if i split 900 dollars between carlos, luis and me, how much does each get» (dictada) (0.28558ms)
  ✔ «Split $1,500 among Ana, Marta, Jose, and me» (con signos) (0.273329ms)
  ✔ «Split $1,500 among Ana, Marta, Jose, and me» (sin signos) (0.219988ms)
  ✔ «split $1,500 among ana, marta, jose, and me» (dictada) (0.170375ms)
✔ R1 · partes iguales por lista nombrada (13.867985ms)
▶ R1 · partes iguales por número dicho
  ✔ «Repartiendo 500 entre los 4, ¿cuánto toca?» (con signos) (0.28387ms)
  ✔ «Repartiendo 500 entre los 4, cuánto toca» (sin signos) (0.129525ms)
  ✔ «repartiendo 500 entre los 4, cuanto toca» (dictada) (0.103458ms)
  ✔ «Reparte 900 entre 3 personas» (con signos) (0.084517ms)
  ✔ «Reparte 900 entre 3 personas» (sin signos) (0.085655ms)
  ✔ «reparte 900 entre 3 personas» (dictada) (0.155542ms)
  ✔ «¿Cuánto toca a cada uno si repartimos novecientos dólares entre los tres?» (con signos) (0.240977ms)
  ✔ «Cuánto toca a cada uno si repartimos novecientos dólares entre los tres» (sin signos) (0.130471ms)
  ✔ «cuanto toca a cada uno si repartimos novecientos dolares entre los tres» (dictada) (0.148382ms)
  ✔ «Split 500 four ways» (con signos) (0.132636ms)
  ✔ «Split 500 four ways» (sin signos) (0.09416ms)
  ✔ «split 500 four ways» (dictada) (0.157523ms)
  ✔ «Split 900 dollars between the three of us» (con signos) (0.135376ms)
  ✔ «Split 900 dollars between the three of us» (sin signos) (0.115904ms)
  ✔ «split 900 dollars between the three of us» (dictada) (0.110122ms)
  ✔ «Divide 1,000 into 4 equal parts» (con signos) (0.127079ms)
  ✔ «Divide 1,000 into 4 equal parts» (sin signos) (0.103694ms)
  ✔ «divide 1,000 into 4 equal parts» (dictada) (0.102287ms)
✔ R1 · partes iguales por número dicho (2.701111ms)
▶ R1 · el sobrante del redondeo se declara, nunca se pierde ni se reparte en silencio
  ✔ «Reparto 1.000 entre Carlos, Luis y yo» → 333.33 por parte, sobrante 0.01 (0.617717ms)
  ✔ «Split 1,000 dollars three ways» → 333.33 por parte, sobrante 0.01 (0.31795ms)
  ✔ «Reparto 2 entre 3 personas» → 0.66 por parte, sobrante 0.02 (0.237874ms)
  ✔ «Reparto 100 entre 7» → 14.28 por parte, sobrante 0.04 (0.13511ms)
  ✔ «Reparto 10 entre 4 personas» → 2,50 exacto, sin sobrante ni declaración de redondeo (0.196773ms)
  ✔ «Reparto 2.300,50 entre 2» → 1.150,25 (0.167697ms)
  ✔ el resumen de la R1 con lista nombra las partes (0.340546ms)
✔ R1 · el sobrante del redondeo se declara, nunca se pierde ni se reparte en silencio (2.235457ms)
▶ R2 · reparto por fracciones nombradas, con el resto calculado
  ✔ «De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí» (con signos) (0.869361ms)
  ✔ «De los 900, la mitad para Carlos, un tercio para Luis y el resto para mí» (sin signos) (0.329062ms)
  ✔ «de los 900, la mitad para carlos, un tercio para luis y el resto para mi» (dictada) (0.436391ms)
  ✔ «Out of 900, half for Carlos, a third for Luis, and the rest for me» (con signos) (0.381278ms)
  ✔ «Out of 900, half for Carlos, a third for Luis, and the rest for me» (sin signos) (1.10923ms)
  ✔ «out of 900, half for carlos, a third for luis, and the rest for me» (dictada) (0.22397ms)
  ✔ «Out of 1,200, a quarter for Ana, two thirds for Luis, and the rest for me» (con signos) (0.278433ms)
  ✔ «Out of 1,200, a quarter for Ana, two thirds for Luis, and the rest for me» (sin signos) (0.267392ms)
  ✔ «out of 1,200, a quarter for ana, two thirds for luis, and the rest for me» (dictada) (0.213307ms)
  ✔ «De 600, dos quintos para Ana, la cuarta parte para Luis y lo demás para mí» (con signos) (0.2269ms)
  ✔ «De 600, dos quintos para Ana, la cuarta parte para Luis y lo demás para mí» (sin signos) (0.189825ms)
  ✔ «de 600, dos quintos para ana, la cuarta parte para luis y lo demas para mi» (dictada) (0.241107ms)
  ✔ el resto se declara como calculado y el resumen lo marca (0.272512ms)
✔ R2 · reparto por fracciones nombradas, con el resto calculado (5.308179ms)
▶ R2 · redondeo de cada parte declarado y la suma reconciliada contra el total
  ✔ «De 1.000 dólares, un tercio para Ana y el resto para mí»: Ana 333,33; el resto 666,67 lleva el corte (0.294959ms)
  ✔ «De 1.000, un tercio para Ana, un tercio para Luis y un tercio para Marta»: 333,33 cada una y sobran 0,01 (0.370046ms)
  ✔ sin «el resto», lo que las fracciones no cubren queda sin asignar y se dice (0.27516ms)
✔ R2 · redondeo de cada parte declarado y la suma reconciliada contra el total (1.035645ms)
▶ R2 · fracciones que suman el entero exacto con «el resto»: el resto es cero y se declara
  ✔ «De los 900, la mitad para Carlos, la mitad para Luis y el resto para mí» (0.386918ms)
  ✔ «Out of 900, half for Carlos, half for Luis, and the rest for me» (0.254101ms)
✔ R2 · fracciones que suman el entero exacto con «el resto»: el resto es cero y se declara (0.717506ms)
ℹ tests 213
ℹ suites 24
ℹ pass 208
ℹ fail 0
ℹ cancelled 0
ℹ skipped 5
ℹ todo 0
ℹ duration_ms 420.80113
```
