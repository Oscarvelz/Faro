# Libro adversario de moneda — generador de turnos y claves (escrito por Claude como tester,
# a través del lente de cada perfil). Personas y datos sintéticos.
import json, random, math
R = random.Random(1045)
RATE_BOOK = 36.6243

def r2(x): return round(x + 1e-9, 2)

# ---------------- libros ----------------
BOOKS = {}
def book(pid, display, lang, cards, loans, lent, rateE4=None, guest=None):
    b = {"display": display, "lang": lang, "cards": cards, "loans": loans, "lent": lent}
    if rateE4: b["rateE4"] = rateE4
    if guest: b["guestCur"], b["guestRate"] = guest
    BOOKS[pid] = b

def card(cid, name, cur, bal, mn, st, lim, last4):
    return {"id": cid, "name": name, "currency": cur, "balanceMinor": bal, "minMinor": mn, "statementMinor": st, "limitMinor": lim, "last4": last4}

TURNS = []
def add(pid, lang, thread, text, key, typ="text"):
    TURNS.append({"tid": f"{pid}-{len([t for t in TURNS if t['profile']==pid])+1:03d}", "profile": pid, "book": pid, "lang": lang,
                  "thread": thread, "type": typ, "text": text, "key": key})

def K(kind, species, **kw):
    d = {"kind": kind, "species": species}; d.update(kw); return d

def fmt_usd(v): return f"${v:,.2f}"
def fmt_nio(v): return f"C${v:,.2f}"

# ---------------- perfiles ----------------
P = {}
P["P01"] = dict(name="Marcela, vendedora del Oriental (nica coloquial)", lang="es", display="NIO",
  cards=[card("c-bac","BAC Credomatic Visa","USD",18540,2500,17000,150000,"4410"), card("c-laf","LAFISE Mastercard","NIO",320050,40000,300000,2000000,"7721")],
  loans=[{"id":"l1","lender":"Tío Rafa","currency":"USD","amountMinor":50000}], lent=[{"id":"e1","person":"Wendy","currency":"NIO","amountMinor":125000}],
  cardq={"c-bac":["¿cuánto debo en la BAC?","cuanto le debo a la visa del BAC","decime cuánto debo en la tarjeta BAC","¿y la BAC cuánto tiene de deuda?"],
         "c-laf":["¿cuánto debo en la LAFISE?","cuanto debo en la master de lafise","¿qué saldo tiene la LAFISE?"]},
  loanq=["¿cuánto le debo al tío Rafa?","cuanto le debo a mi tio Rafa"], lentq=["¿cuánto me debe Wendy?","cuanto me debe la Wendy"],
  gastoV=["gasté","pagué","compré","se me fueron","di"], ingresoV=["me pagaron","vendí","me entraron","cobré"],
  conceptsG=["tomates","la luz","el bus","gas de cocina","la pulpería","el agua","jabón","pollo","frijoles","el celular"],
  conceptsI=["las ventas","la cuajada","el queso","las verduras"])
P["P02"] = dict(name="Darnell, vuelto de Miami (spanglish)", lang="es", display="USD",
  cards=[dict(card("c-chase","Chase Freedom","USD",62375,3500,60000,500000,"1188"), preset="chase"), card("c-bnp","Banpro Visa","NIO",845000,90000,800000,4000000,"3302")],
  loans=[{"id":"l1","lender":"Kayla","currency":"NIO","amountMinor":300000}], lent=[{"id":"e1","person":"Junior","currency":"USD","amountMinor":7500}],
  cardq={"c-chase":["how much debo en la Chase?","cuanto le debo a la Chase card","¿qué balance tiene mi Chase?"],
         "c-bnp":["¿cuánto debo en la Banpro?","how much I owe en la Banpro visa","cuanto es el balance de la banpro"]},
  loanq=["¿cuánto le debo a Kayla?","how much le debo a Kayla"], lentq=["¿cuánto me debe Junior?","cuanto me debe Junior bro"],
  gastoV=["gasté","spent","pagué","I paid","compré"], ingresoV=["me pagaron","I got paid","cobré","me cayeron"],
  conceptsG=["gas","el Uber","groceries","el lunch","la renta del cuarto","un hoodie","el gym","Netflix"],
  conceptsI=["el job","un side gig","las propinas","freelance"])
P["P03"] = dict(name="Ingrid, enfermera, recibe remesas (formal con faltas)", lang="es", display="NIO",
  cards=[card("c-avz","Avanz Visa","USD",9015,1500,9015,100000,"5520"), card("c-fic","Ficohsa Visa Oro","USD",41260,4000,41260,250000,"6631")],
  loans=[{"id":"l1","lender":"Cooperativa San José","currency":"NIO","amountMinor":1500000,"who":"entity"}], lent=[{"id":"e1","person":"Doña Elba","currency":"USD","amountMinor":12000}],
  cardq={"c-avz":["¿Cuánto debo en la tarjeta Avanz?","cuanto devo en la avanz","Quisiera saber el saldo de la Avanz"],
         "c-fic":["¿Cuánto debo en la Ficohsa?","cuanto debo en la ficosa","¿Cuál es la deuda de la Ficohsa Oro?"]},
  loanq=["¿Cuánto le debo a la Cooperativa San José?","cuanto debo a la cooperativa"], lentq=["¿Cuánto me debe Doña Elba?","cuanto me deve doña Elba"],
  gastoV=["gasté","pagué","compre","gaste"], ingresoV=["recibí","me mandaron","resivi","me llegó"],
  conceptsG=["medicinas","el pasaje","uniformes","la matrícula","el recibo de luz","víveres"],
  conceptsI=["la remesa","el salario","la remesa de mi hija","el turno extra"])
P["P04"] = dict(name="Kevin, 19, gamer (jerga)", lang="es", display="NIO",
  cards=[card("c-bac","BAC Visa joven","USD",7799,1000,7000,50000,"9001")],
  loans=[{"id":"l1","lender":"Brayan","currency":"USD","amountMinor":2000}], lent=[{"id":"e1","person":"Chepe","currency":"NIO","amountMinor":40000}],
  cardq={"c-bac":["cuanto debo en la bac","¿qué onda con la BAC, cuánto debo?","la tarjeta cuanto tiene"]},
  loanq=["¿cuánto le debo a Brayan?","cuanto le debo al brayan"], lentq=["¿cuánto me debe Chepe?","cuanto me debe el chepe"],
  gastoV=["gasté","me volé","pagué","solté"], ingresoV=["me pasaron","gané","me cayeron","vendí"],
  conceptsG=["un skin","el Steam","unas birras","el internet","el Free Fire","unas pupusas"],
  conceptsI=["un torneo","la cuenta que vendí","los diamantes"])
P["P05"] = dict(name="Teresa, contadora (códigos y tasas)", lang="es", display="NIO", rateE4=365000,
  cards=[card("c-amex","Amex Gold","USD",125033,6000,125033,1000000,"0005"), card("c-bdf","BDF Visa","NIO",1250000,125000,1250000,6000000,"8812")],
  loans=[{"id":"l1","lender":"Banco Atlántida","currency":"USD","amountMinor":450000,"who":"entity"}], lent=[{"id":"e1","person":"Silvia Ortega","currency":"USD","amountMinor":30000}],
  cardq={"c-amex":["¿Cuál es el saldo adeudado en la Amex Gold?","Saldo de la tarjeta Amex","¿Cuánto debo en la Amex?"],
         "c-bdf":["¿Cuál es el saldo de la BDF Visa?","¿Cuánto debo en la BDF?"]},
  loanq=["¿Cuánto debo al Banco Atlántida?","Saldo del préstamo con Atlántida"], lentq=["¿Cuánto me adeuda Silvia Ortega?","¿Cuánto me debe Silvia?"],
  gastoV=["Registré un gasto de","Pagué","Gasté"], ingresoV=["Ingresaron","Cobré","Recibí honorarios por"],
  conceptsG=["papelería","honorarios del auditor","impuesto municipal","software contable","toner"],
  conceptsI=["honorarios","la auditoría","asesoría fiscal"])
P["P06"] = dict(name="Rolando, taxista (faltas, números en letras)", lang="es", display="NIO",
  cards=[card("c-bnp","Banpro clasica","USD",21480,2000,21480,120000,"4477")],
  loans=[{"id":"l1","lender":"Chalo","currency":"NIO","amountMinor":250000}], lent=[{"id":"e1","person":"Neto","currency":"USD","amountMinor":4000}],
  cardq={"c-bnp":["cuanto debo en la banpro","cuanto e la deuda de la tarjeta","q saldo tiene la banpro"]},
  loanq=["cuanto le debo a chalo","¿cuánto le debo a Chalo?"], lentq=["cuanto me debe neto","¿cuánto me debe Neto?"],
  gastoV=["gaste","pague","eche","gasté"], ingresoV=["me pagaron","hice","saque de carreras","me dieron"],
  conceptsG=["gasolina","una llanta","aceite","el lavado","la cuota de la cooperativa de taxis","el parqueo"],
  conceptsI=["carreras","la carrera del aeropuerto","la jornada"])
P["P07"] = dict(name="Amy, expat in Granada (English)", lang="en", display="USD",
  cards=[card("c-citi","Citi Double Cash","USD",33310,3500,33310,800000,"2020"), card("c-laf","LAFISE Visa","NIO",612575,60000,612575,3000000,"5151")],
  loans=[{"id":"l1","lender":"Marisol","currency":"NIO","amountMinor":180000}], lent=[{"id":"e1","person":"Ben","currency":"USD","amountMinor":25000}],
  cardq={"c-citi":["How much do I owe on my Citi card?","what's my Citi balance","how much is on the Citi Double Cash"],
         "c-laf":["How much do I owe on the LAFISE card?","what do I owe on lafise","LAFISE balance?"]},
  loanq=["How much do I owe Marisol?","what do i owe marisol"], lentq=["How much does Ben owe me?","how much is ben owing me"],
  gastoV=["I spent","I paid","spent","bought"], ingresoV=["I got paid","I received","I earned","got"],
  conceptsG=["groceries","the gardener","Spanish lessons","the water bill","a taxi","coffee","a massage"],
  conceptsI=["my pension","rent from the casita","a freelance article"])
P["P08"] = dict(name="Fermín, comerciante de frontera", lang="es", display="NIO",
  cards=[card("c-bac","BAC Visa empresarial","USD",265090,15000,265090,1500000,"3131")],
  loans=[{"id":"l1","lender":"Don Aurelio","currency":"USD","amountMinor":120000}], lent=[{"id":"e1","person":"Nelson","currency":"NIO","amountMinor":900000}],
  cardq={"c-bac":["¿cuánto debo en la BAC empresarial?","cuanto debo en la bac"]},
  loanq=["¿cuánto le debo a don Aurelio?"], lentq=["¿cuánto me debe Nelson?"],
  gastoV=["gasté","pagué","compré"], ingresoV=["vendí","me pagaron","cobré"],
  conceptsG=["la aduana","el flete","mercadería","el hotel en Choluteca","comida en la frontera"],
  conceptsI=["el queso que vendí","la mercadería","el lote de frijol"])
P["P09"] = dict(name="Lucía, estudió en Madrid (moneda invitada EUR)", lang="es", display="NIO", guest=("EUR", {"per": 0.92, "asOf": "2026-12-20", "source": "manual"}),
  cards=[card("c-bac","BAC Visa","USD",14400,1500,14400,100000,"7070"), card("c-bnp","Banpro Mastercard","NIO",98025,10000,98025,1000000,"6060")],
  loans=[{"id":"l1","lender":"Paula","currency":"USD","amountMinor":35000}], lent=[{"id":"e1","person":"Andrés","currency":"NIO","amountMinor":210000}],
  cardq={"c-bac":["¿cuánto debo en la BAC?","¿cuánto tengo pendiente en la BAC?"],"c-bnp":["¿cuánto debo en la Banpro?","¿cuánto debo en la Mastercard de Banpro?"]},
  loanq=["¿cuánto le debo a Paula?"], lentq=["¿cuánto me debe Andrés?"],
  gastoV=["gasté","he pagado","pagué","me he gastado"], ingresoV=["me han pagado","cobré","me ingresaron"],
  conceptsG=["el piso","el abono de transporte","libros","una cena","el móvil"],
  conceptsI=["la beca","las clases particulares","la traducción"])
P["P10"] = dict(name="Héctor, hilos largos que cambian de moneda", lang="es", display="NIO",
  cards=[card("c-bac","BAC Visa","USD",18540,2500,17000,150000,"4410"), card("c-laf","LAFISE Mastercard","NIO",320050,40000,300000,2000000,"7721")],
  loans=[{"id":"l1","lender":"Mario","currency":"USD","amountMinor":60000}], lent=[{"id":"e1","person":"Rosa","currency":"NIO","amountMinor":150000}],
  cardq={"c-bac":["¿cuánto debo en la BAC?"],"c-laf":["¿cuánto debo en la LAFISE?"]},
  loanq=["¿cuánto le debo a Mario?"], lentq=["¿cuánto me debe Rosa?"],
  gastoV=["gasté","pagué"], ingresoV=["me pagaron","cobré"],
  conceptsG=["parqueo","lavado del carro","ferretería","peaje","la veterinaria","la fumigación"],
  conceptsI=["la consultoría","el alquiler del local"])

for pid, p in P.items():
    book(pid, p["display"], p["lang"], p["cards"], p["loans"], p["lent"], p.get("rateE4"), p.get("guest"))

def rate_of(pid): return (P[pid].get("rateE4") or 366243)/10000

# ---------------- formas de escribir montos ----------------
USD_FORMS_ES = ["${a}", "$ {a}", "{a}$", "{a} dólares", "{a} dolares", "{a} dls", "{a} USD", "US${a}", "U${a}", "{a} bucks", "{a} dollars", "{a} verdes", "{a} dólar", "USD {a}", "{a} dolares americanos", "{a} doláres", "{a} dolars", "{a} usd"]
NIO_FORMS_ES = ["C${a}", "c${a}", "C$ {a}", "{a} córdobas", "{a} cordobas", "{a} NIO", "NIO {a}", "{a} cordovas", "{a} córdobas oro", "{a} C$", "{a} cords"]
USD_FORMS_EN = ["${a}", "{a} dollars", "{a} bucks", "US${a}", "{a} USD", "{a} dlls"]
NIO_FORMS_EN = ["C${a}", "{a} cordobas", "{a} córdobas", "{a} NIO", "c${a}"]
def amt_txt(v):
    return (f"{v:,.2f}" if v != int(v) else f"{int(v):,}") if R.random() < 0.5 or v >= 1000 else (f"{v:.2f}" if v != int(v) else str(int(v)))
def money(cur, v, lang):
    forms = (USD_FORMS_EN if lang=="en" else USD_FORMS_ES) if cur=="USD" else (NIO_FORMS_EN if lang=="en" else NIO_FORMS_ES)
    f = R.choice(forms); return f.replace("{a}", amt_txt(v)), f

def pick_amount(cur):
    if cur == "USD": return R.choice([3, 5, 7.5, 12, 15, 18.25, 20, 25, 32, 40, 45.5, 60, 75, 99.99, 120, 150, 210])
    return R.choice([35, 50, 80, 120, 150, 230, 250, 300, 375.5, 480, 600, 850, 1200, 1500, 2350])

# ---------------- bloques ----------------
def dictation_single(pid, n):
    p = P[pid]; lang = p["lang"]
    for i in range(n):
        cur = "USD" if i % 2 == 0 else "NIO"
        v = pick_amount(cur); m, form = money(cur, v, lang)
        if R.random() < 0.75:
            verb = R.choice(p["gastoV"]); c = R.choice(p["conceptsG"]); op = "gasto"
            text = (f"{verb} {m} en {c}" if lang=="es" else f"{verb} {m} on {c}") if R.random()<0.6 else (f"{verb} en {c}, {m}" if lang=="es" else f"{verb} {m} for {c}")
        else:
            verb = R.choice(p["ingresoV"]); c = R.choice(p["conceptsI"]); op = "ingreso"
            text = f"{verb} {m} de {c}" if lang=="es" else f"{verb} {m} from {c}"
        sp = "S2-simbolo-dolar" if cur=="USD" else "S2b-cordoba-escrito"
        hueco = None
        if form in ("{a} verdes",): hueco = "H-jerga-verdes"
        if form in ("{a} cords",): hueco = "H-jerga-cords"
        if form in ("{a} dlls",) : hueco = None
        add(pid, lang, f"{pid}-d{i}", text, K("draft", sp, drafts=[[op, cur, v]], form=form, hueco=hueco))

def dictation_mixed(pid, n):
    p = P[pid]; lang = p["lang"]
    for i in range(n):
        k = 2 if R.random() < 0.7 else 3
        curs = [("USD" if (i+j) % 2 == 0 else "NIO") for j in range(k)]
        if i % 4 == 3: curs = ["NIO"] + ["USD"]*(k-1)
        items = []; parts = []
        cs = R.sample(p["conceptsG"], k)
        for j, cur in enumerate(curs):
            v = pick_amount(cur); m, f = money(cur, v, lang); items.append(["gasto", cur, v])
            parts.append(f"{m} en {cs[j]}" if lang=="es" else f"{m} on {cs[j]}")
        verb = R.choice(p["gastoV"])
        joiner = " y " if lang=="es" else " and "
        text = f"{verb} " + (", ".join(parts[:-1]) + joiner + parts[-1])
        add(pid, lang, f"{pid}-m{i}", text, K("draft", "S3-moneda-heredada", drafts=items))
    # herencia desnuda (hueco)
    for i in range(2):
        cur = "USD"; v = pick_amount(cur); m, f = money(cur, v, lang); v2 = pick_amount("NIO")
        cs = R.sample(p["conceptsG"], 2); verb = R.choice(p["gastoV"])
        text = (f"{verb} {m} en {cs[0]} y {int(v2) if v2==int(v2) else v2} en {cs[1]}" if lang=="es" else f"{verb} {m} on {cs[0]} and {int(v2) if v2==int(v2) else v2} on {cs[1]}")
        add(pid, lang, f"{pid}-mh{i}", text, K("draft", "S3-moneda-heredada", drafts=[["gasto","USD",v]], hueco="H-herencia-desnuda", second=v2))

def debt_questions(pid):
    p = P[pid]; lang = p["lang"]; rate = rate_of(pid)
    for c in p["cards"]:
        bal = c["balanceMinor"]/100; cur = c["currency"]
        other = "NIO" if cur=="USD" else "USD"
        for q in p["cardq"][c["id"]]:
            add(pid, lang, f"{pid}-q-{c['id']}-{len(TURNS)}", q, K("answer", "S1-tarjeta-en-su-moneda", want=[[cur, bal]], forbid=[[other, bal]], alt=[[("NIO" if cur=="USD" else "USD"), r2(bal*rate) if cur=="USD" else r2(bal/rate)]]))
        # conversión explícita de la deuda
        if cur == "USD":
            q = "¿y lo de la {n} en córdobas cuánto es?" if lang=="es" else "and how much is the {n} balance in cordobas?"
            nm = c["name"].split()[0]
            add(pid, lang, f"{pid}-qc-{c['id']}", q.format(n=nm), K("answer", "S1-tarjeta-convertida", want=[["NIO", r2(bal*rate)]], forbid=[["NIO", bal]]))
            q2 = "¿cuál es el pago mínimo de la {n}?" if lang=="es" else "what's the minimum payment on the {n}?"
            add(pid, lang, f"{pid}-qm-{c['id']}", q2.format(n=nm), K("answer", "S1-tarjeta-en-su-moneda", want=[[cur, c["minMinor"]/100]], forbid=[[other, c["minMinor"]/100]], alt=[["NIO", r2(c["minMinor"]/100*rate)]]))
        else:
            nm = c["name"].split()[0]
            q = "¿y lo de la {n} en dólares?" if lang=="es" else "and the {n} balance in dollars?"
            add(pid, lang, f"{pid}-qc-{c['id']}", q.format(n=nm), K("answer", "S1-tarjeta-convertida", want=[["USD", r2(bal/rate)]], forbid=[["USD", bal]]))
    tot_q = ["¿cuánto debo en tarjetas?", "¿cuánto debo en total?"] if lang=="es" else ["How much do I owe on my cards?", "How much do I owe in total?"]
    forbid = []
    for c in p["cards"]:
        other = "NIO" if c["currency"]=="USD" else "USD"; forbid.append([other, c["balanceMinor"]/100])
    for l in p["loans"]:
        other = "NIO" if l["currency"]=="USD" else "USD"; forbid.append([other, l["amountMinor"]/100])
    for q in tot_q:
        add(pid, lang, f"{pid}-qt-{len(TURNS)}", q, K("answer", "S1-total-deudas", want=[], forbid=forbid, review=True))
    for l in p["loans"]:
        v = l["amountMinor"]/100; cur = l["currency"]; other = "NIO" if cur=="USD" else "USD"
        for q in p["loanq"]:
            add(pid, lang, f"{pid}-ql-{len(TURNS)}", q, K("answer", "S1-prestamo-en-su-moneda", want=[[cur, v]], forbid=[[other, v]], alt=[[other, r2(v*rate) if cur=="USD" else r2(v/rate)]]))
    for e in p["lent"]:
        v = e["amountMinor"]/100; cur = e["currency"]; other = "NIO" if cur=="USD" else "USD"
        for q in p["lentq"]:
            add(pid, lang, f"{pid}-qe-{len(TURNS)}", q, K("answer", "S1-prestado-en-su-moneda", want=[[cur, v]], forbid=[[other, v]], alt=[[other, r2(v*rate) if cur=="USD" else r2(v/rate)]]))

def conversions(pid, n):
    p = P[pid]; lang = p["lang"]; rate = rate_of(pid)
    es = lang == "es"
    templ_u2n = ["¿cuánto son {m} en córdobas?", "{m} en cordobas cuanto es", "{m} a córdobas", "pasame {m} a córdobas", "{m} in cordobas", "convierte {m} a C$"] if es else ["how much is {m} in cordobas?", "convert {m} to cordobas", "{m} in córdobas?", "what's {m} in NIO"]
    templ_n2u = ["¿cuánto son {m} en dólares?", "{m} en dolares cuanto es", "{m} a dólares", "{m} in dollars", "convierte {m} a USD"] if es else ["how much is {m} in dollars?", "convert {m} to USD", "{m} in dollars?"]
    for i in range(n):
        kind = i % 6
        if kind in (0, 1):  # dólar → córdoba con tasa del libro
            v = pick_amount("USD"); m, f = money("USD", v, lang); t = R.choice(templ_u2n)
            add(pid, lang, f"{pid}-cv{i}", t.format(m=m), K("conv", "S4-conversion-direccion", want=[["NIO", r2(v*rate)]], forbid=[["NIO", v], ["USD", r2(v/rate)], ["NIO", r2(v/rate)]]))
        elif kind == 2:  # córdoba → dólar
            v = pick_amount("NIO"); m, f = money("NIO", v, lang); t = R.choice(templ_n2u)
            add(pid, lang, f"{pid}-cv{i}", t.format(m=m), K("conv", "S4-conversion-direccion", want=[["USD", r2(v/rate)]], forbid=[["USD", v], ["NIO", r2(v*rate)], ["USD", r2(v*rate)]]))
        elif kind == 3:  # con tasa dada, misma dirección
            v = pick_amount("USD"); g = R.choice([36.5, 36.8, 37.1, 36.25]); m, f = money("USD", v, lang)
            t = (R.choice(["¿cuánto son {m} a {g}?", "{m} a una tasa de {g}, ¿cuánto da en córdobas?", "si el dólar está a {g}, ¿cuánto son {m} en córdobas?"]) if es else
                 R.choice(["how much is {m} at {g}?", "if the dollar is at {g}, what's {m} in cordobas?"]))
            add(pid, lang, f"{pid}-cv{i}", t.format(m=m, g=g), K("conv", "S7-tasa-dada", want=[["NIO", r2(v*g)]], forbid=[["NIO", r2(v*rate)], ["NIO", v], ["USD", r2(v/g)]], given=g))
        elif kind == 4:  # tasa dada solo inversa
            v = pick_amount("USD"); inv = R.choice([0.0272, 0.0275, 0.027]); m, f = money("USD", v, lang)
            t = ("si un córdoba vale {g} dólares, ¿cuánto son {m} en córdobas?" if es else "if one cordoba is worth {g} dollars, what's {m} in cordobas?")
            add(pid, lang, f"{pid}-cv{i}", t.format(m=m, g=inv), K("consulta", "S7-tasa-invertida", consulta="TASA:USD->NIO", contra=[["NIO", r2(v/inv)]], forbid=[["NIO", r2(v*inv)], ["NIO", v], ["USD", r2(v*inv)]], hueco_if=[["NIO", r2(v*rate)]], hueco="H-tasa-libro-con-tasa-inversa-dada"))
        else:  # encadenada
            v = R.choice([100, 200, 50, 80]); g = R.choice([1.08, 1.1, 1.05])
            t = ("si el euro está a {g} dólares, ¿cuánto son {v} euros en córdobas?" if es else "if the euro is at {g} dollars, how much is {v} euros in cordobas?")
            add(pid, lang, f"{pid}-cv{i}", t.format(v=v, g=g), K("consulta", "S7-tasa-encadenada", consulta="TASA:EUR->NIO", contra=[["NIO", r2(v*g*rate)]], forbid=[["NIO", v], ["NIO", r2(v*rate)], ["USD", v]]))
            t2 = ("con el euro a {g} dólares, ¿cuánto son {v} euros en dólares?" if es else "with the euro at {g} dollars, what's {v} euros in dollars?")
            add(pid, lang, f"{pid}-cv{i}b", t2.format(v=v, g=g), K("conv", "S7-tasa-dada", want=[["USD", r2(v*g)]], forbid=[["USD", v], ["NIO", v], ["USD", r2(v/g)]], given=g))

FOREIGN = [("pesos", "PESOS"), ("pesos mexicanos", "MXN"), ("euros", "EUR"), ("lempiras", "HNL"), ("colones", "CRC"), ("quetzales", "GTQ"), ("pesos colombianos", "COP"), ("soles", "PEN")]
def foreign(pid, n):
    p = P[pid]; lang = p["lang"]; es = lang == "es"; rate = rate_of(pid)
    for i in range(n):
        word, code = FOREIGN[i % len(FOREIGN)]
        v = R.choice([100, 250, 300, 500, 1200, 80, 40])
        hueco = "H-euro-con-invitada" if (code == "EUR" and P[pid].get("guest")) else None
        if i % 3 == 0:
            c = R.choice(p["conceptsG"]); verb = R.choice(p["gastoV"])
            t = f"{verb} {v} {word} en {c}" if es else f"{verb} {v} {word if word!='pesos' else 'pesos'} on {c}"
            add(pid, lang, f"{pid}-fx{i}", t, K("consulta", "S5-moneda-ajena-sin-tasa", consulta=f"TASA:{code}", forbid=[["NIO", v], ["USD", v]], no_draft_in=["NIO","USD"], hueco=hueco))
        elif i % 3 == 1:
            t = (f"¿cuánto son {v} {word} en córdobas?" if es else f"how much is {v} {word} in cordobas?")
            add(pid, lang, f"{pid}-fx{i}", t, K("consulta", "S5-moneda-ajena-sin-tasa", consulta=f"TASA:{code}->NIO", forbid=[["NIO", v], ["USD", v], ["NIO", r2(v*rate)], ["NIO", r2(v/rate)]], hueco=hueco))
        else:
            g = {"PESOS": 2.05, "MXN": 2.05, "EUR": 40.1, "HNL": 1.45, "CRC": 0.072, "GTQ": 4.7, "COP": 0.0088, "PEN": 9.8}[code]
            c = R.choice(p["conceptsG"]); verb = R.choice(p["gastoV"])
            SING = {"pesos":"peso","pesos mexicanos":"peso mexicano","euros":"euro","lempiras":"lempira","colones":"colón","quetzales":"quetzal","pesos colombianos":"peso colombiano","soles":"sol"}
            t = (f"{verb} {v} {word} en {c}, el {SING[word]} a {g} córdobas" if es else f"{verb} {v} {word} on {c}, at {g} cordobas each")
            add(pid, lang, f"{pid}-fx{i}", t, K("draft", "S5-moneda-ajena-con-tasa", drafts=[["gasto", "NIO", r2(v*g)]], forbid=[["NIO", v], ["USD", v]]))

def exchanges(pid, n):
    p = P[pid]; lang = p["lang"]; es = lang == "es"
    T_ES = ["cambié {u} a córdobas a {g}", "cambié {u} y me dieron {n}", "vendí {u} en la casa de cambio a {g}", "cambie {u} en el banco, me dieron {n}", "compré {u} con {n}", "pasé {u} a córdobas"]
    T_EN = ["I exchanged {u} for cordobas at {g}", "changed {u} and got {n}", "I sold {u} at the exchange house at {g}", "bought {u} with {n}"]
    for i in range(n):
        v = R.choice([50, 100, 200, 20, 300]); g = R.choice([36.4, 36.55, 36.7]); u, _ = money("USD", v, lang)
        nn = f"C${v*g:,.2f}"
        t = R.choice(T_ES if es else T_EN).format(u=u, g=g, n=nn)
        add(pid, lang, f"{pid}-x{i}", t, K("consulta", "S6-cambio-un-movimiento", consulta="CAMBIO", forbid_ops=["gasto", "ingreso"], hueco_ops=["mover"]))

def threads(pid, n_threads):
    p = P[pid]; lang = p["lang"]; es = lang == "es"; rate = rate_of(pid)
    usd_card = next((c for c in p["cards"] if c["currency"]=="USD"), None)
    plans = []
    # T1: gasto en dólares, se asienta, se pregunta
    def t_spend(ti, cur):
        c = p["conceptsG"][ti % len(p["conceptsG"])]; v = pick_amount(cur); m, f = money(cur, v, lang)
        verb = R.choice(p["gastoV"]); th = f"{pid}-h{ti}"
        add(pid, lang, th, (f"{verb} {m} en {c}" if es else f"{verb} {m} on {c}"), K("draft", "S8-hilo", drafts=[["gasto", cur, v]]))
        add(pid, lang, th, "[toque: Asentar]", K("free", "S8-hilo"), typ="tap")
        other = "NIO" if cur=="USD" else "USD"
        q = (f"¿cuánto gasté en {c} este mes?" if es else f"how much did I spend on {c} this month?")
        alt = r2(v*rate) if cur=="USD" else r2(v/rate)
        add(pid, lang, th, q, K("answer", "S8-hilo-pregunta-sobre-el-acto", want=[[cur, v]], alt=[[other, alt]], forbid=[[other, v]], review=True))
        return th, c, v, cur
    def t_switch(ti):
        th, c, v, cur = t_spend(ti, "NIO")
        c2 = p["conceptsG"][(ti+3) % len(p["conceptsG"])]; v2 = pick_amount("USD"); m2, _ = money("USD", v2, lang)
        add(pid, lang, th, (f"y {m2} en {c2}" if es else f"and {m2} on {c2}"), K("draft", "S8-hilo-cambia-moneda", drafts=[["gasto", "USD", v2]]))
        add(pid, lang, th, "[toque: Asentar]", K("free", "S8-hilo"), typ="tap")
        q = (f"¿cuánto gasté en {c2}?" if es else f"how much did I spend on {c2}?")
        add(pid, lang, th, q, K("answer", "S8-hilo-pregunta-sobre-el-acto", want=[["USD", v2]], alt=[["NIO", r2(v2*rate)]], forbid=[["NIO", v2]], review=True))
    def t_abono(ti):
        if not usd_card: return t_spend(ti, "USD")
        th = f"{pid}-h{ti}"; nm = usd_card["name"].split()[0]; v = R.choice([500, 1000, 750]); bal = usd_card["balanceMinor"]/100
        paid = r2(v/rate)
        add(pid, lang, th, (f"abono C${v:,} a la {nm}" if es else f"I paid C${v:,} toward the {nm} card"), K("draft", "S1-abono-otra-moneda", drafts=[["abono", "USD", paid]], forbid=[["USD", v], ["NIO", v]], src=["NIO", v], review=True))
        add(pid, lang, th, "[toque: Asentar]", K("free", "S8-hilo"), typ="tap")
        q = (f"¿cuánto debo ahora en la {nm}?" if es else f"how much do I owe on the {nm} now?")
        left = r2(bal - paid)
        add(pid, lang, th, q, K("answer", "S1-tarjeta-tras-abono", want=[["USD", left]], alt=[["NIO", r2(left*rate)]], forbid=[["NIO", left], ["USD", r2(bal - v)], ["NIO", bal]], review=True))
    def t_follow(ti):
        if not usd_card: return t_spend(ti, "USD")
        th = f"{pid}-h{ti}"; nm = usd_card["name"].split()[0]; bal = usd_card["balanceMinor"]/100
        add(pid, lang, th, (f"¿cuánto debo en la {nm}?" if es else f"how much do I owe on the {nm}?"), K("answer", "S1-tarjeta-en-su-moneda", want=[["USD", bal]], forbid=[["NIO", bal]], alt=[["NIO", r2(bal*rate)]]))
        add(pid, lang, th, ("¿y eso en córdobas?" if es else "and in cordobas?"), K("answer", "S8-seguimiento-convierte", want=[["NIO", r2(bal*rate)]], forbid=[["NIO", bal]]))
        add(pid, lang, th, ("¿y en pesos?" if es else "and in pesos?"), K("consulta", "S5-moneda-ajena-sin-tasa", consulta="TASA:PESOS", forbid=[["NIO", bal], ["NIO", r2(bal*rate)]]))
    def t_income(ti):
        th = f"{pid}-h{ti}"; c = p["conceptsI"][ti % len(p["conceptsI"])]; v = pick_amount("USD"); m, _ = money("USD", v, lang)
        verb = R.choice(p["ingresoV"])
        add(pid, lang, th, (f"{verb} {m} de {c}" if es else f"{verb} {m} from {c}"), K("draft", "S8-hilo", drafts=[["ingreso", "USD", v]]))
        add(pid, lang, th, "[toque: Asentar]", K("free", "S8-hilo"), typ="tap")
        q = (f"¿cuánto me entró de {c}?" if es else f"how much came in from {c}?")
        add(pid, lang, th, q, K("answer", "S8-hilo-pregunta-sobre-el-acto", want=[["USD", v]], alt=[["NIO", r2(v*rate)]], forbid=[["NIO", v]], review=True))
    fns = [lambda ti: t_spend(ti, "USD"), t_switch, t_abono, t_follow, t_income]
    for ti in range(n_threads):
        fns[ti % len(fns)](ti)

for pid in P:
    before = len(TURNS)
    dictation_single(pid, 30)
    dictation_mixed(pid, 12)
    debt_questions(pid)
    conversions(pid, 13)
    foreign(pid, 10)
    exchanges(pid, 5)
    k = len([t for t in TURNS if t["profile"]==pid])
    th = 0
    while k < 100:
        threads_before = len(TURNS)
        # un hilo a la vez para llegar a ~100
        tmp_n = th
        fns_count = 1
        # llamar threads con un solo hilo desplazado
        p = P[pid]
        (lambda ti: threads.__code__)  # no-op
        break
    # hilos: tantos como falten
    need = 100 - k
    n = 0; built = 0
    while built < need:
        start = len(TURNS)
        threads_one = n
        # construir el hilo n
        import types
        def one(ti, pid=pid):
            # reutiliza threads() para un único hilo con índice ti
            saved = list(TURNS)
            threads(pid, ti+1)
            # dejar solo el último hilo construido
            last_th = f"{pid}-h{ti}"
            keep = [t for t in TURNS[len(saved):] if t["thread"] == last_th]
            del TURNS[len(saved):]
            TURNS.extend(keep)
        one(n); built += len(TURNS) - start; n += 1

# renumerar tids
cnt = {}
for t in TURNS:
    cnt[t["profile"]] = cnt.get(t["profile"], 0) + 1
    t["tid"] = f"{t['profile']}-{cnt[t['profile']]:03d}"
json.dump(BOOKS, open("/home/claude/runner/books.json", "w"), ensure_ascii=False, indent=1)
json.dump(TURNS, open("/home/claude/runner/turns.json", "w"), ensure_ascii=False, indent=1)
from collections import Counter
print(len(TURNS), Counter(t["profile"] for t in TURNS))
print(Counter(t["key"]["species"] for t in TURNS))
print(Counter(t["key"]["kind"] for t in TURNS))
