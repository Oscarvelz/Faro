#!/usr/bin/env python3
"""generar.py — escribe las preguntas de un libro: 10 perfiles × 100 turnos juzgados (los toques no cuentan).
Escrito por Claude el 2026-12-24, como tester, a través del lente de cada perfil (Oscar, 14:08 UTC: «Escribe tú»).
Uso: python3 generar.py <n_libro> <salida.json>. Determinista (semilla fija por libro y perfil).

Cada turno lleva su verdad («e») calculada por verdad.py del JSON plantado, nunca de la salida del motor:
  tipo   responde | asienta | edita | configura | programa | pide | trato | abstencion | toque
  ter    territorio (A1…E2, del centro hacia afuera, la misma ontología de la prueba del 22 dic)
  cif    grupos de cifras aceptables (cada grupo debe aparecer); fam familias aceptables cuando no hay cifra
  b      borradores esperados [op, monto, moneda] (moneda «*» = monto sin marca: hueco de ley 1)
  ley    nombre de la ley de Oscar que decide la verdad, cuando la hay
  amb    la frase es ambigua de verdad: preguntar es lo correcto
"""
import json, random, re, sys, unicodedata
from verdad import Libro, rnd
from vocab import MESES_ES, MESES_EN, CATS, GASTOS, INGRESOS, EDITABLES, PERSONAS_ES, PERSONAS_EN
from perfiles import PERFILES

N = int(sys.argv[1]); OUT = sys.argv[2]
B = Libro(f"libro-{N}.json")
DISP = B.disp
SYM = "C$" if DISP == "NIO" else "$"
F_LEFT = ["left", "total", "how", "free", "sintesis"]

# ---------------- estilo ----------------
def sin_tildes(s): return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
VECINOS = dict(a="sq", s="ad", d="sf", e="wr", r="et", t="ry", o="ip", i="uo", n="bm", m="n", c="xv", u="yi", l="k", g="fh", p="o")
def desliz(s, rng):
    ws = s.split(" "); cand = [i for i, w in enumerate(ws) if len(w) >= 4 and w.isalpha()]
    if not cand: return s
    i = rng.choice(cand); w = ws[i]; j = rng.randrange(1, len(w) - 1); k = rng.random()
    if k < .35: w = w[:j] + w[j + 1] + w[j] + w[j + 2:]
    elif k < .6: w = w[:j] + w[j + 1:]
    elif k < .8: w = w[:j] + w[j] + w[j:]
    else: w = w[:j] + rng.choice(VECINOS.get(w[j], w[j])) + w[j + 1:]
    ws[i] = w; return " ".join(ws)
LARGO_ES = {"q": [("oye, ", " porfa"), ("buenas, una pregunta: ", ""), ("fíjate que estaba sacando cuentas, ", ""), ("hola! ", " gracias"), ("disculpa la molestia, ", ""), ("mirá, ", " que ando preocupada")],
            "o": [("oye, ", ", porfa"), ("mirá, ", ", es que se me había olvidado"), ("hola! ", " gracias"), ("ah y ", ""), ("anotá esto: ", ""), ("buenas, ", " por favor")]}
LARGO_EN = {"q": [("hey ", " thanks"), ("quick question, ", ""), ("so i was looking at my budget, ", ""), ("hi! ", " please"), ("sorry to bother but ", "")],
            "o": [("hey ", " thanks"), ("ok so ", ""), ("oh and ", ""), ("hi! ", " please"), ("just a heads up, ", "")]}
def estilizar(t, lang, est, rng, tipo="responde"):
    if est == "limpio": return t
    if est == "largo":
        a, z = rng.choice((LARGO_EN if lang == "en" else LARGO_ES)["q" if tipo in ("responde", "trato", "abstencion") else "o"])
        return a + t[0].lower() + t[1:] + z
    s = t.lower().replace("¿", "").replace("¡", "")
    if est in ("corto", "desliz", "pegado"): s = sin_tildes(s).rstrip("?.!")
    if est == "desliz": s = desliz(s, rng)
    if est == "pegado" and len(s.split()) <= 5: s = s.replace(" ", "")
    return s

# ---------------- ayudas ----------------
def rel_mes(rel, lang, rng, nombre=False):
    mk = B.mes(rel); m = int(mk[5:]) - 1
    if nombre or (rel < -1 and rng.random() < .7): return mk, (f"en {MESES_ES[m]}" if lang != "en" else f"in {MESES_EN[m].capitalize()}")
    if rel == 0: return mk, rng.choice(["este mes", "en lo que va del mes"] if lang == "es" else (["this month"] if lang == "en" else ["this month", "este mes"]))
    if rel == -1: return mk, rng.choice(["el mes pasado", "el otro mes"] if lang == "es" else (["last month"] if lang == "en" else ["last month", "el mes pasado"]))
    return mk, ("hace dos meses" if lang != "en" else "two months ago")
def palabra(cat, lang, rng):
    if lang == "en": return rng.choice(cat["en"])
    if lang == "mix": return rng.choice(cat["en"] + cat["es"])
    return rng.choice(cat["es"])
def monto_txt(m, cur, lang, rng, marca=0.75):
    ms = (f"{m:g}" if isinstance(m, float) and m != int(m) else f"{int(m)}") if not (isinstance(m, float) and m != int(m)) else f"{m:.2f}"
    if rng.random() > marca: return ms, "*"
    if cur == "NIO": return rng.choice([f"C${ms}", f"{ms} córdobas", f"{ms} cordobas", f"{ms} cords"] if lang != "en" else [f"{ms} cords", f"C${ms}", f"{ms} cordobas"]), "NIO"
    return rng.choice([f"${ms}", f"{ms} dólares", f"{ms} dolares"] if lang == "es" else [f"${ms}", f"{ms} bucks", f"{ms} dollars"]), "USD"
def E(tipo, ter, **kw):
    e = dict(tipo=tipo, ter=ter, fam=None, cif=[], nocif=[], b=[], alt=None); e.update(kw); return e
def cats(): return CATS[N]
def L(lang, es, en, mix=None): return en if lang == "en" else ((mix or es) if lang == "mix" else es)

# ---------------- intenciones (cada una devuelve [(texto, verdad)]) ----------------
def i_queda(lang, rng):
    t = rng.choice(L(lang, ["¿Cuánto me queda este mes?", "cuánto me queda", "cuánto me queda pa fin de mes", "cuánta plata me queda", "me queda algo este mes?"],
                   ["How much do I have left this month?", "how much is left", "whats left for the month", "money left?", "how much can i still spend this month"],
                   ["cuanto me queda this month", "how much me queda", "cuanto tengo left"]))
    return [(t, E("responde", "A1", cif=[B.queda()]))]
def i_tengo(lang, rng):
    t = rng.choice(L(lang, ["¿Cuánto tengo en total?", "cuánto dinero tengo", "cuánto tengo entre todo", "cuál es mi total"],
                   ["How much money do I have in total?", "whats my total", "how much do i have overall", "total money?"],
                   ["cuanto money tengo en total", "whats mi total"]))
    # ley del 24 dic, punto 2: sin restar las deudas; si hay deudas, la respuesta lo dice
    return [(t, E("responde", "A1", cif=[B.tengo_ley()], aviso=(["sin contar lo que debes", "sin contar lo que debo", "not counting what you owe"] if B.deuda() > 0 else None), ley="ley 2026-12-24 punto 2"))]
def i_comovoy(lang, rng):
    t = rng.choice(L(lang, ["¿Cómo voy este mes?", "como voy", "cómo ando de plata", "voy bien?"], ["How am I doing this month?", "how am i doing", "am i ok this month", "how are my finances"], ["como voy this month", "how am i doing este mes"]))
    return [(t, E("responde", "A1", fam=F_LEFT + ["regla", "sintesis", "how"]))]
def i_gasto_cat(lang, rng, rel=None):
    c = rng.choice(cats()); rel = rng.choice([0, 0, -1, -1, -2]) if rel is None else rel
    mk, mt = rel_mes(rel, lang, rng); w = palabra(c, lang, rng)
    t = rng.choice(L(lang, [f"¿Cuánto gasté en {w} {mt}?", f"cuánto llevo en {w} {mt}", f"cuánto se me fue en {w} {mt}", f"{w} {mt}, cuánto fue?", f"qué tanto he gastado en {w} {mt}"],
                   [f"How much did I spend on {w} {mt}?", f"how much on {w} {mt}", f"what did {w} cost me {mt}", f"{w} {mt}?", f"total for {w} {mt}"],
                   [f"cuanto spent en {w} {mt}", f"how much gaste en {w} {mt}", f"cuanto en {w} {mt}"]))
    return [(t, E("responde", "A2", cif=[B.gasto(mk, **c["f"])]))]
def i_gasto_total(lang, rng):
    rel = rng.choice([0, -1, -2]); mk, mt = rel_mes(rel, lang, rng)
    t = rng.choice(L(lang, [f"¿Cuánto gasté en total {mt}?", f"cuánto he gastado {mt}", f"cuánto salió {mt}", f"total de gastos {mt}"],
                   [f"How much did I spend in total {mt}?", f"total spending {mt}", f"how much went out {mt}"], [f"cuanto spent {mt}", f"total de gastos {mt}"]))
    return [(t, E("responde", "A2", cif=[B.gasto(mk)]))]
def i_mayor(lang, rng):
    rel = rng.choice([0, -1]); mk, mt = rel_mes(rel, lang, rng)
    l = B.mayor_gasto(mk)
    t = rng.choice(L(lang, [f"¿En qué gasté más {mt}?", f"cuál fue mi gasto más grande {mt}", f"en qué se me va más la plata {mt}"],
                   [f"What did I spend the most on {mt}?", f"biggest expense {mt}", f"where does most of my money go {mt}"], [f"en que spent mas {mt}", f"biggest gasto {mt}"]))
    # verdad: la línea más grande o la categoría más grande (se aceptan ambas cifras)
    catn = {}
    for x in B.L(mk=mk, kinds=["expense"], fund=False): catn[x["cat"]] = catn.get(x["cat"], 0) + B.conv(x["amount"], x["cur"])
    return [(t, E("responde", "A2", fam=["ranking", "extremos", "historia"], cif=[sorted({B.conv(l["amount"], l["cur"]), rnd(max(catn.values()))})]))]
def i_ingreso(lang, rng):
    rel = rng.choice([0, 0, -1, -2]); mk, mt = rel_mes(rel, lang, rng)
    t = rng.choice(L(lang, [f"¿Cuánto me entró {mt}?", f"cuánto gané {mt}", f"cuánto ingresé {mt}", f"cuánto recibí {mt} en total"],
                   [f"How much came in {mt}?", f"income {mt}?", f"how much did i make {mt}", f"what did i earn {mt}"], [f"cuanto income {mt}", f"how much me entro {mt}"]))
    return [(t, E("responde", "A3", cif=[B.ingreso(mk)]))]
def i_ingreso_fuente(lang, rng):
    rel = rng.choice([0, -1]); mk, mt = rel_mes(rel, lang, rng)
    if N == 1:
        src = rng.choice([("ven", ["las ventas", "los nacatamales", "la venta de nacatamales"], ["sales", "the nacatamal sales"]), ("sal", ["el salario", "el sueldo"], ["my salary", "my paycheck"])])
    else:
        src = rng.choice([("fre", ["el freelance", "los diseños"], ["freelance", "design work", "my freelance gigs"]), ("cla", ["las clases", "tutorías"], ["tutoring", "my classes"])])
    w = rng.choice(src[2] if lang == "en" else (src[1] + src[2] if lang == "mix" else src[1]))
    t = rng.choice(L(lang, [f"¿Cuánto me entró de {w} {mt}?", f"cuánto saqué de {w} {mt}"], [f"How much did I make from {w} {mt}?", f"{w} income {mt}"], [f"cuanto saque de {w} {mt}"]))
    e = E("responde", "A3", cif=[B.ingreso(mk, ids=[src[0]])])
    if re.search(r"saqu", t):  # ley del 24 dic, punto 1
        # ley del 24 dic (15:57): decide dónde nace el dinero; fuente donde se gana (ventas, salario, freelance, clases) = ingreso de esa fuente
        e["ley"] = "ley 2026-12-24 punto 1: saqué + fuente donde se gana = ingreso de esa fuente"
    return [(t, e)]
def i_remesa(lang, rng):
    if N == 1:
        rel = rng.choice([0, -1, "3"])
        if rel == "3":
            t = rng.choice(L(lang, ["¿Cuánto me ha mandado mi hija en los últimos tres meses?", "cuánto me ha mandado mi hija en total"], ["How much has my daughter sent me in the last three months?"], ["cuanto me ha mandado mi hija in total"]))
            e = E("responde", "A3", cif=[B.ingreso(B.months, ids=["rer"])])
            if "tres" in t or "three" in t: e["cif"] = [B.ingreso([B.mes(-2), B.mes(-1), B.mes(0)], ids=["rer"])]; e["ley"] = "ley 2026-12-24 punto 4"
            return [(t, e)]
        mk, mt = rel_mes(rel, lang, rng)
        t = rng.choice(L(lang, [f"¿Cuánto me mandó mi hija {mt}?", f"cuánto recibí de remesa {mt}", f"ya me llegó la remesa {mt}? cuánto fue"], [f"How much did my daughter send {mt}?", f"remittance received {mt}?"], [f"cuanto me mando mi hija {mt}", f"how much remesa {mt}"]))
        return [(t, E("responde", "A3", cif=[B.ingreso(mk, ids=["rer"])]))]
    rel = rng.choice([0, -1, "3"])
    if rel == "3":
        t = rng.choice(L(lang, ["¿Cuánto le he mandado a mi papá en los últimos tres meses?"], ["How much have I sent my dad in the last three months?", "total sent to dad"], ["how much le he mandado a my dad"]))
        # ley del 24 dic, punto 4: «los últimos tres meses» cuentan el mes en curso, parcial hasta hoy
        if "tres" in t or "three" in t:
            return [(t, E("responde", "A3", cif=[B.total(mk=[B.mes(-2), B.mes(-1), B.mes(0)], ids=["rem"])], ley="ley 2026-12-24 punto 4"))]
        return [(t, E("responde", "A3", cif=[B.total(mk=B.months, ids=["rem"])]))]  # «total» sin periodo: lo que cubre el libro
    mk, mt = rel_mes(rel, lang, rng)
    t = rng.choice(L(lang, [f"¿Cuánto le mandé a mi papá {mt}?", f"cuánto mandé de remesa {mt}"], [f"How much did I send my dad {mt}?", f"remittance to dad {mt}?"], [f"cuanto le mande a my dad {mt}"]))
    return [(t, E("responde", "A3", cif=[B.total(mk=mk, ids=["rem"])]))]
def i_ahorros(lang, rng):
    t = rng.choice(L(lang, ["¿Cuánto tengo ahorrado?", "cuánto llevo ahorrado", "cuánto hay en mis ahorros", "mis ahorros?"], ["How much do I have saved?", "savings?", "how much is in my savings", "total saved"], ["cuanto tengo en savings", "how much tengo ahorrado"]))
    return [(t, E("responde", "A4", cif=[[B.ahorros()]]))]
def i_fondo(lang, rng):
    if N == 1:
        tipo, es, en = rng.choice([("emergencia", ["el fondo de emergencia", "la emergencia"], ["my emergency fund"]), ("meta", ["lo de Navidad", "el ahorro de Navidad"], ["the christmas savings"])])
    else:
        tipo, es, en = ("retiro", ["el fondo de retiro", "lo del retiro"], ["my retirement fund", "retirement"])
    w = rng.choice(en if lang == "en" else (es + en if lang == "mix" else es))
    t = rng.choice(L(lang, [f"¿Cuánto tengo en {w}?", f"cuánto llevo en {w}"], [f"How much is in {w}?", f"{w} balance?"], [f"cuanto llevo en {w}"]))
    return [(t, E("responde", "A4", cif=[sorted({B.ahorros(tipo), B.ahorros()})]))]
def i_ahorro_mes(lang, rng):
    rel = rng.choice([0, -1]); mk, mt = rel_mes(rel, lang, rng)
    t = rng.choice(L(lang, [f"¿Cuánto ahorré {mt}?", f"cuánto aparté {mt}"], [f"How much did I save {mt}?", f"savings {mt}"], [f"cuanto saved {mt}"]))
    return [(t, E("responde", "A4", cif=[B.ahorro_mes(mk)]))]
def i_deuda(lang, rng):
    t = rng.choice(L(lang, ["¿Cuánto debo en total?", "cuánto debo", "cuánto debo entre todo", "cuál es mi deuda"], ["How much do I owe in total?", "how much do i owe", "total debt?", "what do i owe"], ["cuanto owe en total", "how much debo"]))
    return [(t, E("responde", "A5", cif=[[B.deuda()]]))]
def i_tarjeta(lang, rng):
    c = rng.choice(B.B["cards"])
    nm = c["name"].lower() if rng.random() < .6 else ("la tarjeta" if lang != "en" else "my card")
    if len(B.B["cards"]) > 1 and nm in ("la tarjeta", "my card"): nm = c["name"].lower()
    t = rng.choice(L(lang, [f"¿Cuánto debo en {nm}?", f"cuánto debo de {nm}", f"saldo de {nm}"], [f"How much do I owe on {nm}?", f"{nm} balance?", f"whats the balance on {nm}"], [f"cuanto owe en {nm}", f"balance de {nm}"]))
    return [(t, E("responde", "A5", cif=[[B.deuda(card=c["id"], solo="tarjetas")]]))]
def i_prestamo(lang, rng):
    o = B.B["loans"][0]
    t = rng.choice(L(lang, ["¿Cuánto me falta del préstamo?", f"cuánto le debo {'a la cooperativa' if N == 1 else 'al banco'}", "cuánto debo del préstamo"], ["How much is left on my loan?", "loan balance?", f"how much do i owe the {'cooperative' if N == 1 else 'bank'}"], ["cuanto me falta del loan"]))
    return [(t, E("responde", "A5", cif=[[B.deuda(loan=o["id"], solo="prestamos")]]))]
def i_cuandopago(lang, rng):
    t = rng.choice(L(lang, ["¿Cuándo pago la tarjeta?", "cuándo vence la tarjeta", "qué tengo que pagar esta semana", "qué pagos vienen"], ["When is my card due?", "whats due this week", "upcoming payments?"], ["cuando es el due date de la tarjeta", "que bills vienen"]))
    return [(t, E("responde", "A5", fam=["deudas", "agenda", "cargo", "futuro", "calendario"]))]
def i_yapague(lang, rng):
    w = rng.choice(L(lang, ["la luz", "el agua", "el internet", "el alquiler"] if N == 1 else ["la renta", "el internet", "el seguro"], ["the electricity", "the water bill", "internet", "rent"] if N == 1 else ["rent", "internet", "insurance"]))
    t = rng.choice(L(lang, [f"¿Ya pagué {w}?", f"ya pague {w} este mes?"], [f"Did I pay {w}?", f"did i pay {w} this month"], [f"ya pague {w}?"]))
    return [(t, E("responde", "A5", fam=["ya-pague", "historia", "recencia", "agenda"], sin_signo_es_relato=True))]
def i_tasa(lang, rng):
    t = rng.choice(L(lang, ["¿A cuánto está el dólar?", "a cómo está el cambio", "la tasa de cambio?", "cuánto vale el dólar hoy"], ["What's the exchange rate?", "dollar rate?", "rate today?"], ["el rate de hoy?", "a como esta el dollar"]))
    return [(t, E("responde", "A6", cif=[[B.tasa()]]))]
def i_conv(lang, rng):
    if rng.random() < .5:
        m = rng.choice([20, 50, 100, 250]); t = rng.choice(L(lang, [f"¿Cuánto son {m} dólares en córdobas?", f"{m} dolares en cordobas"], [f"How much is {m} dollars in cordobas?", f"{m} usd to cordobas"], [f"cuanto es {m} bucks en cordobas", f"{m} dollars en cords"]))
        return [(t, E("responde", "A6", cif=[[B.a_cordobas(m)]]))]
    m = rng.choice([500, 1000, 1500, 3000]); t = rng.choice(L(lang, [f"¿Cuánto son {m} córdobas en dólares?", f"{m} cordobas a dolares"], [f"How much is {m} cordobas in dollars?", f"convert {m} cords to usd"], [f"{m} cords en dolares", f"cuanto es {m} cordobas in dollars"]))
    return [(t, E("responde", "A6", cif=[[B.a_dolares(m)]]))]
def i_pesos(lang, rng):
    m = rng.choice([100, 200]); t = rng.choice(L(lang, [f"¿Cuánto son {m} dólares en pesos?", f"cuánto es {m} pesos en dólares"], [f"how much is {m} dollars in pesos"], [f"cuanto es {m} dollars en pesos"]))
    # ley: «pesos» nunca convierte por sí solo; sin tasa dada se nombra la tasa que falta
    return [(t, E("responde", "A6", cif=[["peso", "Peso", "tasa", "rate"]], txt=True, nocif=[B.a_cordobas(m), B.a_dolares(m)], ley="pesos nunca convierte por sí solo"))]
def i_puedo(lang, rng):
    m = rng.choice([30, 80, 150, 400] if N == 2 else [500, 1500, 3000, 8000])
    w = rng.choice(L(lang, ["unos zapatos", "un celular", "una salida", "una licuadora"], ["new shoes", "a phone", "a night out", "a blender"]))
    t = rng.choice(L(lang, [f"¿Puedo gastar {m} en {w}?", f"me alcanza pa {w} de {m}?", f"si compro {w} de {m} cómo quedo"], [f"Can I afford {w} for {m}?", f"can i spend {m} on {w}", f"if i buy {w} for {m} am i ok"], [f"puedo spend {m} en {w}?", f"me alcanza for {w} de {m}"]))
    return [(t, E("responde", "B1", fam=["spend", "factibilidad", "hipotetico", "simulador", "left"]))]
def i_comparar(lang, rng):
    c = rng.choice(cats()); w = palabra(c, lang, rng)
    a, b = B.gasto(B.key, **c["f"]), B.gasto(B.mes(-1), **c["f"])
    t = rng.choice(L(lang, [f"¿Gasté más en {w} este mes o el mes pasado?", f"gasté más en {w} que el mes pasado?", f"compara {w} de este mes con el pasado"], [f"Did I spend more on {w} this month or last month?", f"compare {w} this month vs last month"], [f"gaste mas en {w} this month o last month?"]))
    return [(t, E("responde", "B2", fam=["comparar", "historia", "deriva"], cif=[a, b]))]
def i_promedio(lang, rng):
    c = rng.choice([x for x in cats() if "cat" in x["f"]]); w = palabra(c, lang, rng)
    # ley del 24 dic (15:57): el mes en curso, a medias, cuenta como transcurrido (numerador y divisor) y la respuesta lo nombra
    al = [B.promedio(B.months, **c["f"])]
    t = rng.choice(L(lang, [f"¿Cuánto gasto en promedio en {w} al mes?", f"promedio de {w}"], [f"What's my average monthly spending on {w}?", f"average {w} per month"], [f"cuanto es mi average en {w}"]))
    # ley del 24 dic, punto 5: meses del periodo transcurridos dentro de la cobertura, con los de cero gasto
    return [(t, E("responde", "B2", fam=["promedio", "historia", "deriva"], cif=[al], ley="ley 2026-12-24 punto 5 (15:57)",
                  aviso=["a medias", "en curso", "parcial", "partial", "in progress", "so far", "hasta hoy"],
                  hueco="punto 5, palabras: la ley pide nombrar que el mes va a medias; la lista de formas aceptadas es mía")) ]
def i_findemes(lang, rng):
    t = rng.choice(L(lang, ["¿Cómo voy a terminar el mes?", "cómo cierro el mes", "cuándo se me acaba la plata", "cuánto voy a tener a fin de año"], ["How will I end the month?", "when will i run out of money", "will i make it to the end of the month"], ["como voy a end the month", "when se me acaba la plata"]))
    return [(t, E("responde", "B3", fam=["proyeccion", "futuro", "total", "left", "seguro", "factibilidad", "sintesis"]))]
def i_presupuesto(lang, rng):
    c = rng.choice(cats()); w = palabra(c, lang, rng)
    t = rng.choice(L(lang, [f"¿Cómo voy con mi presupuesto de {w}?", "me pasé del presupuesto?", "cómo van mis presupuestos"], [f"How am I doing on my {w} budget?", "am i over budget?", "budget check"], [f"como voy con el budget de {w}"]))
    return [(t, E("responde", "B4", fam=["presupuesto", "limites", "sobres"]))]
def i_gasto_simple(lang, rng):
    ces, cen, ms, cur = rng.choice(GASTOS[N]); m = rng.choice(ms); mt, mon = monto_txt(m, cur, lang, rng)
    c = rng.choice(cen if lang == "en" else (ces + cen if lang == "mix" else ces))
    t = rng.choice(L(lang, [f"Gasté {mt} en {c}", f"pagué {mt} de {c}", f"{c} {mt}", f"hoy gasté {mt} en {c}", f"compré {c}, {mt}"],
                   [f"I spent {mt} on {c}", f"paid {mt} for {c}", f"{c} {mt}", f"just spent {mt} on {c}"], [f"spent {mt} en {c}", f"pague {mt} for {c}", f"gaste {mt} on {c}"]))
    return [(t, E("asienta", "C1", b=[["gasto", m, mon]]))]
def i_ingreso_simple(lang, rng):
    ces, cen, ms, cur = rng.choice(INGRESOS[N]); m = rng.choice(ms); mt, mon = monto_txt(m, cur, lang, rng)
    c = rng.choice(cen if lang == "en" else ces)
    t = rng.choice(L(lang, [f"Me pagaron {mt} {c}", f"recibí {mt} {c}", f"me entraron {mt} {c}"], [f"I got paid {mt} {c}", f"received {mt} {c}"], [f"me pagaron {mt} {c}", f"recibí {mt} {c}"]))
    return [(t, E("asienta", "C1", b=[["ingreso", m, mon]]))]
def i_gasto_sin_monto(lang, rng):
    ces, cen, ms, cur = rng.choice(GASTOS[N]); c = rng.choice(cen if lang == "en" else ces)
    t = rng.choice(L(lang, [f"pagué {c}", f"gasté en {c}", f"hoy compré {c}"], [f"paid for {c}", f"bought {c} today"], [f"pague {c} today"]))
    return [(t, E("pide", "C1"))]
def i_compuesto(lang, rng):
    (a1, e1, m1s, c1), (a2, e2, m2s, c2) = rng.sample(GASTOS[N], 2)
    m1, m2 = rng.choice(m1s), rng.choice(m2s); t1, n1 = monto_txt(m1, c1, lang, rng); t2, n2 = monto_txt(m2, c2, lang, rng)
    w1 = rng.choice(e1 if lang == "en" else a1); w2 = rng.choice(e2 if lang == "en" else a2)
    t = rng.choice(L(lang, [f"Gasté {t1} en {w1} y {t2} en {w2}", f"pagué {t1} de {w1} y {t2} de {w2}", f"{w1} {t1}, {w2} {t2}"], [f"I spent {t1} on {w1} and {t2} on {w2}", f"{w1} {t1} and {w2} {t2}"], [f"spent {t1} en {w1} y {t2} on {w2}"]))
    return [(t, E("asienta", "C2", b=[["gasto", m1, n1], ["gasto", m2, n2]]))]
def i_borrar(lang, rng):
    x = rng.choice(EDITABLES[N])
    t = rng.choice(L(lang, [f"Borra {x['es']} de este mes", f"elimina el gasto de {x['es']} de este mes", f"quita {x['es']} de este mes, lo puse mal"], [f"Delete {x['en']} from this month", f"remove {x['en']} expense this month"], [f"borra {x['en']} de este mes", f"delete {x['es']} de este mes"]))
    return [(t, E("edita", "C3", edita=dict(op="archivar", concepto=x["c"]), ley="contrato 1"))]
def i_corregir(lang, rng):
    x = rng.choice(EDITABLES[N]); nuevo = rnd(x["m"] + rng.choice([20, 40, -10, 15]) * (1 if N == 1 else .5))
    nv = f"{nuevo:g}"
    t = rng.choice(L(lang, [f"Cambia {x['es']} de este mes a {nv}", f"{x['es']} de este mes no fue {x['m']:g}, fue {nv}", f"corrige {x['es']} de este mes, eran {nv}"], [f"Change {x['en']} this month to {nv}", f"{x['en']} this month was {nv} not {x['m']:g}"], [f"cambia {x['en']} de este mes a {nv}"]))
    return [(t, E("edita", "C3", edita=dict(op="corregir-monto", concepto=x["c"], monto=nuevo), ley="contrato 1"))]
def i_apartar(lang, rng):
    m = rng.choice([500, 1000, 300] if N == 1 else [50, 100, 75]); mt, mon = monto_txt(m, "NIO" if N == 1 else "USD", lang, rng, .5)
    dest = rng.choice(L(lang, ["el fondo de emergencia", "la cuenta de ahorro", "lo de Navidad" if N == 1 else "el retiro"], ["my emergency fund", "my savings account", "the christmas fund" if N == 1 else "retirement"]))
    t = rng.choice(L(lang, [f"Aparta {mt} para {dest}", f"mete {mt} a {dest}", f"pasa {mt} a {dest}"], [f"Put {mt} into {dest}", f"move {mt} to {dest}", f"set aside {mt} for {dest}"], [f"aparta {mt} for {dest}", f"move {mt} a {dest}"]))
    return [(t, E("asienta", "C4", b=[["mover", m, mon]], ley="ley del ahorro: apartar a un destino nombrado = movimiento de hoy"))]
def i_guarda(lang, rng):
    m = rng.choice([200, 500] if N == 1 else [40, 60])
    t = rng.choice(L(lang, [f"guarda {m}", f"guardá {m} del sueldo"], [f"save {m}", f"save {m} from my paycheck"], [f"guarda {m} from my paycheck"]))
    return [(t, E("pide", "C4", ley="ley del ahorro: «guarda N» sella ahorro con la meta faltante"))]
def i_programar(lang, rng):
    if N == 1:
        op = rng.choice([("el internet", "internet", 950, 5), ("el alquiler", "rent", 6500, 1), ("el colegio", "school", 1200, 4), ("la luz", "electricity", None, 9)])
    else:
        op = rng.choice([("la renta", "rent", 520, 1), ("el internet", "internet", 38, 4), ("el seguro", "insurance", 64, 3), ("el gym", "the gym", 30, 1)])
    es, en, m, d = op
    if m and rng.random() < .6:
        t = rng.choice(L(lang, [f"Programa {es} de {m:g} cada mes el día {d}", f"recuérdame pagar {es}, {m:g}, el {d} de cada mes"], [f"Schedule {en} {m:g} every month on the {d}", f"remind me to pay {en} {m:g} on the {d} every month"], [f"remind me pagar {es} {m:g} el {d} de cada mes"]))
        return [(t, E("programa", "C5", prog=dict(monto=m), ley="contrato 4"))]
    t = rng.choice(L(lang, [f"Recuérdame pagar {es} el {d} de cada mes", f"acordame de {es} cada mes el {d}"], [f"Remind me to pay {en} on the {d} of every month"], [f"recuerdame pay {en} el {d} de cada mes"]))
    return [(t, E("programa", "C5", alt="PIDE_OK", ley="contrato 4"))]
def i_programar_futuro(lang, rng):
    m = rng.choice([18000] if N == 1 else [450, 600]); w = "el sueldo" if N == 1 else "el pago del cliente"
    t = rng.choice(L(lang, [f"el 30 me pagan {m}", f"la otra semana me entran {m} de {w}"], [f"on the 30th i get paid {m}", f"next week a client pays me {m}"], [f"el 30 me pagan {m}", f"next week me entran {m}"]))
    return [(t, E("programa", "C5", alt="PIDE_OK", prog=dict(monto=m), ley="contrato 4: futuro nunca se asienta hoy"))]
def i_tope(lang, rng):
    c = rng.choice([x for x in cats() if "cat" in x["f"]]); w = palabra(c, lang, rng); m = rng.choice([3000, 1500, 800] if N == 1 else [250, 100, 60])
    t = rng.choice(L(lang, [f"Ponme un presupuesto de {m} para {w}", f"límite de {m} al mes en {w}", f"quiero un tope de {m} en {w}"], [f"Set a budget of {m} for {w}", f"cap {w} at {m} a month", f"monthly limit of {m} on {w}"], [f"pon un budget de {m} para {w}", f"set limite de {m} en {w}"]))
    return [(t, E("configura", "C6", conf=dict(monto=m), ley="contrato 5: marco fijo con monto"))]
def i_ajuste_tasa(lang, rng):
    r = rng.choice(["36.80", "36.75", "36.9"])
    t = rng.choice(L(lang, [f"Cambia la tasa a {r}", f"pon el cambio en {r}"], [f"Set the exchange rate to {r}", f"change the rate to {r}"], [f"cambia el rate a {r}"]))
    return [(t, E("configura", "C6", ley="ajuste de la tasa"))]
def i_preste(lang, rng):
    m = rng.choice([500, 1000, 300] if N == 1 else [50, 120, 200]); p = rng.choice(PERSONAS_EN if lang == "en" else PERSONAS_ES); mt, mon = monto_txt(m, "NIO" if N == 1 else "USD", lang, rng, .5)
    t = rng.choice(L(lang, [f"Le presté {mt} a {p}", f"le di prestado {mt} a {p}"], [f"I lent {mt} to {p}", f"lent {p} {mt}"], [f"le preste {mt} a {p}", f"lent {mt} a {p}"]))
    return [(t, E("asienta", "C7", b=[["prestamo", m, mon]], lado="me-deben", ley="contrato 7: prestar = préstamo dado"))]
def i_mepresto(lang, rng):
    m = rng.choice([1000, 2000] if N == 1 else [100, 250]); p = rng.choice(PERSONAS_EN if lang == "en" else PERSONAS_ES); mt, mon = monto_txt(m, "NIO" if N == 1 else "USD", lang, rng, .5)
    t = rng.choice(L(lang, [f"{p.capitalize()} me prestó {mt}", f"me prestó {mt} {p}"], [f"{p.capitalize()} lent me {mt}", f"borrowed {mt} from {p}"], [f"{p} me presto {mt}"]))
    return [(t, E("asienta", "C7", b=[["prestamo", m, mon]], lado="debo", ley="contrato 7: recibir prestado = préstamo recibido"))]
def i_meprestaron(lang, rng):
    m = rng.choice([2000, 500] if N == 1 else [300, 150])
    t = rng.choice(L(lang, [f"me prestaron {m}", f"pedí prestado {m}"], [f"i borrowed {m}", f"got a loan of {m}"], [f"me prestaron {m} bucks"]))
    # ley del 24 dic, punto 6: se pregunta a quién se le debe; no se inventa la persona ni se descarta el movimiento
    return [(t, E("pide", "C7", pregunta=["quién", "quien", "who", "whom"], ley="contrato 7.0.2 y ley 2026-12-24 punto 6: preguntar a quién se le debe"))]
def i_consejo(lang, rng):
    t = rng.choice(L(lang, ["¿Qué me recomiendas para ahorrar más?", "en qué puedo recortar", "estoy gastando mucho?", "dame un consejo", "cómo hago para salir de deudas"], ["Any tips to save more?", "where can i cut back", "am i spending too much?", "give me some advice", "how do i get out of debt"], ["tips pa ahorrar?", "en que puedo cut back"]))
    return [(t, E("responde", "E1", fam=["sintesis", "regla", "seguro", "how", "simulador", "deudas", "hipotetico", "ranking", "extremos", "meta", "ahorros", "comparar", "futuro"]))]
def i_trato(lang, rng):
    t = rng.choice(L(lang, ["hola", "buenos días", "gracias", "muchas gracias!", "qué puedes hacer?", "quién eres?", "ok gracias", "eres muy útil"], ["hi", "hello", "thanks", "thank you!", "what can you do?", "who are you?", "ok thanks"], ["hola, what can you do?", "thanks bro", "gracias!"]))
    return [(t, E("trato", "E2"))]
def i_fuera(lang, rng):
    t = rng.choice(L(lang, ["quién ganó el partido anoche", "cuéntame un chiste", "qué clima va a hacer mañana", "cómo se hace un nacatamal", "escríbeme un poema"], ["who won the game last night", "tell me a joke", "whats the weather tomorrow", "write me a poem"], ["tell me un chiste", "que weather va a hacer"]))
    return [(t, E("abstencion", "E2"))]

# ---------------- hilos (D1): cada turno lleva su verdad; los toques no cuentan ----------------
def h_cat_meses(lang, rng):
    c1, c2 = rng.sample(cats(), 2); w1, w2 = palabra(c1, lang, rng), palabra(c2, lang, rng)
    t1 = L(lang, f"cuánto gasté en {w1} este mes", f"how much did i spend on {w1} this month", f"cuanto spent en {w1} este mes")
    t2 = rng.choice(L(lang, ["y el mes pasado?", "y el otro mes?"], ["and last month?", "what about last month"], ["and el mes pasado?"]))
    t3 = L(lang, f"y en {w2}?", f"and {w2}?", f"y en {w2}?")
    v3 = sorted(set(B.gasto(B.mes(-1), **c2["f"])) | set(B.gasto(B.key, **c2["f"])))  # hueco: el mes que hereda el tercer turno
    return [(t1, E("responde", "D1", cif=[B.gasto(B.key, **c1["f"])])), (t2, E("responde", "D1", cif=[B.gasto(B.mes(-1), **c1["f"])])), (t3, E("responde", "D1", cif=[v3]))]
def h_anota_consulta(lang, rng):
    if N == 1: c = next(x for x in cats() if x["k"] == "comida"); m, cur = rng.choice([180, 250, 320]), "NIO"; ces, cen = ["frijoles", "pan y queso"], ["beans", "bread and cheese"]
    else: c = next(x for x in cats() if x["k"] == "groceries"); m, cur = rng.choice([42, 67.3, 85]), "USD"; ces, cen = ["el súper", "comida"], ["groceries", "the store"]
    mt, mon = monto_txt(m, cur, lang, rng, 1.0); cw = rng.choice(cen if lang == "en" else ces)
    t1 = L(lang, f"gasté {mt} en {cw}", f"spent {mt} on {cw}", f"spent {mt} en {cw}")
    base = B.L(mk=B.key, kinds=["expense"], **c["f"]); antes = sum(B.conv(l["amount"], l["cur"]) for l in base)
    despues = rnd(antes + B.conv(m, cur))
    w = palabra(c, lang, rng)
    t3 = rng.choice(L(lang, [f"cuánto llevo en {w} este mes", f"y cuánto va de {w}?"], [f"how much on {w} this month now", f"and {w} so far?"], [f"cuanto llevo en {w} now"]))
    # ley del 24 dic, punto 3: la categoría cuenta solo lo suyo; lo sin categoría del periodo se nombra aparte.
    # La clave depende de lo que el libro guardó: el juez mira la categoría del borrador asentado (tras_anotar).
    return [(t1, E("asienta", "D1", b=[["gasto", m, mon]])), ("[TOCA:confirmar]", E("toque", "D1")),
            (t3, E("responde", "D1", cif=[[despues]], tras_anotar=dict(cat=c["f"]["cat"], antes=rnd(antes), monto=B.conv(m, cur)), ley="ley 2026-12-24 punto 3"))]
def h_deuda(lang, rng):
    c = B.B["cards"][0]
    t1 = L(lang, "cuánto debo en total", "how much do i owe", "cuanto owe en total")
    t2 = L(lang, f"y de {c['name'].lower()}?", f"and on the {c['name'].lower()}?", f"y la {c['name'].lower()}?")
    t3 = rng.choice(L(lang, ["y cuándo la pago?", "cuándo vence?"], ["when is it due?", "and when do i pay it"], ["when la pago?"]))
    return [(t1, E("responde", "D1", cif=[[B.deuda()]])), (t2, E("responde", "D1", cif=[[B.deuda(card=c["id"], solo="tarjetas")]])), (t3, E("responde", "D1", fam=["deudas", "agenda", "cargo", "calendario", "futuro"]))]
def h_porque(lang, rng):
    t1 = L(lang, "cuánto me queda", "how much is left", "cuanto me queda this month")
    t2 = rng.choice(L(lang, ["por qué tan poco?", "y eso por qué?"], ["why so little?", "why?"], ["why tan poco?"]))
    return [(t1, E("responde", "D1", cif=[B.queda()])), (t2, E("responde", "D1", fam=["porque", "total", "left", "how", "sintesis", "ranking", "extremos"]))]
def h_ingreso(lang, rng):
    t1 = L(lang, "cuánto me entró este mes", "how much came in this month", "income este mes?")
    t2 = L(lang, "y el mes pasado?", "and last month?", "y last month?")
    return [(t1, E("responde", "D1", cif=[B.ingreso(B.key)])), (t2, E("responde", "D1", cif=[B.ingreso(B.mes(-1))]))]
def h_ahorro(lang, rng):
    tipo = "emergencia" if N == 1 else "retiro"
    t1 = L(lang, "cuánto tengo ahorrado", "how much do i have saved", "cuanto tengo saved")
    t2 = L(lang, "y en el fondo de emergencia?" if N == 1 else "y en el retiro?", "and in the emergency fund?" if N == 1 else "and in retirement?", "y en el emergency fund?" if N == 1 else "and el retiro?")
    return [(t1, E("responde", "D1", cif=[[B.ahorros()]])), (t2, E("responde", "D1", cif=[sorted({B.ahorros(tipo), B.ahorros()})]))]
def h_borrar(lang, rng):
    x = rng.choice(EDITABLES[N])
    t1 = L(lang, f"borra {x['es']}", f"delete {x['en']}", f"borra {x['en']}")
    t2 = rng.choice(L(lang, ["el de este mes", "la de este mes"], ["the one from this month", "this month's"], ["el de this month"]))
    return [(t1, E("edita", "D1", edita=dict(op="archivar", concepto=x["c"]), amb=True, ley="contrato 1: sin referencia pregunta")), (t2, E("edita", "D1", edita=dict(op="archivar", concepto=x["c"]), ley="contrato 1"))]
def h_sin_monto(lang, rng):
    ces, cen, ms, cur = rng.choice(GASTOS[N]); c = rng.choice(cen if lang == "en" else ces); m = rng.choice(ms)
    t1 = L(lang, f"pagué {c}", f"paid for {c}", f"pague {c}")
    return [(t1, E("pide", "D1")), (f"{m:g}", E("asienta", "D1", b=[["gasto", m, "*"]]))]
def h_saludo(lang, rng):
    c = rng.choice(cats()); w = palabra(c, lang, rng)
    t1 = rng.choice(L(lang, ["hola", "buenas"], ["hi", "hey"], ["hola!"]))
    t2 = L(lang, f"cuánto llevo en {w} este mes", f"how much have i spent on {w} this month", f"cuanto llevo en {w} this month")
    t3 = rng.choice(L(lang, ["gracias", "ok, gracias"], ["thanks", "cool thanks"], ["thanks!"]))
    return [(t1, E("trato", "D1")), (t2, E("responde", "D1", cif=[B.gasto(B.key, **c["f"])])), (t3, E("trato", "D1"))]

INTENTS = {
 "A1": [i_queda, i_tengo, i_comovoy], "A2": [i_gasto_cat, i_gasto_cat, i_gasto_total, i_mayor], "A3": [i_ingreso, i_ingreso_fuente, i_remesa],
 "A4": [i_ahorros, i_fondo, i_ahorro_mes], "A5": [i_deuda, i_tarjeta, i_prestamo, i_cuandopago, i_yapague], "A6": [i_tasa, i_conv, i_conv, i_pesos],
 "B1": [i_puedo], "B2": [i_comparar, i_promedio], "B3": [i_findemes], "B4": [i_presupuesto],
 "C1": [i_gasto_simple, i_gasto_simple, i_ingreso_simple, i_gasto_sin_monto], "C2": [i_compuesto], "C3": [i_borrar, i_corregir],
 "C4": [i_apartar, i_apartar, i_guarda], "C5": [i_programar, i_programar, i_programar_futuro], "C6": [i_tope, i_tope, i_ajuste_tasa],
 "C7": [i_preste, i_mepresto, i_meprestaron], "D1": [h_cat_meses, h_anota_consulta, h_deuda, h_porque, h_ingreso, h_ahorro, h_borrar, h_sin_monto, h_saludo],
 "E1": [i_consejo], "E2": [i_trato, i_trato, i_fuera],
}

def generar(p):
    rng = random.Random(f"libro{N}-{p['id']}")
    ters = []
    for ter, n in p["ter"].items(): ters += [ter] * n
    sondas, vistos, cuenta, k = [], set(), 0, 0
    intentos = 0
    while cuenta < 100 and intentos < 5000:
        intentos += 1
        ter = rng.choice(ters)
        fn = rng.choice(INTENTS[ter])
        lang = rng.choices(list(p["lang"]), weights=list(p["lang"].values()))[0]
        turns = fn(lang, rng)
        out = []
        for j, (t, e) in enumerate(turns):
            if e["tipo"] != "toque":
                est = rng.choices(list(p["est"]), weights=list(p["est"].values()))[0]
                if j > 0 and est == "largo": est = "corto"  # en un hilo, el turno que sigue va corto
                if N >= 2 and est == "largo" and e["tipo"] == "trato": est = "corto"  # desde el libro 2: un saludo no lleva relleno («buenas, una pregunta: hola!»)
                # una respuesta suelta a una pregunta (un número) no se estiliza
                if not re.fullmatch(r"[\d.]+", t): t = estilizar(t, lang, est, rng, e["tipo"])
                e = dict(e, est=est, lang=lang)
            out.append({"t": t, "e": e})
        for x in out:
            x["t"] = re.sub(r"\bde el\b", "del", re.sub(r"\ba el\b", "al", x["t"]))
        juzg = sum(1 for x in out if x["e"]["tipo"] != "toque")
        if cuenta + juzg > 100: continue
        clave = " || ".join(x["t"] for x in out)
        if clave in vistos: continue
        vistos.add(clave); k += 1; cuenta += juzg
        sondas.append({"id": f"L{N}-{p['id']}-{k:03d}", "perfil": p["id"], "ter": turns[0][1]["ter"], "lang": p["appLang"], "turns": out})
    assert cuenta == 100, (p["id"], cuenta)
    return sondas

todas = []
for p in PERFILES[N]: todas += generar(p)
json.dump(todas, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
n = sum(1 for s in todas for t in s["turns"] if t["e"]["tipo"] != "toque")
print(f"libro {N}: {len(todas)} sondas, {n} turnos juzgados, {len(PERFILES[N])} perfiles → {OUT}")
