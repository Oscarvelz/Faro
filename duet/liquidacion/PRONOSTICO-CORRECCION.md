# Pronóstico de la corrección: la pregunta inversa (forma propia) y la cerca del plazo en la forma directa

Registrado el 2026-12-19, por orden de la casa sobre la rama duet/liquidacion-v1, **antes de tocar el código y antes de correr nada** (ni pruebas, ni ensayos, ni compilación). Este archivo se sube a la rama en su propio commit, antes del código de la corrección. Libro: `libro-prueba.ts`, hoy = 2026-12-19.

## Lo que la corrección hace (declarado antes de medir)

1. **La forma inversa** (`liquidacion_inversa`): la frase pregunta por el abono (marcas de Klaus, asentadas por la casa: «cuánto tengo que / debo / necesito abonar o pagar», «how much do I need to / should I pay»; se suma «cuánto abono», la frase del propio hueco 3) y trae un plazo: un conteo («en 12 meses», «in a year», «in 6 months») o un mes nombrado («para salir en diciembre», «by December»).
   - Abono = deuda ÷ número de pagos, en centavos enteros **hacia arriba**; el último pago es lo que queda tras los pagos completos (deuda − abono × (pagos − 1)), menor o igual al abono; si la división es exacta, todos los pagos son iguales y el resultado lo dice.
   - Regla del día, la de la forma directa: el pago k cae en hoy + k meses; la fecha del último pago sale de ahí.
   - Mes nombrado: los pagos se cuentan desde el mes siguiente a hoy hasta ese mes inclusive; si ese mes (en el año en curso) no queda después del mes de hoy, el plazo rueda al año siguiente y se declara. Con año explícito, no hay rueda: un mes con año ya pasado sale como falta `plazo`.
   - Sin plazo, con plazo en cero o con plazo en pasado sin rueda posible: falta `plazo`, con su motivo. La entidad, la deuda y la cerca del interés se heredan de la forma directa sin cambios.
2. **La cerca en la forma directa**: una cifra seguida de «meses» o «months» es un plazo y nunca se lee como abono (en `leerAbono`, esa cifra sale de las candidatas; si era la única, el abono no se nombra y manda el ritmo del libro o su falta, como en cualquier frase sin abono).
3. Las tres frases medidas del hueco 3 se vuelven pruebas de la forma inversa.

## Conteos pronosticados

| | Pruebas | Pasan | Saltan | Fallan |
|---|---|---|---|---|
| Los 5 archivos actuales (`liquidacion`, `formas`, `cercas`, `frontera`, `cifras`) | 172 | 156 | 16 | 0 |
| `inversa.test.ts` (nuevo) | 18 | 18 | 0 | 0 |
| **Total en la rama** | **190** | **174** | **16** | **0** |

Las 172 actuales quedan verdes **sin mover ninguna expectativa**: ninguna frase actual trae una cifra seguida de «meses»/«months» como abono, y ninguna trae la marca inversa. Las 16 que saltan son las de la frontera sin los vecinos presentes, como en la v1. Compilación estricta (`tsc --noEmit --strict`) sin errores, pronosticada.

## Cifras pronosticadas (hechas a mano)

- **Las tres del hueco 3** (Visa, deuda 4,737.00 USD):
  - «¿Cuánto tengo que abonar al mes para salir de la deuda de la Visa en 12 meses?» → forma inversa, **12 pagos de 394.75** (4,737 ÷ 12 = 394.75, exacto), último pago **2027-12-19**. Hoy da 395 pagos: queda curado.
  - «How much do I need to pay a month to pay off the Visa in a year?» → lo mismo: 12 pagos de 394.75, exacto, último **2027-12-19**. Hoy responde al ritmo del libro (32 pagos): queda curado.
  - «¿Cuánto tengo que abonar para terminar de pagar la Visa en 12 meses?» → lo mismo. Hoy da falta `abono`: se resuelve como inversa.
- **Marta en 12 meses** (deuda 500.00): abono = ⌈50,000 ÷ 12⌉ centavos = **41.67**; 11 pagos completos y un último de 50,000 − 41.67×11 en centavos = **41.63**; último pago **2027-12-19**.
- **Visa en 6 meses / in 6 months**: 4,737 ÷ 6 = **789.50** exacto, 6 pagos, último **2027-06-19**.
- **Carlos, «how much should I pay … in 10 months»**: 1,500 ÷ 10 = **150.00** exacto, 10 pagos, último **2027-10-19**.
- **Mes nombrado con rueda**: «para salir en diciembre» y «by December», con hoy 2026-12-19 → diciembre de 2027 (rueda declarada), **12 pagos**; la Visa sale en 394.75 exacto, último **2027-12-19**.
- **Mes nombrado sin rueda**: con hoy = 2027-01-15, «para salir en marzo» → pagos de febrero y marzo: **2 pagos**; Carlos (1,500.00) sale en **750.00** exacto, último **2027-03-15**.
- **Mes con año ya pasado**: «en diciembre de 2026» con hoy 2026-12-19 → falta `plazo` (sin rueda, por traer año).
- **Sin plazo** («¿Cuánto tengo que abonar al mes para terminar de pagar la Visa?») → falta `plazo`, sola. **Plazo en cero** («en 0 meses») → falta `plazo`.
- **La cerca heredada**: la inversa con «3 % de interés» → `no_reconocida`, razón `interes`. «Mastercard» sola en la inversa → falta `entidad` con las dos. Luis en la inversa → `ya_en_cero`, con la forma inversa y sin pagos.
- **La cerca del plazo en la directa**: «¿Cuándo termino de pagar la Visa en 12 meses?» (sin marca inversa) → el 12 no se lee como abono: manda el ritmo del libro, **150.00 al mes, 32 pagos**, último **2029-08-19** (no 395 pagos).
- **Lafise (LIBRO_UNA) en 10 meses**: 750 ÷ 10 = **75.00** exacto, 10 pagos, entidad por `unica_del_libro`.

## Dónde puedo fallar

La marca inglesa con «pay a month» dentro (la frase trae una frecuencia que no es el abono buscado); que la cerca del plazo coma una cifra legítima en alguna frase actual; el conteo del mes nombrado cuando el mes nombrado es el mes en curso; y que alguna prueba actual dependa sin decirlo de que «12 meses» se lea como cifra suelta.
