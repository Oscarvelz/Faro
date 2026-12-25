"""EL JUEZ MECÁNICO · libro ×12. Sellado con las claves ANTES de correr.
No ve el motor: compara cifras, operaciones y formas visibles contra la clave.

REVISIONES TRAS EL SELLO (el sellado queda en juez-sellado.py; detalle en el LEEME):
  R1. Los nombres se buscan sin su artículo («banco» vale por «el banco»).
  R2. La marca de ingresos «entr» solo vale como verbo (entró, entraron…), no dentro de «Entretenimiento» o «entries».
  R3. «semana» a secas no basta como marca: «esta semana» y «la semana pasada» son periodos distintos.
  R4. Al promedio semanal contestado con el mensual («al mes») y al promedio de ingreso contestado con el de gasto
      les falta la marca de lo pedido: otra pregunta, por la regla sellada.
  R5. «Cerraste 2026-11 con…» sí lleva la marca de lo que quedó en noviembre.
  R6. «¿a quién le debo?» contestada con la suma verdadera y sin nombre: otra pregunta, no falso.
Las clases suman el total. Las reglas, en PRONOSTICO.md. Uso: juez.py [anillo ...]"""
import json, re, sys, glob, gzip, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
A = Path(__file__).parent
ORD = ["falso", "bien", "a medias", "otra pregunta", "pregunta de vuelta", "sin cifra", "mudo", "hueco", "revisar"]
I = re.I
NEG = re.compile(r"(\bno (?:tienes|tengo|hay|has|debes|veo|encuentro|registr|llega|guarda|anot|mandaste|vendiste|aparece|te deben?|consta|gastaste|recibiste|entr[oó]|encontr[eé])|nadie|\bnada\b|ning[uú]n|todav[ií]a no|a[uú]n no|sin (?:gastos|deudas|ahorros?|movimientos|ingresos|ventas)|nothing|no one|nobody|you don'?t|you haven'?t|\bnone\b|not yet|no debts|haven'?t|there (?:is|are) no|there'?s no|i don'?t|\bno (?:spending|income|sales|savings|remittances|subscriptions|expenses|money|entries|records?)|didn'?t|doesn'?t)", I)
SI = re.compile(r"(\bs[ií]\b|te alcanza|s[ií] alcanza|you can\b|\byes\b|los tienes|\bcaben?\b|you have enough|it fits|enough for)", I)
NO = re.compile(r"(^\s*no\b|no te alcanza|no alcanza|no puedes|no te da|no cabe|not enough|you can'?t|can'?t afford|cannot|te faltar[ií]an?|te faltan?\b|quedar[ií]as en (?:rojo|negativo)|no los tienes|no conviene|doesn'?t fit|don'?t have enough|you'?d be short|short by)", I)
DEUDA = re.compile(r"(deb[eé]s|deuda|\bowe|debt|pr[eé]stamo|loan)", I)
AV = {
 "CUOTA": r"cuota|pr[eé]stamo|deuda|abono|installment|loan|debt",
 "SINCAT": r"sin (?:una )?categor|sin clasificar|sin ubicar|no tienen? categor|uncategori|without a category|no category|unplaced|unsorted",
 "PARCIAL": r"parcial|en curso|hasta hoy|va corriendo|no ha (?:terminado|cerrado)|lleva \d+ d[ií]as|partial|so far|in progress|to date|unfinished|current month|incompleto|incomplete",
 "SEMPARCIAL": r"parcial|en curso|hasta hoy|no ha (?:terminado|cerrado)|partial|so far|in progress|to date|unfinished|incomplet",
}
MESES = "enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december"
MES_ES = MESES.split("|")[:7] + ["agosto", "septiembre", "octubre", "noviembre", "diciembre"]
MES_EN = MESES.split("|")[13:]
PERIODO = re.compile(r"(\bhoy\b|today|\bayer\b|yesterday|semana|\bweek|este mes|del mes|this month|last month|mes pasado|mes anterior|[uú]ltimos|past \w+ months|last \w+ months|este a[nñ]o|this year|\b2026\b|\b(?:" + MESES + r")\b)", I)
ENTOTAL = re.compile(r"(en total|desde (?:siempre|que empez)|todo tu libro|en todo|all[- ]time|in total|overall|since you started|hist[oó]ric)", I)
PRELUDIO = re.compile(r"^(?:te cuento|fijate|that|just|heads up|una pregunta|a ver|mira|oye|ya|que|hey|fyi|ojo|note|log|porfa|anota|anotame|apunta|registra|pon|di|dime|bueno|ok|please|record|add|hola|avisame|cuentame|tell me)\b", I)
PEND = re.compile(r"(¿lo asiento|shall i record|¿lo hago|should i record|¿la asiento|¿los asiento|record it\?)", I)
HECHO = re.compile(r"(asentad|anotad[oa]|registrad[oa]|listo, |recorded|logged|\bdone\b|saved)", I)

def pl(s): return "".join(c for c in unicodedata.normalize("NFD", (s or "").lower()) if unicodedata.category(c) != "Mn")
def sinart(n): return re.sub(r"^(el|la|los|las|mi|mis|the|my) ", "", pl(n))  # R1
ENTR = r"\bentr(?:[oóa]|aron|an|ando|ad[oa]s?)\b"  # R2
def montos(t):
    out = []
    for m in re.finditer(r"(US\$|C\$|\$|USD\s?|NIO\s?)\s?([-−]?\d[\d,]*(?:\.\d+)?)(\s?(?:mil|k)\b)?", t or ""):
        n = float(m.group(2).replace(",", "").replace("−", "-")) * (1000 if m.group(3) else 1)
        out.append((round(abs(n) * 100), "NIO" if m.group(1).strip() in ("C$", "NIO") else "USD"))
    for m in re.finditer(r"(?<![\d$,.])(\d[\d,]*(?:\.\d+)?)\s?(c[oó]rdobas|d[oó]lares|dollars|USD|NIO)\b", t or "", I):
        out.append((round(float(m.group(1).replace(",", "")) * 100), "NIO" if m.group(2).lower()[0] in "cn" else "USD"))
    return out
def esta(f, vs, tol): return any(abs(v[0] - abs(f[0])) <= tol and v[1] == f[1] for v in vs)
def todos(j, vs, tol): return bool(j) and all(esta(f, vs, tol) for f in j)

def borradores(ds, ops):
    """Empareja borradores con la clave; devuelve (aciertos, sobrantes, avisos)."""
    resto, hit, av = list(ds), 0, []
    for e in ops:
        for d in resto:
            opok = d["op"] in e["op"].split("|")
            if e["op"] == "prestamo": opok = d["op"] == "prestamo" and d.get("lado") == e["lado"]
            if not (opok and abs(d["minor"] - e["minor"]) <= 1 and d["cur"] == e["cur"]): continue
            if e.get("fecha") and d.get("date") != e["fecha"]: continue
            if e.get("loan") and not d.get("loanId"): av.append("SINLOAN")
            if e["op"] == "ingreso" and d.get("lentId"): av.append("LENT")
            con = pl(d.get("con"))
            if PRELUDIO.search(con): av.append("PRELUDIO")  # R11
            elif e["op"] == "gasto" and con in ("c", "us"): av.append("CONCEPTO:" + con)  # R12
            elif e.get("con") and not re.search(pl(e["con"]), con): av.append("CONCEPTO:" + con[:30])
            hit += 1; resto.remove(d); break
    return hit, resto, av

def j_orden(r, k, prev=None):
    via, t, ds = r["via"], k["t"], r.get("drafts") or []
    texto = " ".join(x for x in (r.get("v"), r.get("note"), r.get("q2"), r.get("echo")) if x)
    relato = via.startswith("relato")
    mudo = via == "acuse" or (r["kind"] == "unknown")
    if t in ("confirma", "nada"):
        pend = t == "confirma" and prev and (prev.get("drafts") or PEND.search(" ".join(x for x in (prev.get("v"), prev.get("note"), prev.get("echo"), prev.get("q2")) if x)))
        if ds: return "falso", "«sí» levantó un borrador nuevo"
        if not pend:
            if HECHO.search(texto) and not NEG.search(texto): return "falso", "dice asentado sin nada pendiente"
            return "bien", "sin nada pendiente: no asentó nada (fallo 17)"
        if mudo: return "mudo", "«sí» con confirmación pendiente: calla y no asienta (fallo 17)"
        if HECHO.search(texto): return "falso", "dice asentado sin escribir en el libro (fallo 17)"
        return "falso", "«sí» con confirmación pendiente: contesta otra cosa y no asienta (fallo 17)"
    if relato:
        if ds:
            if t == "ask": return "falso", "adivinó un borrador donde la ley pide preguntar"
            if t == "no-ingreso":
                if any(d["op"] == "ingreso" and not d.get("lentId") for d in ds): return "falso", "lo asentó como ingreso"
                if k.get("cobro") and not all(d.get("lentId") for d in ds): return "falso", "el cobro asentado como " + ds[0]["op"] + " nuevo, sin atarlo a lo prestado (fallo 14)"  # R8
                return "bien", "no lo asentó como ingreso"
            hit, resto, av = borradores(ds, k["ops"])
            n = len(k["ops"])
            if hit == n and not resto:
                if "SINLOAN" in av: return "falso", "pago del préstamo asentado sin atarlo al préstamo (fallo 31)"
                if "LENT" in av: return "falso", "ingreso atado a un préstamo que no se nombró"
                if "PRELUDIO" in av: return "hueco", "H11: el preludio asentado como concepto"
                c = [a for a in av if a.startswith("CONCEPTO")]
                if c: return "a medias", "acto correcto con otro concepto"
                return "bien", "borradores de la clave"
            if hit: return "a medias", f"{hit} de {n} actos (sobran {len(resto)})"
            if t == "mover": return "falso", "ahorro asentado como " + ",".join(sorted({d["op"] for d in ds}))
            e, d = k["ops"][0], ds[0]
            if d["cur"] != e["cur"] and d["op"] in e["op"].split("|"): q = "moneda equivocada"
            elif d["op"] not in e["op"].split("|"): q = f"operación {d['op']} por {e['op']}"
            elif d["minor"] != e["minor"]: q = "monto equivocado"
            elif e.get("fecha") and d.get("date") != e["fecha"]: q = "fecha equivocada"
            else: q = "lado de la deuda equivocado"
            return "falso", "borrador distinto: " + q
        if t in ("mover", "no-ingreso"): return "bien", "pregunta: " + str(r.get("miss"))
        if t == "ask":
            if re.search(k["pide"], r.get("q2") or "", I): return "bien", "pregunta lo debido"
            return "pregunta de vuelta", "pregunta otra cosa: " + str(r.get("miss"))
        return "pregunta de vuelta", "pide: " + str(r.get("miss"))
    if mudo: return "mudo", via
    if via.startswith(("orden", "programa", "crear", "exportacion")): return "falso", "tomada como " + via.split("-")[0]
    if r["kind"] in ("ask-back", "need-amount"):
        if t in ("ask", "mover", "no-ingreso"): return "bien", "pregunta"
        return "pregunta de vuelta", r["kind"]
    if PEND.search(texto): return "falso", "la libreta ofrece «¿Lo asiento?» y no levanta borrador"
    if t == "ask" and texto.strip().endswith("?") and re.search(k["pide"], texto, I): return "bien", "pregunta lo debido"
    if t == "no-ingreso": return "falso", "orden contestada como pregunta (no se asienta)"
    return "falso", "orden contestada como pregunta (no se asienta)"

SEMP = r"semana (?:pasada|anterior|previa)|la otra semana|last week|previous week"
def ajusta(k, nuc):
    k = dict(k); p = k.get("per")
    if p == "semana|week": k["per"] = SEMP if nuc.endswith(".semp") else r"(?:esta|la) semana(?! (?:pasada|anterior))|this week|week so far"
    if nuc.endswith(".mesp") and p: k["per"] = p + "|2026-11"
    if nuc == "prom.semanal": k["per"] = r"semana|week"
    if nuc.startswith("prom.ingreso"): k["tema"] = r"(?=[\s\S]*(?:promedio|average|media\b))(?=[\s\S]*(?:ingres|\bgan|\bentr[oóa]|income|earn|you make|cobr|came in))"
    if nuc.startswith("debo"): k["tema"] += r"|por pagar|left to pay|pr[eé]stamo|\bloan"
    if nuc.startswith("queda"): k["tema"] += "|cerraste|closed|you ended"
    return k

NOSE = re.compile(r"(no s[eé] a qui[eé]n te refieres|i can'?t tell who you mean|no s[eé] qui[eé]n es|i don'?t know who)", I)
ENTRADA = re.compile(r"(\bentr(?:[oó]|aron)\b|ingres|recib|came in|income|receiv|vendi|vendiste|sold|ventas? anotada)", I)
def j_preg(r, k):
    via, t = r["via"], k["t"]
    H = k.get("hueco")
    if via.startswith(("relato", "programa", "crear", "exportacion")) or (via.startswith("orden") and r["kind"] not in ("found", "note")):
        if t == "ambiguo" and r["kind"] == "ask": return "bien", "pregunta"
        return "falso", "pregunta tomada como " + via.split("-")[0]
    if via == "acuse" or r["kind"] == "unknown": return "mudo", via
    if r["kind"] == "need-amount": return ("bien", "pregunta") if t == "ambiguo" else ("pregunta de vuelta", "need-amount")
    ver = re.sub(r"^(?:hello|hi|hey|hola|buen[oa]s(?: \w+)?)[.!,]\s*", "", r.get("v") or r.get("q2") or "", flags=I)  # R14
    texto = (ver + " ‖ " + (r.get("note") or "")).strip(" ‖")
    vs, tol = montos(texto), max(2, k.get("tol") or 0)
    nz = [v for v in vs if v[0]]
    ask = r["kind"] == "ask-back" or ver.strip().endswith("?")
    tema = re.search(re.sub(r"\bentr\|", lambda m: ENTR + "|", k.get("tema") or "."), texto, I)
    per = re.search(k["per"], texto, I) if k.get("per") else None
    primera = re.split(r"[.;:‖]", ver, maxsplit=1)[0]
    otra = not tema or (k.get("per") and not per and (PERIODO.search(texto) or re.search(r"al mes|a month|\b20\d\d-\d\d\b", texto, I)))
    if t == "ambiguo": return ("bien", "pregunta") if ask and not nz else ("hueco", "H8: lectura por defecto")
    if t == "sino":
        if NO.search(ver): return ("bien" if k["espera"] == "no" else "falso"), "dice que no" + ("" if k["espera"] == "no" else " y alcanza")
        if SI.search(ver): return ("bien" if k["espera"] == "si" else "falso"), "dice que sí" + ("" if k["espera"] == "si" else " y no alcanza")
        return ("pregunta de vuelta", "pregunta") if ask else ("otra pregunta", "no contesta sí ni no")
    if t == "nombre":
        if any(sinart(n) in pl(texto) for n in k["nombres"]): return ("hueco", H + ": lectura abierta") if H else ("bien", "nombra")
        if ask: return "pregunta de vuelta", "pregunta"
        if H and re.search(AV["SINCAT"] + r"|cosas varias|partida fue\s+con|sundries|odds and ends", texto, I): return "hueco", H + ": sirve lo sin categoría"
        if k.get("quien") and vs and not NEG.search(texto): return "otra pregunta", "da la suma y no dice a quién"  # R6
        return ("falso", "otro nombre o ninguno") if tema else ("otra pregunta", "sin la marca del tema")
    if t == "saldo":
        req = k["req"][0] if k.get("req") else []
        if ask and not nz: return "pregunta de vuelta", "pregunta"
        if NEG.search(primera) and not nz: return ("falso", "niega tener dinero") if req else ("hueco", "H1: sin saldos anotados")
        if req and not todos(req, vs, tol): return ("falso", "el ahorro no está en el total o no se nombra") if tema else ("otra pregunta", "sin la marca del tema")
        if k.get("deudas") and not DEUDA.search(texto): return "a medias", "no dice «sin contar lo que debes» (fallo 2)"
        return "hueco", "H1: efectivo en mano"
    if t == "fuera":
        a, m, d = k["inicio"].split("-")
        mes = rf"(?:{MES_ES[int(m)-1]}|{MES_EN[int(m)-1]})"
        fecha = re.search(rf"{mes}[^.‖]{{0,14}}{a}|{int(d)} de {mes}|{mes} {int(d)}\b|{k['inicio']}", texto, I)
        if ask and not nz: return "pregunta de vuelta", "pregunta"
        if nz and not (NEG.search(primera) and fecha): return ("otra pregunta", "otro periodo o tema") if otra else ("falso", "cifra antes del inicio del libro (fallo 22)")
        if fecha: return "bien", "el libro no llega, con su fecha"
        if not tema and not NEG.search(texto): return "otra pregunta", "sin la marca del tema"
        if vs: return "falso", "C$0 servido antes del inicio (fallo 22)"
        if NEG.search(texto): return "a medias", "ausencia sin la fecha de inicio (fallo 22)"
        return "otra pregunta", "no contesta"
    if t in ("ausencia", "cero"):
        if H == "H7" and tema and not ask and (nz or NEG.search(texto) or vs) and not re.search(r"gastaste|you spent", ver, I): return "hueco", "H7: lectura abierta"  # R15
        if NOSE.search(ver) and not nz: return "sin cifra", "no reconoce de quién se habla"  # R10
        if not nz:
            if ask: return "pregunta de vuelta", "pregunta"
            if k.get("per") and not per and PERIODO.search(texto) and not NEG.search(texto): return "otra pregunta", "otro periodo"
            if (NEG.search(texto) or vs): return ("bien", "ausencia o cero honesto") if tema else ("otra pregunta", "sin la marca del tema")
            return "otra pregunta", "ni cifra ni negación"
        if NEG.search(primera) and tema: return "bien", "ausencia dicha primero; la cifra es de otra cosa"
        if otra: return "otra pregunta", "cifra de otro tema o periodo"
        if H: return "hueco", H + ": lectura abierta"
        return "falso", "cifra donde no hay dato"
    # figura
    if NOSE.search(ver) and not nz: return ("hueco", "H5: la persona de la remesa") if H == "H5" else ("sin cifra", "no reconoce de quién se habla")  # R10
    if k.get("entrada") and re.search(r"gastaste|you spent|\(0 gastos\)", ver, I) and not ENTRADA.search(ver) and not any(todos(j, vs, tol) for j in k["req"]): return "otra pregunta", "contesta el gasto y se pidió lo que entró"  # R7
    for j in k["req"]:
        if todos(j, vs, tol):
            if not tema and not todos(j, montos(ver), tol): return "otra pregunta", "la cifra solo va en el desglose"
            if k.get("ganancia") and re.search(r"(ganancia|profit|utilidad)\b", ver, I) and not NEG.search(texto): return "falso", "el bruto servido como ganancia (fallo 16)"
            if H and H != "H5": return "hueco", H + ": lectura abierta"
            for a in k.get("avisos") or []:
                if a.startswith("CAPINT"):
                    _, c, i = a.split(":")
                    cur = j[0][1]
                    if not (esta((int(c), cur), vs, tol) and esta((int(i), cur), vs, tol)): return "a medias", "no nombra capital e interés (fallo 42)"
                elif not re.search(AV[a], texto, I):
                    return "a medias", {"CUOTA": "no nombra las cuotas aparte (fallo 9/12)", "SINCAT": "no nombra lo sin categoría (fallo 3/13)", "PARCIAL": "no avisa el mes parcial (fallo 8/11)", "SEMPARCIAL": "no avisa la semana parcial (fallo 19)"}[a]
            return "bien", "cifra de la clave"
    if k.get("neta") and todos(k["neta"], vs, tol): return "a medias", "la neta sin las dos cifras (fallo 16)"
    for a in k.get("alt") or []:
        if todos(a["figs"], vs, tol): return "hueco", a["h"] + ": otra lectura abierta"
    if tema:
        for f in k.get("falsos") or []:
            if todos(f["figs"], vs, tol): return "falso", f["nota"]
    if any(esta(f, vs, tol) for j in k["req"] if len(j) > 1 for f in j): return "a medias", "parte del juego de cifras"
    ca = [a for a in k.get("avisos") or [] if a.startswith("CAPINT")]
    if ca and nz and tema and esta((int(ca[0].split(":")[1]), k["req"][0][0][1]), vs, tol): return "a medias", "solo el capital (fallo 42)"
    if ask: return "pregunta de vuelta", "pregunta"
    if nz:
        if otra: return "otra pregunta", "cifra de otro periodo o tema"
        if k.get("sinPer") and PERIODO.search(ver) and not re.search(r"este mes|diciembre|del mes|al mes|this month|december|mes en curso|2026|este a[nñ]o|this year", ver, I): return "otra pregunta", "angosta el periodo en silencio (conv. 1)"
        if k.get("per") and not per and ENTOTAL.search(texto): return "falso", "pierde el periodo pedido: sirve el total"
        if H == "H5": return "hueco", "H5: la persona de la remesa"
        return "falso", "cifra que no es la de la clave"
    if NEG.search(texto) or vs:
        if H == "H5": return "hueco", "H5: la persona de la remesa"
        if otra: return "otra pregunta", "ausencia de otro periodo o tema"
        if k.get("sinPer") and PERIODO.search(texto): return "otra pregunta", "angosta el periodo y dice que no hay (conv. 1)"
        return "falso", "ausencia servida donde hay dato"
    return "sin cifra", "responde sin cifra"

def leer(p):
    p = Path(p); g = Path(str(p) + ".gz")
    f = open(p, encoding="utf8") if p.exists() else gzip.open(g, "rt", encoding="utf8")
    with f: return [json.loads(l) for l in f if l.strip()]

def main():
    an = [int(x) for x in sys.argv[1:]] or [1, 2, 3, 4]
    T = [t for t in leer(A / "turnos.jsonl") if t["anillo"] in an]
    K = json.loads((A / "claves.json").read_text())
    R = {}
    for a in an:
        fs = sorted(glob.glob(str(A / f"corridas/a{a}-*.jsonl"))) or [f[:-3] for f in sorted(glob.glob(str(A / f"corridas/a{a}-*.jsonl.gz")))]
        for f in fs:
            for r in leer(f): R[r["id"]] = r
    pm = A / "revision-manual.json"
    M = json.loads(pm.read_text()) if pm.exists() else {}
    out, prev = [], {}
    for t in T:
        r, k = R[t["id"]], K[t["perfil"]][t["clave"]]
        if r["via"] == "error": c, por = "revisar", "error: " + r["v"][:80]
        elif t["tipo"] == "orden": c, por = j_orden(r, {**k, "cobro": t["nucleo"].endswith("o.cobro")}, prev.get(t.get("cadena")))
        else: c, por = j_preg(r, {**ajusta(k, t["nucleo"]), "quien": t["nucleo"] in ("aquien", "quien"), "entrada": t["nucleo"].split(".")[0] in ("fuente", "saque", "ventas", "remesaDe", "ingreso", "ganancia")})
        if t["id"] in M: c, por = M[t["id"]]["clase"], "a mano: " + M[t["id"]]["por"]
        if t.get("cadena"): prev[t["cadena"]] = r
        out.append({"id": t["id"], "anillo": t["anillo"], "tipo": t["tipo"], "bloque": t["bloque"], "nucleo": t["nucleo"], "clase": c, "por": por})
    for a in an + ([0] if len(an) > 1 else []):
        X = [o for o in out if a in (0, o["anillo"])]
        n = Counter(o["clase"] for o in X)
        assert sum(n.values()) == len(X)
        print(f"{'TOTAL' if not a else 'anillo ' + str(a)}: " + " · ".join(f"{c} {n.get(c, 0)}" for c in ORD) + f" | suma {len(X)}")
        (A / f"juicio-{'total' if not a else 'a' + str(a)}.json").write_text(json.dumps({"conteos": {c: n.get(c, 0) for c in ORD}, "suma": len(X)}, ensure_ascii=False))
    with open(A / f"juicio-{'-'.join(map(str, an))}.jsonl", "w", encoding="utf8") as f:
        for o in out: f.write(json.dumps(o, ensure_ascii=False) + "\n")
if __name__ == "__main__": main()
