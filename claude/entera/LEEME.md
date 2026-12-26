# `entera`: la pregunta entera que empieza como una continuación
**PROPUESTO. Pasa su puerta en español. En inglés, no la doy por pasada:** 22 de 24 justos, pero una de esas 22 ya la había visto en mis pruebas, y sin ella son **21 de 23**, por debajo del listón. Motor **1.3.1078**. Aun así propongo que sustituya a lo anterior en conversación (`./junto.ts`, `junto28`, `Charla28`): en ninguna fila quedó peor.

## El fallo era mío
`../hilo-3` tomaba por continuación todo lo que empieza por «si gasto», «si compro», «dime», «con», «para» o «do». En conversación, esas preguntas **no llegaban nunca a mis piezas**, ni como primera frase: contestaba el motor solo. **Todas mis medidas en frases sueltas daban por servido algo que en la conversación no salía.** Lo destaparon los especímenes de `../especimenes-6`.

## Resultado
Bien es contestar lo mismo que a la frase suelta. Si esa respuesta es buena se mide en la carpeta de cada pieza, no aquí.

| Iguales a la frase suelta | antes (`../cada-mes`) | con `entera` | sin las frases ya vistas |
|---|---|---|---|
| Español, primera frase | 5 de 12 | **12 de 12** | 12 de 12 |
| Español, detrás de otra | 5 de 12 | **12 de 12** | 12 de 12 |
| Inglés, primera frase | 5 de 12 | **12 de 12** | 11 de 11 |
| Inglés, detrás de otra | 5 de 12 | **10 de 12** | 10 de 12 |
| Continuaciones que cambian, español | – | 0 de 16 | 0 de 12 |
| Continuaciones que cambian, inglés | – | 0 de 16 | 0 de 15 |

- **24 de 24 en español es un pleno: sospechoso.** Palabras, frases y pieza son de la misma mano.
- **Seis frases del examen estaban en mis pruebas** y pasaron por la pieza antes de medir. El pronóstico las lista. Al ir a sellarlo decía que ninguna había pasado; era falso y se corrigió antes del sello. De ahí sale `../coladas`, que corrige lo mismo en diez vetas anteriores.
- Las dos inglesas que fallan son del motor siguiendo el hilo anterior: «do I owe anything on the internet?» y «do I have savings?» detrás de otra pregunta. A la segunda contesta por los ahorros de enero.
- Pronostiqué 3 de 12 para lo de antes (fueron 5), 11 en español detrás de otra (12) y 12 en inglés (10).
- En lo guardado: de 6,224 turnos cambian 2, los dos a mejor. Las frases sueltas no cambian.

## No probado
- Preguntas enteras que empiezan por otras palabras de la lista de `Hilo`: «ahora», «solo», «then», «just», «now».
- Dictados y órdenes que empiecen por «dime» o «do».
- Falta medir las conversaciones viejas con el motor siguiendo el hilo: en `sigue`, «¿y si gasto 80?» sigue yendo al motor.

**Sigue:** `../recontraste-1078` con `junto28`; una ronda ciega en conversación, no en frases sueltas.

Cómo se rehace, en la 1.3.1078: `$R corre.ts` con `REPITE=1`, `CUENTA=1` o `VER=1`; `$R --test *.test.ts`.
