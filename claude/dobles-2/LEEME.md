# `dobles-2`: dos o tres preguntas en una frase, sin negar lo que el libro sabe

Motor **1.3.1085**, libros sintéticos, sobre `../kilos-4`. **Sustituye a `../dobles`**, que en `../ciego-10` dijo «no lo sé contestar con tu libro» de cosas que el libro sabe.

## Veredicto
**En español pasa la puerta. En inglés no: en 2 de 27 se calla una mitad sin decirlo.**

| De 27 por idioma | español | inglés |
|---|---|---|
| Completas: motor · `../kilos-4` · `../dobles` · **esto** | 5 · 5 · 7 · **26** | 4 · 4 · 7 · **25** |
| Falta una y no se dice | 20 · 19 · 12 · **0** | 19 · 18 · 10 · **2** |
| Falsos, contando la negativa falsa | 2 · 3 · 8 · **0** | 2 · 3 · 8 · **0** |
| Trampas que cambian, de 24 | **0** | **0** |

- **Ninguna respuesta del motor que ya era buena se estropea.** `../dobles` estropeaba 5 en `../ciego-10`.
- **Lo guardado:** cambian 2 de 14,104 filas, las 2 a mejor, y 0 de 6,224 turnos.

## Qué hace
| Dicen | Contesta |
|---|---|
| «¿Cuánto me deben y quiénes?» | el total, y cada persona con lo suyo |
| «¿Cuánto gasté en cerveza en octubre y cuándo fue?» | la cifra, y «fue el 12 y el 17 de octubre de 2026» |
| «¿Cuánto gasté en colegio en octubre y fue más que en noviembre?» | las dos cifras, y «sí: fue más» |
| «¿Cuánto gasté en agosto, cuánto en septiembre y cuánto en octubre?» | las tres |
| «¿Cuánto debo, y mi hermano cuánto debe?» | lo tuyo, y de lo otro, que no se sabe |

**Los días y las personas salen del libro solo si suman, al centavo, la cifra que ya se dio.** «No lo sé contestar con tu libro» queda para lo que es de otra persona o del mundo; de lo demás se dice «no te lo he contestado».

## Lo que falla
- **Inglés, 2:** «…and what percent of the total was it?» y «how much have I spent this month, and last month how much was it?». Sigue contestando media pregunta, como el motor.
- **Español, 1:** en «cuánto entró, cuánto gasté y cuánto quedó» dice que lo último no lo ha contestado. El motor sí entiende «cuánto me quedó».

## Lo que salió mal, mío
- **El sello E no vale:** lo hice y lo subí con el examen sin armar, porque un libro no tenía deudas. El bueno es el **F**, también anterior a la pieza.
- La primera pasada por lo guardado añadía «no te lo he contestado» a 3 respuestas que ya lo decían. Lo arreglé antes del sello B, y por eso esas filas son material de construcción.

## No está probado
Las formas del examen son las de `REGLAS.md`, y las escribí yo: **esto es casi un pleno, y sospechoso.** Falta ronda ciega. «¿Cuánto gasté en enero y febrero?» sigue siendo una sola pregunta, y a «¿cuánto gasté en café y en agua en enero?» el motor da solo una cosa.

## Rehacerlo
```
H="node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings"
REPITE=1 $H corre.ts; CUENTA=1 $H corre.ts; VER=1 $H corre.ts; CHARLAS=1 $H corre.ts
for p in 0 1 2 3: FILAS=1 PARTE=$p TROZOS=<carpeta> $H corre.ts; FILAS=1 TROZOS=<carpeta> $H corre.ts
```
Lo propuesto, junto: `junto.ts` (`junto51`, `Charla51`), con `../lineas-2/hook.mjs`.
