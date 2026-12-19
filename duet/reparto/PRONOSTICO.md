# Pronóstico del reparto (primera tajada: R1 y R2)

Registrado el 2026-12-19 a las 20:43 UTC, con el código y las pruebas escritos y **antes de correr nada** (ni pruebas, ni ensayos, ni el verificador de tipos). Rama duet/reparto-v1 sobre main (b7cd262; main se movió desde c9f830e, la base de los módulos anteriores). El conteo de pruebas sale de leer los archivos de prueba, no de correrlos.

Orden de las corridas que siguen a este registro:
1. `npx tsx --test "duet/reparto/*.test.ts"` en la rama.
2. La misma corrida en una copia conjunta, sin subir, con `duet/calculadora/` (rama duet/calculadora-v1, 8c5fed1) presente.
3. `tsc --noEmit --strict` sobre las fuentes del módulo, con las mismas opciones que la calculadora (`--module esnext --moduleResolution bundler --target es2022 --allowImportingTsExtensions`).

## Conteos

| Archivo | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `reparto.test.ts` (R1 por lista y por número, sobrante, R2, resto calculado, resto cero) | 58 | 58 | 0 | 0 |
| `cercas.test.ts` | 50 | 50 | 0 | 0 |
| `lexico.test.ts` | 16 | 16 | 0 | 0 |
| `cifras.test.ts` (copiado de la calculadora sin cambios) | 72 | 72 | 0 | 0 |
| `frontera.test.ts`, en la rama | 17 | 12 | 5 | 0 |
| **Total en la rama** | **213** | **208** | **5** | **0** |
| Total en la copia conjunta | 213 | 213 | 0 | 0 |

- `tsc --strict`: 0 errores.
- Las 5 que se saltan en la rama son las 5 frases del reparto pasadas por la calculadora; en la copia conjunta, la calculadora no da `calculado` con ninguna.

## Cifras pronosticadas

- R1 por lista: 900 USD entre Carlos, Luis y yo = **300** cada uno, sin sobrante; 1.200 NIO entre 4 = **300**; 600 entre Carlos y Luis = **300**; 900 USD entre Carlos, Luis and me = **300**; $1,500 entre 4 = **375**.
- R1 por número: 500 entre los 4 = **125**; 900 entre 3 personas = **300**; novecientos dólares entre los tres = **300**; 500 four ways = **125**; 900 between the three of us = **300**; 1,000 into 4 equal parts = **250**.
- Sobrante: 1.000 entre 3 = **333,33** y sobran **0,01** («tocan 333,33 a cada uno y sobran 0,01»); 1,000 three ways = **333.33**, left over **0.01**; 2 entre 3 = **0,66**, sobran **0,02**; 100 entre 7 = **14,28**, sobran **0,04**; 10 entre 4 = **2,50** exacto; 2.300,50 entre 2 = **1.150,25**.
- R2: de 900, la mitad / un tercio / el resto = **450 / 300 / 150** (el resto calculado); en inglés igual; de 1,200, a quarter / two thirds / the rest = **300 / 800 / 100**; de 600, dos quintos / la cuarta parte / lo demás = **240 / 150 / 210**.
- R2 con redondeo: de 1.000, un tercio para Ana y el resto = **333,33 / 666,67** (sin sobrante; el resto lleva el corte); tres tercios de 1.000 = **333,33** cada uno, suma **999,99**, sobran **0,01**; la mitad y un tercio de 900 sin «resto» = **450 / 300**, **150 sin asignar**.
- Resto cero: la mitad, la mitad y el resto de 900 = **450 / 450 / 0**, declarado.
- Exceso: la mitad + dos tercios de 900 → no reconocida, exceso **1/6 = 150** (es y en); la mitad + la mitad + un tercio + resto de 900 → exceso **1/3 = 300**.
- Base fuera de la frase (4 frases × 2): `base_fuera_de_la_frase`, dueño quien llama.
- Parte única (5 frases): `una_sola_parte`.
- Cadena (7 frases): `cadena`, dueño quien llama, el motivo nombra la calculadora; operaciones leídas: «repartir» + «la mitad» (2 frases), + «sumo», + «quito» y «por ciento» (3 operaciones), + «repartir una parte», «split» + «percent», «split» + «add».

## Dónde puedo fallar

La lectura de la lista con la coma Oxford y en la variante dictada; dónde para un nombre de la R2 ante «y el resto»; el orden de las operaciones en el motivo de la cadena; el texto exacto de las declaraciones que las pruebas comparan letra por letra; la igualdad de las fichas con `palabras` en «por favor» y los guiones; y el verificador de tipos estricto (no lo corrí nunca sobre este código).
