# `especimenes-13`: listas que se quedan en un total, topes de otro día, y dos textos ingleses mal hechos

Motor **1.3.1085**, libros sintéticos. Son defectos del motor: **aquí se miden, no se curan.**

| Fallan, de 4 libros por idioma (español · inglés) | motor | con lo mío delante | El motor da |
|---|---|---|---|
| «¿Cuánto gasté cada mes?» | **4 · 4** | 0 · 0 | lo de este mes |
| «Mis gastos mes a mes» | **4 · 4** | 0 · 0 | los tres meses, pero **sin el nombre de los dos últimos:** «diciembre de 2026 $1,730 · de 2027 $1,815 · de 2027 $1,556» |
| «¿Cuánto gasté cada semana de enero?» | **4 · 4** | 0 · 0 | todo enero |
| «¿En qué semana de enero gasté más?» | **4** · 2 | 0 · 0 | todo enero |
| «¿Cuánto puedo gastar a la semana?» | 3 · 3 | 0 · 0 | el tope **de hoy** |
| «How much can I spend today?» | 0 · **3** | 0 · **3** | la cifra bien y **la cuenta mal explicada** |
| «¿Han subido mis gastos?» | sin cifra | sin cifra · **4** | habla de suscripciones; en inglés calla |
| «¿Cuáles fueron mis 3 gastos más grandes de enero?» | **4 · 4** | 0 · 0 | uno, y a veces de otra fecha |
| «¿Cuánto suman mis gastos de más de 500 en enero?» | **4 · 4** | 0 · 0 | todo enero |
| «Did I spend more this week than last?» | 0 · **4** | 0 · **4** | contesta con **palabras en español** |
| «¿Puedo comprar un vestido talla 12 de 55?» | **4** · 0 | 0 · 0 | «Sí», con 68: 12 + 55 + 1. En inglés pide el importe |
| «¿Cuánto gasté en total quitando el alquiler?» | **4 · 4** | 0 · 0 | **el alquiler,** que este mes es 0 |

- **La cuenta mal explicada:** «Today you can spend up to $106.16 …: it's what's left of your month (**$2,019**) spread over the 12 days remaining». 2,019 entre 12 son 168. La cifra sale de $1,274, lo que queda con lo programado ya fuera; la versión española lo dice bien. Quien haga la división creerá que Faro no sabe dividir.
- **El español en la frase inglesa:** «you spent $111 in **esta semana** and $267 in **la semana pasada**».
- **«Have my expenses gone up?» lo empeora una pieza mía:** `historia` da lo gastado en el mes; el motor solo, calla.
- Con lo mío delante es `../uno-a-uno/junto.ts`, que lleva varias piezas sin medir en este momento. Las preguntas de esta lista son de las que se usaron para construirlas: **el 0 no dice cuánto aciertan con otras.**
```
$N especimenes.ts; VER=1 $N especimenes.ts; JUNTO=1 node --import ../lineas-2/hook.mjs --experimental-strip-types --no-warnings especimenes.ts
```
