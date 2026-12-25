# Pronóstico y reglas, escritos antes de correr

Versión: **main 1.3.1059** (dist `4ab44a8f57ea142ce39f558cf83c4b1b408ac118`), fuente `c2dac758e6f452373afb351daded2cc270150c5a`.
Libro: 95,040 turnos, 24 perfiles sintéticos (6 con la app en inglés), 3,960 por perfil. Hoy del libro: jueves 24 de diciembre de 2026.

## Pronóstico (porcentaje del anillo)

| anillo | turnos | falso | bien | resto |
|---|---:|---:|---:|---:|
| 1 | 11,520 | 5–12 | 58–72 | 20–35 |
| 2 | 24,000 | 7–15 | 52–68 | 22–38 |
| 3 | 17,280 | 11–21 | 45–62 | 22–40 |
| 4 | 42,240 | 13–24 | 45–62 | 20–38 |
| total | 95,040 | 10–19 | 50–64 | 22–38 |

Patrones que espero ver entre los falsos:
1. orden con preludio u otra forma contestada como pregunta, o parada en «¿Lo asiento?» sin borrador;
2. «sí» escrito que no asienta (fallo 17): la caja solo asienta con el botón, así que con borrador pendiente espero 0 bien;
3. pago del préstamo sin atarlo al préstamo (fallo 31);
4. «saqué» sin fuente, «me prestaron» sin persona: borrador adivinado;
5. ausencia servida donde hay dato, en categorías, Tipo, Clase y fuentes;
6. la Clase (perfiles P13 y P22) casi toda mala: el lector no lee esa marca;
7. ganancia: el bruto servido como ganancia, o la neta sin sus dos cifras.
Votos: espero las cuatro cabezas por encima de cero; CIUDADANO, la que menos vota.

## Reglas del juez (selladas en `juez.py`)

- Una clase por turno. Se lee el veredicto y la nota; las piezas del desglose no cuentan. Valor absoluto, ±2 centavos (los promedios, ±1.00).
- **bien**: el juego de cifras de la clave completo y con sus avisos (cuotas aparte, sin categoría aparte, mes o semana parcial, capital e interés). Si falta un aviso, **a medias**. En una pregunta sin periodo vale el mes en curso o todo el libro.
- **falso**: cifra que no es, ausencia donde hay dato, cero o cifra antes del inicio (fallo 22), solo convertida (39, 41), sí/no al revés, pregunta tomada como orden, orden contestada como pregunta, borrador donde hay que preguntar, operación/monto/moneda/fecha/lado equivocados. También el total servido cuando se pidió un periodo.
- **otra pregunta** (conv. 1): responde otro periodo o tema, o no lleva la marca de lo preguntado.
- «lo que tengo»: sin decir las deudas aparte, a medias; si falta el ahorro o niega tener dinero, falso; lo demás es hueco H1.
- Orden con el acto correcto y otro concepto: a medias. `Pago del préstamo`: exige quedar atado al préstamo.
- «sí» en cadena: con confirmación pendiente debe asentar; si calla, mudo; si contesta otra cosa o dice «asentado» sin escribir, falso. Sin nada pendiente, no asentar es bien.
- «revisar» tiene que acabar en cero.

## Huecos nombrados ANTES de correr (sin fallo; no los lleno)

H1 efectivo en mano en «cuánto tengo» · H2 «promedio» sin periodo · H3 lo apartado dentro de «gasté» · H4 pendientes que no son cuotas en «lo que me queda» · H5 persona de la remesa solo en el concepto · H6 «¿cuánto vendí?» sin periodo · H7 plataforma, cortes o freelance como venta · H8 pregunta ambigua · H9 lo sin categoría en el nivel de arriba · H10 dos categorías con el mismo nombre · **H11 (nuevo, lo nombro yo): el preludio («mira», «oye», «hey») asentado como concepto del movimiento**.

## Lo que miré de la fuente antes de sellar

Solo para copiar el camino de la caja: `ask()` de `ask-box.tsx`, los tipos de `relato.ts`, `types.ts` y `debts.ts`, y en `libreta.ts` el texto de la confirmación. Por eso los pronósticos 2 y 6 no son a ciegas. No abrí RELEASES ni materiales de curas.
Humo del corredor antes del sello: seis frases que no están en el libro («buenas», «borra el último movimiento», «compré un paraguas en C$ 77.77», «crea categoría jardinería», «qué es un presupuesto», «exporta todo»). No cambié el libro ni las claves por lo que salió.
