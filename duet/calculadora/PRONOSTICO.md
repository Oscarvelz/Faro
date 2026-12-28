# Pronóstico de la calculadora (primera tajada)

Registrado el 2026-12-19 a las 19:31 UTC, con el código y las pruebas escritos y **antes de correr nada** (ni pruebas, ni ensayos, ni el verificador de tipos). Rama duet/calculadora-v1 sobre main (c9f830e). El conteo de pruebas sale de leer los archivos de prueba, no de correrlos.

Orden de las corridas que siguen a este registro:
1. `npx tsx --test "duet/calculadora/*.test.ts"` en la rama.
2. La misma corrida en una copia conjunta, sin subir, con `duet/derivadas/` (rama -v2), `duet/contrafactual/` (rama -v3) y `duet/comparaciones/` (rama -v1) presentes.
3. `tsc --noEmit --strict` sobre las fuentes del módulo.

## Conteos

| Archivo | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| `calculadora.test.ts` (formas, redondeo, palabras, «por», moneda) | 191 | 191 | 0 | 0 |
| `cercas.test.ts` | 98 | 98 | 0 | 0 |
| `cifras.test.ts` (lectura de cifras) | 72 | 72 | 0 | 0 |
| `frontera.test.ts`, en la rama | 31 | 13 | 18 | 0 |
| **Total en la rama** | **392** | **374** | **18** | **0** |
| Total en la copia conjunta | 392 | 392 | 0 | 0 |

- `tsc --strict`: 0 errores.
- Las 18 que se saltan en la rama son las 6 frases de la calculadora pasadas por cada hermano (3 × 6); en la copia conjunta, ninguno de los tres hermanos da cifra con ellas.

## Cifras pronosticadas

- «el 15 por ciento de 2.300» = **345**, paso «15 por ciento de 2.300 = 0,15 × 2.300 = 345»; «20 percent of 450» = **90**, paso «20 percent of 450 = 0.2 × 450 = 90».
- Fracciones: la mitad de 450 = **225**; un tercio de 900 = **300**; la cuarta parte de 1.000 = **250**; tres cuartos de 800 = **600**; dos tercios de 900 = **600**; y sus pares en inglés iguales.
- Dos cifras: 2300 entre 4 = **575**; 15 por 3 = **45**; 120 más 35 = **155**; 500 menos 125 = **375**; y sus pares en inglés iguales.
- Redondeo: 100 entre 3 = **33,33** (redondeado, exacto 100/3); 2 entre 3 = **0,67**; 1 entre 8 = **0,13** (0,125, la mitad lejos del cero); 12,5 % de 333 = **41,63**; 0 menos 0,005 = **-0,01**. Exactos con decimales sin declaración: 45 entre 4 = 11,25; 45 entre 2 = 22,50.
- «15 por ciento veinte» = **1.800** (15 × 120); «15 por cien de 2.300» = **345** con la declaración.
- División por cero (6 frases): falta `divisor_distinto_de_cero`, sin campo de resultado.
- Cadenas (7 frases): `cadena`, dueño quien llama, con el número de operaciones (2, salvo «15 por 3 por 2 menos 1» = 3).
- Porcentaje o fracción de algo del libro (10 frases): `base_fuera_de_la_frase`, dueño derivadas en 7 y contrafactuales en 3 (verbo de supuesto).

## Dónde puedo fallar

La lectura de palabras en inglés con «and» y guiones, los números grandes en español («novecientos noventa y nueve mil…», «dos millones trescientos mil»), la cuenta de imports de la prueba de autocontenido, y el verificador de tipos estricto (no lo corrí nunca sobre este código).
