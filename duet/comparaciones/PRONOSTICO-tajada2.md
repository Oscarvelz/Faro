# Pronóstico de la tajada 2 (forma C4), registrado antes de correr las pruebas

Escrito y guardado en un commit propio antes de la primera corrida de cualquier prueba de esta tajada. El único chequeo previo fue `tsc` (tipos), que no corre pruebas. A diferencia de la tajada 1, no corrí sondas a mano antes: las cifras esperadas son cuentas a mano sobre el libro de prueba.

## Conteo

- Tajada 1 (sin tocar): 192 pruebas, las mismas 155 pasan y 37 se saltan, ninguna expectativa movida.
- Tajada 2, `costumbre.test.ts`: 66 pruebas nuevas (especímenes 12, periodos y variantes 8, cero 3, empate 2, historial 4, periodo 5, tasa 4, declaraciones y entrada 2, frontera con marca 8, frontera D3 8, sin marca 2, módulos hermanos 8).
- **En la rama:** 258 pruebas, 213 pasan, 0 fallan, 45 saltadas (37 de la tajada 1 y 8 de la C4 que necesitan `duet/derivadas/` y `duet/contrafactual/`).
- **En la copia conjunta** (con `duet/derivadas-v1` 6742472 y `duet/contrafactual-v3` 821ed9b al lado): 258 pruebas, 253 pasan, 0 fallan, 5 «todo» (el hueco de la tajada 1).

## Cifras esperadas (hoy = 2026-12-19)

| Frase | Medido | Base | Típico | División | Respuesta |
|---|---|---|---|---|---|
| ¿Gasté más en comida este mes que de costumbre? | 90.00 (dic 1–19, 19 días) | 300.00 (sep–nov, 91 días) | 300 ÷ 91 × 19 = 62.64 | días | sí, por 27.36 |
| ¿Gasté menos en transporte el mes pasado que lo normal? | 60.00 (nov) | 160.00 (ago–oct) | 160 ÷ 3 = 53.33 | meses | no, por 6.67 |
| Did I spend more on food this month than usual? | 90.00 | 300.00 | 62.64 | días | sí |
| Was my spending on gas lower than usual last month? | 80.00 (nov) | 60.00 (ago–oct) | 20.00 | meses | no, por 60.00 |
| … en noviembre … | 80.00 | 220.00 (ago–oct) | 73.33 | meses | sí, por 6.67 |
| … la semana pasada … | 90.00 (dic 7–13) | 300.00 | 23.08 | días | sí |
| … esta semana … | 0.00 (dic 14–19) | 300.00 | 19.78 | días | no |
| cine este mes | 0.00 | 100.00 | 20.88 | días | no, cero medido |
| luz el mes pasado (libro C4) | 40.00 | 120.00 | 40.00 | meses | empate |
| sueldo este mes | 1,500.00 | 4,500.00 | 939.56 | días | sí |
| todo el gasto este mes | 180.00 | 1,410.00 | 294.40 | días | no |

## Lo que espero de los módulos hermanos (se mira en la copia conjunta, fuera de las pruebas)

- Las derivadas responden `sin_forma` a las 4 frases de la C4 sin «cuánto más» (lo afirman 4 pruebas).
- Las derivadas **sí** toman «¿Cuánto más gasté en comida este mes que de costumbre?» por su marca «cuánto más» y piden un periodo: un solape nuevo, que reportaré, no una prueba.
- Los contrafactuales responden `no_es_contrafactual` a las 4 frases de la C4.

## Riesgos

- Que la lectura del frente deje alguna palabra de más en una frase dictada o en inglés («lower», «than»), y la cifra salga como frente ausente.
- Que el periodo «en diciembre» no salga cortado en hoy, o que la base de «la semana pasada» no sea septiembre–noviembre.
