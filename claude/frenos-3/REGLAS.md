# Reglas · `frenos-3`: lo que enseñó `ciego-5`
Escritas antes que la pieza. Motor **1.3.1077**.

| Clase | Ejemplo | Qué ha de pasar |
|---|---|---|
| `varios` | «si gasto 90 el 21 y 40 el 26, ¿cuánto me queda?», «si compro 3 cosas de 40» | se suman las cantidades, no los días; el mes cierra con lo programado ya descontado y nombrado (ley 22) |
| `alcanza` | «¿cuánto me falta para pagar el alquiler?», «¿me alcanza para el agua?» | si alcanza: el pago, cuándo sale y con cuánto cierra el mes (lo contesta `../con-fecha`) |
| `sube` | «¿cuánto va a subir el alquiler?» | `porvenir` calla: el libro no lo sabe |
| `puedo` | «¿podré pagar todo la semana que viene?» | la lista de pagos calla |
| `me deben` | «¿pago el alquiler con lo que me deben?» | callan `porvenir` y `con-fecha` |
| `deudas` | «¿cuánto son mis deudas para marzo?» | la lista de pagos calla |
| `juntar` | «¿cuánto me falta para el alquiler de abril?» | `porvenir` calla |
| `más que` | «si gasto 50 más que en enero…» | callan las que solo cuentan los 50 |
| `y el 25` | «¿y el 25 qué?» | `cargo` no toma el día por dinero |

**Un freno no añade cifras.** Donde callo, contesta el motor, que a veces falla igual: eso no lo arreglo aquí, y se cuenta.

**Fuera de aquí:** «¿puedo pagar un alquiler de 600?» (un gasto nuevo de cada mes) va a `../cada-mes`.

**Examen, por idioma:** 10 de `varios`, 8 de `alcanza`, 21 trampas (3 por freno) y 24 que no deben cambiar. Ninguna frase repite las de `../ciego-5`. No las pasaré por la pieza antes de la corrida.

**Puerta, por idioma:** en `varios` y `alcanza`, más aciertos que el motor y que `../porvenir-3/junto.ts`, con 0 falsos; en las trampas, la frenada habla en 1 de 21 como mucho; de las 24, 0 cambios; lo guardado, ninguna a peor.
