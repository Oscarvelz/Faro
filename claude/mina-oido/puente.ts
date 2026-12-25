/* EL PUENTE DE LENGUAS · la persona pregunta «electricity» y su libro dice «Luz». Diccionario cerrado: los nombres bilingües de la propia app
 * (LABELS de defaults.ts) y una lista general de gastos y fuentes de una casa. Solo traduce hacia un nombre que YA está en el libro; si no lo hay, no inventa. */
import { LABELS, makeNamer } from "@/lib/faro/defaults.ts";
import { pliega, type Lang } from "../tajadas-oido/manos.ts";
const LISTA = `luz,electricidad,energia,energia electrica,corriente,recibo de luz,recibo de la luz|electricity,electric bill,electricity bill,power bill,light bill,power
agua,recibo del agua|water,water bill
gas,gas propano,cilindro de gas|gas,cooking gas,propane
gasolina,combustible,nafta,diesel|gasoline,fuel,gas,petrol
internet,wifi|internet,wifi,internet bill
celular,movil,recarga,recargas,plan del celular|cell phone,mobile,phone,phone bill,cell
telefono,telefono fijo|phone,landline,telephone
cable,television,tele,tv|cable,tv,television
renta,alquiler,arriendo|rent
hipoteca|mortgage
despensa,super,supermercado,mandado,viveres|groceries,grocery,supermarket,food shopping
comida,alimentos,alimentacion|food
restaurante,comer afuera|restaurant,eating out,dining out,dining
comida rapida|fast food
cafe,cafecito,cafeteria|coffee
pan,panaderia|bread,bakery
pan dulce|sweet bread,pastry
leche|milk
carne,carniceria|meat,butcher
pollo|chicken
fruta,verdura,frutas y verduras|fruit,vegetable,produce
tortilla|tortilla
pizza|pizza
dulce,golosina|candy,sweet
refresco,gaseosa,bebida|soda,soft drink,drink
cerveza,cervecita,birra|beer
licor,trago|liquor,booze,alcohol
cigarro,cigarrillo|cigarette
taxi,carrera|taxi,cab,taxi ride
bus,autobus,pasaje|bus,bus fare
transporte|transport,transportation
transporte publico|public transport,transit
parqueo,estacionamiento|parking
mecanico,taller|mechanic,car repair
repuesto|part,spare part
llanta|tire
seguro|insurance
seguro del carro,seguro de auto|car insurance,auto insurance
medicina,medicamento,farmacia,remedio|medicine,med,medication,pharmacy,drugstore
medico,doctor|doctor,medical
dentista|dentist
hospital,clinica|hospital,clinic
salud|health
ropa|clothe,clothing
zapato|shoe
uniforme|uniform
colegio,escuela,colegiatura|school,tuition,school fee
universidad|college,university
utiles,utiles escolares|supply,school supply
libro|book
juguete|toy
panal|diaper
gimnasio,gym|gym,fitness
cine,pelicula|movie,cinema
concierto,evento|concert,event
fiesta|party
entretenimiento,diversion|entertainment,fun
suscripcion|subscription
viaje|travel,trip
hotel|hotel
boleto,entrada|ticket
regalo|gift,present
flor|flower
lavanderia|laundry
peluqueria,barberia,corte de pelo|haircut,barber,hairdresser
maquillaje|makeup
belleza|beauty,grooming
jabon|soap
higiene|toiletry,hygiene
limpieza|cleaning,cleaning supply
mueble|furniture
herramienta|tool
pintura|paint
reparacion|repair
mantenimiento|maintenance
mascota|pet
perro|dog
gato|cat
veterinario|vet
impuesto|tax
comision|fee,commission
remesa,envio|remittance,money sent home
ahorro|saving
negocio|business
inventario,mercaderia|inventory,stock
personal|personal
familia|family
casa,hogar|home,house
salario,sueldo,quincena,nomina|salary,paycheck,wage,pay
pension,jubilacion|pension,retirement
consultoria|consulting
reposteria,postre|baking,dessert
costura|sewing
clase,tutoria|tutoring,class,lesson
freelance,trabajo independiente|freelance
diseno|design
carpinteria|carpentry
jardineria|gardening
fotografia|photography
musica|music
mesada|allowance
beca|scholarship
bono,aguinaldo|bonus
propina|tip
venta|sale`;
const ART = /^(?:(?:el|la|los|las|lo|mi|mis|un|una|the|my|a) )+/;
const uno = (w: string) => { if (w.length < 4) return w; const x = w.replace(/y$/, "i"); return /ss$/.test(x) ? x : x.replace(/(?:es|s|e)$/, ""); };
/** Un nombre sin artículos, tildes ni plural. */
export const raiz = (s: string) => pliega(s).replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim().replace(ART, "").split(" ").map(uno).join(" ");
const G: { es: string[]; en: string[] }[] = [...LISTA.split("\n").map((l) => { const [a, b] = l.split("|"); return { es: a.split(",").map(raiz), en: b.split(",").map(raiz) }; }), ...Object.values(LABELS).filter((x: any) => !/^(otros?|other)$/i.test(x.es)).map((x: any) => ({ es: x.es.split(" / ").map(raiz), en: x.en.split(" / ").map(raiz) }))];
const DONDE = new Map<string, number[]>(); G.forEach((g, i) => { for (const w of new Set([...g.es, ...g.en])) DONDE.set(w, [...(DONDE.get(w) ?? []), i]); });
export type Nombre = { nombre: string; raiz: string; lado: "gasto" | "entra"; orden: 0 | 1 | 2 };
export type Libro = { nombres: Nombre[]; deben: string[]; debo: string[] };
/** Lo que las piezas miran del libro: cómo se llaman las cosas y quién me debe. Ni montos ni fechas. */
export function mira(libro: any): Libro {
  const m = new Map<string, Nombre>(), pon = (n: string, lado: "gasto" | "entra", orden: 0 | 1 | 2) => { const r = raiz(n ?? ""); if (!r || /^(otro|other)$/.test(r)) return; const k = lado + r, v = m.get(k); if (!v || v.orden > orden) m.set(k, { nombre: n.trim(), raiz: r, lado, orden }); }, lang: Lang = libro.settings?.lang ?? "es";
  const N = makeNamer(libro.structure, lang);
  for (const x of Object.values(libro.months ?? {}) as any[]) for (const l of x.lines ?? []) { const lado = String(l.kind).startsWith("income") ? "entra" : "gasto"; pon(l.concept, lado, 0); if (lado === "gasto") { if (l.subId) pon(N.sub(l.subId), lado, 1); if (l.categoryId) pon(N.cat(l.categoryId), lado, 2); } }
  return { nombres: [...m.values()], deben: (libro.lent ?? []).map((x: any) => x.person), debo: (libro.loans ?? []).map((x: any) => x.lender) };
}
/** El nombre del libro al que se refiere una palabra: el mismo, o su par en la otra lengua, o un sinónimo de casa. null si no está o si hay dos igual de buenos. */
export function enLibro(palabra: string, L: Libro, lado?: "gasto" | "entra"): Nombre | null {
  const r = raiz(palabra), N = L.nombres.filter((n) => !lado || n.lado === lado), ya = N.filter((n) => n.raiz === r); if (ya.length) return ya.length === 1 ? ya[0] : null;
  const g = DONDE.get(r) ?? [], c = N.filter((n) => g.some((i) => G[i].es.includes(n.raiz) || G[i].en.includes(n.raiz))); if (!c.length) return null; const o = Math.min(...c.map((n) => n.orden)), b = c.filter((n) => n.orden === o); return b.length === 1 ? b[0] : null;
}
/** Busca en la frase el nombre más largo que lleve al libro. trozo = las palabras que lo dicen. */
export function halla(t: string, L: Libro): { n: Nombre; trozo: string; resto: string } | null {
  const w = t.split(" "); for (let k = 4; k >= 1; k--) for (let i = 0; i + k <= w.length; i++) { const s = w.slice(i, i + k).join(" "); if (k > 1 && (ART.test(s + " ") && ART.test(w[i] + " ") || /^(de|del|en|a|por|on|in|for|of|to)$/.test(w[i]) || /^(de|del|en|a|por|on|in|for|of|to|el|la|the)$/.test(w[i + k - 1]))) continue; if (k === 1 && /^(gas(?:to|tos|te|ta|tado)?|pago|entradas?|ventas?|sales?|class|personal|part|pay|power|sweet|present|fun|book)$/.test(s) && !L.nombres.some((n) => n.raiz === raiz(s))) continue; const n = enLibro(s, L); if (n) return { n, trozo: s, resto: [...w.slice(0, i), n.lado === "gasto" ? "@gasto" : "@entra", ...w.slice(i + k)].join(" ") }; }
  return null;
}
const FES = new Set("el la los las de del que en mi mis cuanto cuanta cuantos cuantas quien quienes a con por para se me le les lo es son esta este estos un una y o si no gaste gasto gastos gastado pague debo debe deben he ha he sido fue plata dinero dame dime total mes ano ayer hoy semana pasado pasada".split(" ")), FEN = new Set("the of my in on for how much many did do does i have has what who is are was were to from it me give and this that last month week year spend spent spending money total owe owes yesterday today paid pay cost up out".split(" "));
/** En qué lengua viene la frase; en empate, la de la app. */
export function lengua(q: string, app: Lang): Lang { let e = 0, i = 0; for (const w of pliega(q).replace(/[^a-z ]+/g, " ").split(/\s+/)) { if (FES.has(w)) e++; if (FEN.has(w)) i++; } return e > i ? "es" : i > e ? "en" : app; }
