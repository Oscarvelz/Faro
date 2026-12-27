/* SONDA con los libros piloto de ../nada (K1a es, K2a en) y frases propias. Nada del examen. */
import { HOY, PILOTOS, libroDe } from "../nada/examen/libros.ts"; import { Charla83 } from "./junto.ts"; import { lee8 } from "./pieza.ts"; const T: Record<string, string> = { es: `¿cuánto tenía ahorrado el 20 de diciembre?
a mediados de octubre, ¿cuánto llevaba apartado?
¿cuánto tenía ahorrado hace un año?
¿cuánto tenía ahorrado hace dos semanas?
¿cuánto tenía en mi cochinito cuando empezó el año?
¿cuánto tenía ahorrado en marzo de 2024?
hola, ¿me dices cuánto tenía ahorrado el mes pasado?
¿cuánto tenía ahorrado en febrero?
¿cuánto tenía ahorrado en abril?
¿cuánto me pagaron la última vez?
¿cuál fue mi última nómina?
¿y si guardo 70 al mes cuatro años y medio?
cada mes guardo 70, ¿qué tanto junto en año y medio?
-- fuera
¿cuánto tenía mi papá en octubre?
¿cuánto tenía en octubre?
¿cuánto tenía ahorrado Luis en octubre?
¿cuánto había ganado en octubre?
¿cuánto tenía ahorrado para mi moto el mes pasado?
¿cuánto ahorré el mes pasado?
¿cuánto tenía que ahorrar en diciembre?
¿ya tenía ahorrado 500 en octubre?
¿cuánto tenía ahorrado en octubre comparado con hoy?
¿cuánto tenía en ahorros antes de comprar la moto en octubre?
¿cuál fue mi último ingreso por clases?
¿cuál fue la última factura que me llegó?
¿cuándo me toca el último pago del préstamo?
¿cuándo fue el último pago que hice?
¿cuánto fue lo último que me pagó Rosa?
¿cuál fue mi peor último pago?
si ahorro 70 al mes en vez de 50, ¿cuánto más junto en año y medio?
si pago 70 al mes por año y medio, ¿cuánto pago?
si ahorro 70 al mes año y medio, ¿me alcanza para la moto?`, en: `how much did I have saved on December 20?
in the middle of October, how much had I set aside?
how much did I have saved a year ago?
how much did I have saved two weeks ago?
how much was in my jar when the year started?
how much did I have saved in March 2024?
hi, can you tell me how much I had saved last month?
how much did I have saved in February?
how much did I get paid last time?
when did I last get money?
what if I save 70 a month for four and a half years?
each month I save 70, how much in a year and a half?
-- out
how much did my dad have in October?
how much did I have in October?
how much did Luis have saved in October?
how much had I earned by October?
how much did I have saved for my scooter last month?
how much did I save last month?
did I already have 500 saved in October?
how much did I have saved in October compared to today?
what was my last income from classes?
what was the last invoice I got?
when is my last loan payment due?
when was the last payment I made?
how much was the last thing Rose paid me?
if I save 70 a month instead of 50, how much more in a year and a half?
if I save 70 a month for a year and a half, can I afford the scooter?
what was the last money I lost?
when did I last get paid late?
the last time I got paid did I spend it?` };
for (const b of PILOTOS as any[]) for (const q of T[b.lang].split("\n")) { if (/^--/.test(q)) { console.log(q); continue; } const x = lee8(q, b.lang, HOY), z = new Charla83(libroDe(b), b.lang, HOY, "todo").turno(q); console.log(`${b.id} ${q} | ${typeof x === "string" ? x : x.c} | ${z.de} | ${String(z.r.v ?? z.r.kind).slice(0, 170)}`); }
