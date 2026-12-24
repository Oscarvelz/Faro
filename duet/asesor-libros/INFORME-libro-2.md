# Libro 2 · independiente en dólares — el Asesor medido contra lo plantado

**Veredicto.** El Asesor sirve bien 641 de 1,000 turnos (64.1 %). 48 dan algo falso a la persona y 54 más dan una cifra
cierta pero de otra pregunta. Sin el error del signo de la tarjeta (aquí todo es dólar), lo que más falla es leer ingresos
y promedios, configurar topes y los préstamos o ahorros dichos sin persona o sin destino.

- Motor: Faro **1.3.1040** (`source` 65898ba2). Mismo arnés y juez que el libro 1 final.
- Libro: sintético, vista $, app en inglés (P03 y P08 con app en español), hoy 9 dic 2026 con diciembre a medias (la resta del mes va en −$3.58);
  freelance que sube y baja, clases $320, renta $520, dos tarjetas (Visa Oro $412.30, Mastercard $96.80), préstamo del carro $4,800 y del tío $300,
  retiro $150/mes, cuenta de ahorro $2,400, remesa al papá $120. Verdad calculada del JSON (`verdad.py`).
- 10 perfiles × 100 turnos juzgados. Preguntas escritas por mí como tester, por el lente de cada perfil, después de ver el libro 1.

## Números
| | turnos | bien | consulta | mal | falsos |
|---|---|---|---|---|---|
| Total | 1,000 | 641 | 58 | 301 | 48 (+54 cifras de otra pregunta) |

Por perfil (% bien): P06 deudas 78 · P09 conversadora 77 · P02 padre ocupado 76 · P03 tío jubilado 73 · P04 joven que textea 68 ·
P10 escéptico 61 · P08 remesa al papá 59 · P07 anotador 56 · P05 presupuestadora 49 · **P01 freelance bilingüe 44**.

Por territorio (% bien): A1 saldo 61 · A2 gasto 66 · **A3 ingresos 40** · A4 ahorro 100 · A5 deudas 77 · A6 cambio 48 · B1 ¿me alcanza? 65 ·
**B2 comparar/promedio 25** · B3 proyección 70 · B4 presupuesto 93 · C1 anotar 84 · C2 compuestos 41 · C3 borrar 61 · **C4 apartar 10** ·
C5 programar 73 · **C6 configurar 24** · C7 préstamos 84 · D1 hilos 80 · E1 consejo 42 · E2 trato 88.
Por forma: limpio 64 · corto 68 · largo 63 · **desliz 45** · pegado 70 (solo 27 turnos). Por lengua: inglés 66 · español 67 · Spanglish 55.

## Pronóstico (14:22:19 UTC, sha 1580366b…)
Registrada: 64.0 % bien, falsos 48, 14 de 20 territorios en banda. Final: 64.1 % (un turno). Fuera: A3, B2, E1 peores; A4, B4, D1 mejores.
Erré la forma (el desliz bajó 19 puntos, dije menos de 10; el pegado no bajó) y los perfiles (dije peor P05 o P07: fue P01; mejor P02 o P09: fue P06, con ellas detrás por 1–2 puntos).
Cambios después de ver la salida: «los últimos tres meses» acepta contar el mes en curso (6 verdades; el Asesor dio $240 y es lectura válida);
el juez reconoce «no veo ingresos» como NOENCONTRO (el libro sí tiene ingresos). Ninguna cifra plantada cambió.

## Hallazgos, del centro hacia afuera (conteos de este libro)
1. **Ingresos (A3, 24 ajenas).** «cuánto saqué del freelance» se lee como retiro de ahorros (17); «how much did I make last month» responde lo gastado; el ingreso por fuente responde el total.
2. **Mes pasado leído como este mes (16).** «how much went out last month», «two months ago», «in October» → «$963.58 went out this month».
3. **Promedios (B2, 20 fallan).** «average coffee per month» responde el café de este mes; «average fun stuff» cae en `gustos` (regla 50·30·20, $222.42, falso); «average on the vet» promedia solo el mes con línea ($95). «compare X this month vs last month» pide el monto para asentar (11).
4. **Cifras falsas.** «pesos» convierte como córdobas (12, contra tu ley); «subscriptions this month» → $0 (son $27.48); «gasolina el otro mes» → «este mes $0».
5. **Configurar (C6).** «monthly limit of 250 on fuel» se vuelve un **programa** de gasto mensual (8, falsos); el tope sin moneda pregunta la moneda (17; tu hueco 1).
6. **Préstamos y ahorro sin persona o sin destino.** «got a loan of 300» se asienta como préstamo que **me deben** (lado al revés); «i borrowed 300» se asienta sin persona (tu ley 7.0.2 pide consulta); «save 40 from my paycheck» se asienta como gasto y «guarda 40 del sueldo» como ingreso (7). Apartar a un destino nombrado pregunta de dónde sale (20; tu hueco 4).
7. **Compuestos sin verbo pierden una parte (6):** «lunch 18 and the store $67.30» sale con un solo borrador.
8. **Consejo con un hecho falso (7):** «tips pa ahorrar» → «no veo ingresos anotados en tu libro» (hay $960 este mes).
9. **No lo encuentra estando (24):** «takeout», «gimnasio», «cafecito» (nombre en español con app en inglés), «rent in October» («ese precio no está»), «clothes this» (pega «this» al nombre).
10. **Anotar y luego preguntar:** «gasté 67.30 dólares en comida» se asienta sin categoría y no cuenta en «comida» después; «spent $42 on groceries» sí entra (categoría Súper) y el total sube bien a $138.
11. **Silencios (132):** «if I buy X for N am I ok» (16), «whats my total», «total money», «cuál es mi deuda», «en qué puedo recortar», «cómo cierro el mes».

## Lo mismo en los dos libros (lo que se repite pesa más)
«pesos» convierte (10 + 12) · «saqué» = retiro de ahorros (18 + 17) · el mes pasado responde este mes · apartar pregunta el origen (14 + 20) ·
«guarda N del sueldo» se asienta como ingreso · borrar con referencia completa pregunta «¿Cuál?» (13 + 9) · el tope pide la moneda ·
lo anotado sin categoría no entra en la categoría nombrada después · «cuánto debo» lista las deudas sin dar el total.

## Lo que NO verifiqué
- La app en vivo ni el oído descargable (132 silencios tendrían sus fichas si está bajado).
- Los BIEN uno por uno; los borradores no se juzgan por concepto ni categoría.
- Escribí este libro después de ver el libro 1: comparte mis puntos ciegos y mi vocabulario.

## Huecos de ley que toca (no llené ninguno)
moneda sin marca (1) · origen al apartar (4) · «saqué» · «los últimos tres meses» con o sin el mes en curso · promedio sobre todos los meses
o solo los que tienen línea · «got a loan» sin persona ni institución.

## Después de la ley del 24 dic
Las claves de los seis puntos se ajustaron a la ley (ver `LEY-2026-12-24-claves.md`). Las cifras de arriba son las de la medición original; el rejuicio bajo la ley está en `resultados/*-ley-2026-12-24.*`.
