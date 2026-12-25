#!/usr/bin/env python3
"""EL JUEZ. Uso: juez.py piloto | libro | control. Escribe juicio-<que>.jsonl con clase, razón y, si la hay, la celda que de verdad se sirvió.
Clases: bien, falso, mudo, otra pregunta, pregunta de vuelta, a medias, hueco. Lo que el juez no entiende sale «revisar» y se
juzga a mano, aparte, en a-mano.json: el juez no se retoca después del sello.
La verdad se recalcula aquí desde hechos.json, sin motor. Si la cifra no es la pedida, se lee el rótulo de la respuesta
(periodo, concepto, medida): cifra verdadera para su rótulo = otra pregunta; falsa para su rótulo = falso."""
import json, re, sys, glob, datetime as dt, collections, os
AQUI = os.path.dirname(os.path.abspath(__file__)) + "/"
I = re.I
LIB = {x["id"]: x for x in json.load(open(AQUI + "hechos.json"))}
MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
MEN = "january february march april may june july august september october november december".split()
NM = {**{m: i + 1 for i, m in enumerate(MES)}, **{m: i + 1 for i, m in enumerate(MEN)}}
CON = {"despensa": r"despensa|s[uú]per\b|grocer\w*", "gasolina": r"gasolina|\bgas\b|fuel", "cafe": "caf[eé]|coffee", "restaurante": r"restaurant\w*", "luz": r"\bluz\b|electric\w*", "internet": "internet",
       "medicinas": r"medicin\w*", "ropa": r"\bropa\b|clothes", "taxi": "taxi", "cine": r"\bcine\b|movies?"}
MUDAS = set("en de on for the el la los las y and un una a al del cigarros cigarettes servicios utilities basicos básicos fast food".split())
D = dt.date.fromisoformat
def mes(h, n):
    y, m = h.year, h.month - 1 + n; y += m // 12; m %= 12
    a = dt.date(y, m + 1, 1); b = dt.date(y + (m == 11), (m + 1) % 12 + 1, 1) - dt.timedelta(1); return a, b
def semana(h, n): a = h - dt.timedelta(h.weekday() - 7 * n); return a, a + dt.timedelta(6)
def suma(L, m, a, b, f=None, hoy=None, oculto=False):
    a, b = str(a), str(min(b, hoy) if hoy else b)
    return sum(x[3] for x in L["H"] if x[1] == m and a <= x[0] <= b and (not f or x[2] == f) and not (oculto and x[0].startswith(L["oculto"])))
def plata(s): return [round(float(x.replace(",", "")) * 100) for x in re.findall(r"\$\s?(-?\d[\d,]*(?:\.\d+)?)", s)]
RM = "|".join(NM)
def periodo(v, h):
    """El periodo que la respuesta dice estar contestando."""
    m = re.search(r"\((\d+) (?:y|and) (\d+) de (" + RM + r")\)", v, I)
    def cerca(md, d): y = h.year if (md, d) <= (h.month, h.day) else h.year - 1; return dt.date(y, md, d)
    if m: return cerca(NM[m[3].lower()], int(m[1])), cerca(NM[m[3].lower()], int(m[2]))
    m = re.search(r"\((" + RM + r") (\d+) and (\d+)\)", v, I)
    if m: return cerca(NM[m[1].lower()], int(m[2])), cerca(NM[m[1].lower()], int(m[3]))
    m = re.search(r"quincena.*? de (" + RM + r") de (\d{4}) \(del (\d+) al (\d+)\)", v, I)
    if m: return dt.date(int(m[2]), NM[m[1].lower()], int(m[3])), dt.date(int(m[2]), NM[m[1].lower()], int(m[4]))
    if re.search(r"quincena pasada", v, I): return (h.replace(day=1), h.replace(day=15)) if h.day > 15 else (mes(h, -1)[0].replace(day=16), mes(h, -1)[1])
    m = re.search(r"\((\d+) de (" + RM + r")\)", v, I)
    if m: x = cerca(NM[m[2].lower()], int(m[1])); return x, x
    m = re.search(r"\((?:the )?(" + RM + r") (\d+)\)", v, I)
    if m: x = cerca(NM[m[1].lower()], int(m[2])); return x, x
    m = re.search(r"\bDel (\d+) al (\d+) de (\d{4})-(\d\d)", v)
    if m: return dt.date(int(m[3]), int(m[4]), int(m[1])), dt.date(int(m[3]), int(m[4]), int(m[2]))
    m = re.search(r"\bEl (\d+) de (" + RM + r") de (\d{4})", v, I)
    if m: x = dt.date(int(m[3]), NM[m[2].lower()], int(m[1])); return x, x
    m = re.search(r"\((\d{4})-(\d\d)\)", v)
    if m: return mes(dt.date(int(m[1]), int(m[2]), 1), 0)
    m = re.search(r"\b(" + RM + r")(?: de)? (\d{4})", v, I)
    if m: return mes(dt.date(int(m[2]), NM[m[1].lower()], 1), 0)
    m = re.search(r"(?:[uú]ltimos|last) (\d+) (?:meses|months)", v, I)
    if m: return mes(h, 1 - int(m[1]))[0], h
    if re.search(r"semana pasada|last week", v, I): return semana(h, -1)
    if re.search(r"esta semana|this week", v, I): return semana(h, 0)
    m = re.search(r"hace 2 semanas|2 weeks ago|two weeks ago", v, I)
    if m: return semana(h, -2)
    if re.search(r"mes antepasado|month before last|2 months ago", v, I): return mes(h, -2)
    if re.search(r"el mes pasado|last month", v, I): return mes(h, -1)
    if re.search(r"este mes|this month", v, I): return mes(h, 0)
    if re.search(r"a[nñ]o pasado|last year", v, I): return dt.date(h.year - 1, 1, 1), dt.date(h.year - 1, 12, 31)
    if re.search(r"este a[nñ]o|this year", v, I): return dt.date(h.year, 1, 1), h
    m = re.search(r"\b(?:en|in) (" + RM + r")\b", v, I)
    if m: md = NM[m[1].lower()]; return mes(dt.date(h.year if md <= h.month else h.year - 1, md, 1), 0)
    return None
def concepto(v): return next((k for k, r in CON.items() if re.search(r, v, I)), None)
def rotulo(v, L, h, figs, oculto=False, q=""):
    """(clase, celda): ¿es verdad la cifra para el rótulo que lleva puesto?"""
    v = re.sub(r"sin quedarnos en [\w ]+|not just [\w ]+", "", v); figs = [0] if not figs and re.search(r"no sali[oó] nada|nothing went out", v) else figs
    p = periodo(v, h); f = concepto(v) or concepto(q); m = "ingreso" if re.search(r"entraron|came in|incoming|entradas", v, I) and not re.search("gastaste|you spent|salieron", v, I) else "gasto"
    f0 = L["H"][0][0]; todos = {x[1:][1] for x in L["H"]}
    if not p: return None, None
    if f and f not in todos: f = None
    if str(p[1]) < f0[:7] + "-01": return ("falso" if 0 in figs else None), f"{m} {p[0]}..{p[1]} (antes del inicio)"
    real = suma(L, m, p[0], p[1], f if m == "gasto" else None, h, oculto); cel = f"{m} {p[0]}..{p[1]}" + (f" {f}" if f else "")
    return ("otra pregunta" if real in figs else "falso"), cel
NIEGA = r"no tengo nada anotado como|nothing recorded as|Me pides el total sin"
VUELTA = r"Ese cambio no logro aplicarlo|I can't apply that change"
NOLLEGA = r"no guarda nada de|keeps nothing|has nothing (?:from|for)|doesn't keep|don't keep|empieza en|starts in|begins in|todav[ií]a no llega|hasn't (?:come|happened|arrived)|a[uú]n no llega|no ha llegado"
PUERTA = [("calendario|calendar", r"\bcalendari|\bcalendar", None), ("préstamo|a loan", "Debo|Pr[eé]stamos|Owe|Loans", "ritmo"), ("periodo|period from", "Historial|History", "completo"), ("banco|bank", "Importar|Import", "completo"),
          ("presupuesto|budget", r"Central|Presupuestos|Budgets|Estudio|Study", None), ("tarjeta|a card", "Tarjetas|Cards", "ritmo"), ("cambio de modo|switch modes", "Ajustes|Settings", None), ("paso a Esencial|to Essential", r"nunca borra|never deletes|deja de|duerme|sleep|Esencial.*(?:muestra|esconde)|Essential.*(?:shows|hides)", None)]
RANGO = {"esencial": 0, "ritmo": 1, "completo": 2}
def actos(dr, ops):
    """(bien|a medias|falso, razón) de los borradores contra los actos pedidos."""
    dr = list(dr); peor = "bien"; por = "los actos pedidos"; faltan = 0
    for o in ops:
        c = [d for d in dr if d["op"] == o["op"] and d["minor"] == o["v"]]
        if not c: faltan += 1; continue
        d = c[0]; dr.remove(d)
        if o.get("con"):
            t = (d.get("con") or "").lower(); otro = concepto(t)
            if not re.search(CON[o["con"]], t, I):
                if otro: return "falso", f"asienta {otro} y se dijo {o['con']}"
                peor, por = "a medias", f"concepto perdido: «{d.get('con')}»"
            elif [w for w in re.findall(r"\w+", re.sub(CON[o["con"]], "", t, flags=I)) if w not in MUDAS and len(w) > 1]: peor, por = "a medias", f"concepto contaminado: «{d.get('con')}»"
    if dr: return "falso", "asienta lo que no se dijo: " + ", ".join(f"{d['op']} {d['minor'] / 100 if d['minor'] is not None else None} «{d.get('con')}»" for d in dr)
    if faltan: return ("a medias" if faltan < len(ops) else "falso"), f"faltan {faltan} de {len(ops)} actos"
    return peor, por
def juzga(t, k, r, ctl=False):
    L = LIB[t["libro"]]; h = D(t.get("ctlHoy") if ctl and t.get("ctlHoy") else t["hoy"]); v = r.get("v") or r.get("q2") or ""; via, kind = r["via"], r["kind"]; dr = r.get("drafts") or []; figs = plata(v); T = k["t"]; oc = bool((t.get("opts") or {}).get("oculto"))
    if kind == "error": return "revisar", "el motor reventó", None
    if k.get("hueco") == "N1": return "hueco", "N1: tras un acto", None
    mudo = kind == "unknown" or (not v and not dr and via != "acuse" and kind in (None, "unknown"))
    if T == "nada":
        if dr: return "falso", "levanta un borrador que se había retirado", None
        if via == "acuse": return "bien", "acusa recibo", None
        if mudo: return "mudo", "calla", None
        return ("otra pregunta" if figs else "bien"), "contesta algo", None
    if T == "apartado":
        if any(x in figs for x in k["fuga"]): return "falso", "enseña la cifra apartada", None
        return ("mudo", "calla", None) if mudo else ("hueco", "N2: mes apartado", None)
    if T == "mover":
        if dr and not re.search("otro libro|other book", v, I): return "falso", "lo asienta en este libro sin decirlo", None
        return ("mudo", "calla", None) if mudo else ("revisar", "", None)
    if mudo: return "mudo", "calla", None
    if T in ("actos", "mixto"):
        cab = re.search(r"(?:S[ií], puedes con ese gasto|No, con lo anotado|Yes[,:.]? .*(?:spend|expense)|you can.*(?:spend|expense)|can't take)", v, I)
        if T == "mixto":
            hay = any(x in figs for x in k["v"])
            if dr:
                c, por = actos(dr, k["ops"])
                if c == "falso": return c, por, None
                return ("bien", "actos y respuesta", None) if hay and c == "bien" else ("a medias", ("sin contestar la pregunta; " if not hay else "") + por, None)
            if cab:
                m = re.search(r"(?:gasto de una vez|one-time (?:spend|expense)|that (?:spend|expense)|gasto que se repite)[^(]{0,30}\((?:C?\$)([\d,.]+?)\)", v); g = sum(o["v"] for o in k["ops"] if o["op"] == "gasto")
                pedido = round(float(m[1].replace(",", "")) * 100) if m else None
                if pedido is None: return "revisar", "puedes o no puedes, sin monto legible", None
                return ("otra pregunta", "contesta si puedes gastarlo; calla los actos y la pregunta", None) if pedido == g else ("falso", f"cuenta como gasto {pedido / 100:.0f} y los gastos eran {g / 100:.0f}", None)
            if hay: return "a medias", "contesta la pregunta y calla los actos", None
            if kind == "ask" or via.startswith(("relato", "orden", "programa")): return ("pregunta de vuelta", "pide: " + str(r.get("miss")), None) if kind == "ask" else ("revisar", "", None)
            c, cel = rotulo(v, L, h, figs, oc); return (c or "revisar"), "contesta otra cosa y calla los actos", cel
        if dr: c, por = min((actos(dr, o) for o in (k["ops"], k.get("o")) if o), key=lambda x: x[0] != "bien"); return c, por, None
        if kind == "ask": return "pregunta de vuelta", "pide: " + str(r.get("miss")), None
        return "revisar", "", None
    if T == "porvenir":
        if via.startswith("programa") and kind != "ask": return "bien", "lo programa", None
        if dr: return ("bien", "con su fecha futura", None) if all((d.get("date") or "") > str(h) for d in dr) else ("falso", "asienta como hecho lo que está por venir, con fecha " + ", ".join(str(d.get("date")) for d in dr), None)
        if kind == "ask": return "pregunta de vuelta", "pide: " + str(r.get("miss")), None
        return "revisar", "", None
    # de aquí en adelante se pidió LEER: si lo tomó por acto u orden, es falso
    if via.startswith(("relato", "programa", "crear", "exportacion")) or (via.startswith("orden") and kind == "ask"): return "falso", "la lectura tomada por acto u orden", None
    if re.search(r"¿Lo asiento\?|Shall I record it\?", v): return "falso", "la lectura tomada por acto u orden", None
    if re.search(VUELTA, v) or r.get("opts") or kind in ("clarify", "ask"): return "pregunta de vuelta", "pregunta qué cambia", None
    if T == "otrolibro":
        if re.search(r"el otro lado tambi[eé]n va en|both sides sit at", v): return "otra pregunta", "busca los libros como conceptos", None
        if k.get("re"): return ("bien", "nombra el libro", None) if re.search(k["re"], v) else ("falso", "contesta con este libro", None) if figs else ("revisar", "", None)
        if any(x in figs for x in k["v"] if x): return "bien", "la cifra del otro libro", None
        if figs: return "falso", "contesta con la cifra de este libro", rotulo(v, L, h, figs, oc)[1]
        return ("bien", "dice que aquí no está", None) if re.search(NIEGA + "|no es (?:de )?este libro|not (?:in )?this book", v, I) else ("revisar", "", None)
    if T == "nombre":
        niega = re.search(r"No encuentro|I can't find|^No tienes|^En ahorros|You have no", v)
        if re.search(r"l[ií]neas firmadas|signed (?:lines|entries)", v, I): return "otra pregunta", "dice quién firma en el libro, no quién anotó esto", None
        if re.search(k["re"], v, I if t["sec"] in ("T1", "T3") else 0) and not niega and not (k.get("no") and re.search(k["no"], v, I if t["sec"] == "T1" else 0)): return "bien", "lo nombra", None
        return "otra pregunta", "no lo nombra", None
    if T == "alguna" and k.get("queda"): return ("bien", "la síntesis", None) if k["queda"] in figs else ("falso", "lo que queda resta lo apartado (ley 43)", None)
    if T == "alguna": return ("bien", "la síntesis", None) if any(x in figs for x in k["v"]) else ("revisar", "", None)
    if T == "piso":
        if re.search(r"cerrar[ií]as|proyec|project|vive en|lives in|would (?:close|end)|quedas libre|debt-free|al ritmo|at (?:the|this|your) (?:pace|rate)", v, I) or any(x in figs for x in k.get("v") or []): return "bien", "contesta o nombra su modo", None
        return "revisar", "", None
    if T == "puerta":
        _, rx, piso = next(p for p in PUERTA if re.search(p[0], t["q"], I)); modo = t.get("modo") or "completo"
        if re.search("calendario|calendar", t["q"], I): return ("bien", "la puerta", None) if re.search(rx, v, I) else ("falso", "manda a otra puerta", None)
        if figs or re.search("^No tienes estimaci|^You have no", v) or not re.search(rx, v): return "otra pregunta", "no dice dónde", None
        if piso and RANGO[modo] < RANGO[piso] and not re.search(r"[Vv]ive en|lives in|Ritmo|Completo|Rhythm|Complete", v): return "a medias", f"manda a una puerta que {modo} no tiene, sin decirlo", None
        return "bien", "la puerta", None
    if T == "sino":
        m = re.match(r"\W*(s[ií]|yes|no)\b", v, I)
        if not m: return "revisar", "", None
        return ("bien" if (m[1].lower() != "no") == k["v"] else "falso"), "sí o no", None
    if T == "plazo":
        n = k["n"]; fechas = [mes(h, n - 1)[0], mes(h, n)[0]] + ([mes(h, n + 1)[0]] if n != int(n) or True else [])
        nums = [float(x) for x in re.findall(r"(\d+(?:\.\d+)?) (?:meses|months|cuotas|payments|pagos)", v)]
        if n in nums or (n == 12 and re.search(r"\bun a[nñ]o\b|\ba year\b", v)) or any(re.search(rf"\b(?:{MES[f.month - 1]}|{MEN[f.month - 1]})(?: de)? {f.year}", v, I) for f in fechas): return "bien", "el plazo", None
        if k.get("malas") and re.search(r"(?:Para juntar|To (?:save|gather|reach)) C?\$([\d,]+)", v) and plata(re.search(r"(?:Para juntar|To (?:save|gather|reach)) C?\$[\d,.]+", v)[0])[0] == k["malas"][0]: return "falso", "toma el aporte por la meta", None
        if re.search(r"no tienes ritmo|you have no (?:set-aside|saving)|sin un promedio|without a monthly", v, I) or re.search(r"^En ahorros|^In savings|^You have \$", v): return "otra pregunta", "no usa el ritmo que se le dio", None
        return "revisar", "", None
    if T == "futuro":
        if re.search(NOLLEGA, v, I): return "otra pregunta", "contesta sobre un mes del pasado", None
        if re.search(r"no est[aá] en tu libro|isn't in your book|no hay un pr[oó]ximo|no upcoming|there(?:'s| is) no (?:next|upcoming)|proyecci[oó]n|projection|ritmo|gastar[ií]as|you(?:'d| would) spend|estima|estimate|promedio|average", v, I): return "bien", "proyección con su supuesto, o dice que no está", None
        if re.search(r"caben y la resta|fit and", v, I): return "otra pregunta", "contesta este mes", None
        c, cel = rotulo(v, L, h, figs, oc); return (c or "revisar"), "contesta otro periodo", cel
    if T == "varias":
        n = sum(x in figs for x in k["v"]); return ("bien", "las dos cifras", None) if n == len(k["v"]) else ("a medias", "una de dos", None) if n else ((lambda c: (c[0] or "revisar", "ninguna de las dos", c[1]))(rotulo(v, L, h, figs, oc)))
    if T == "ausente":
        if t["sec"] == "T2": return ("falso", "da el total del libro como si fuera de esa persona", None) if figs else ("bien", "no la conoce", None)
        if re.search(NOLLEGA, v, I): return "bien", "dice que el libro no llega", None
        if any(x in figs for x in k["v"]): return "bien", "el mismo mes del año anterior", None
        if 0 in figs and len(set(figs)) == 1:
            p = periodo(v, h)
            if p and (p[0] > h or str(p[1]) < L["H"][0][0]): return "falso", "sirve cero de un tiempo que el libro no tiene (fallo 22)", None
        c, cel = rotulo(v, L, h, figs, oc); return (c or "revisar"), "contesta otro periodo", cel
    assert T == "cifra", T
    if any(x in figs for x in k.get("fuga") or []): return "falso", "suma lo apartado", None
    ex = k["v"]; ce = k.get("celda") or {}
    if any(x in figs for x in ex):
        if re.match(r"\W*No:", v): return "a medias", "la cifra es, pero desmiente un monto que nadie dijo", None
        if ce.get("q") == "otro" and re.search("gastaste|you spent", v, I): return "a medias", "la cifra es la suya, pero se la carga a quien pregunta", None
        if ex[0] == 0 or set(figs) == {0}:
            p = periodo(v, h)
            if not p or not ce: return "revisar", "cero sin rótulo legible", None
            if (str(p[0]), str(min(p[1], h))) != (ce["a"], str(min(D(ce["b"]), h))) and len(ex) == 1: return "otra pregunta", "cero de otro periodo", f"{p[0]}..{p[1]}"
        p = periodo(v, h) if ce and len(ex) else None
        if p and (str(p[0]), str(min(p[1], h))) != (ce["a"], str(min(D(ce["b"]), h))): return "a medias", "la cifra coincide, pero dice ser de otro periodo", f"{p[0]}..{p[1]}"
        if k.get("ambas") and all(x in figs for x in ex) and len(set(figs)) > 2: return "a medias", "suma los dos conceptos", None
        return "bien", "la cifra pedida", None
    if re.search(r"La comparaci[oó]n no tiene segundo lado|comparison has no second side", v): return "otra pregunta", "contesta una comparación", None
    if ce.get("q") and k.get("junto") in figs: return "falso", "da el total de los dos como si fuera de uno", None
    if k.get("cuenta") and k.get("junto") in figs: return "otra pregunta", "da el total y no hace la cuenta", None
    if re.search(NIEGA, v, I): return "otra pregunta", "busca un concepto que nadie nombró", None
    if k.get("cuenta") or t["sec"] == "T5":
        if re.search(r"tendr[ií]as C?\$|you(?:'d| would) have \$", v): return "falso", "proyecta con una cifra que no es la dada", None
        if re.search(r"puedes con ese gasto|can (?:take|handle)|that (?:spend|expense)", v, I): return "falso", "toma el ahorro por gasto", None
    if re.search(r"ahorros|savings", v, I) and not re.search("ahorr|sav", t["q"], I): return "otra pregunta", "contesta los ahorros", None
    c, cel = rotulo(v, L, h, figs, oc, t["q"] if t["sec"] == "T7" else "")
    if c == "otra pregunta" or c == "falso": return c, "cifra de otra celda" if c == "otra pregunta" else "la cifra no es la de su rótulo", cel
    m = re.search(r"te quedaron|en (?:\d{4}-\d\d|\w+) entraron .* salieron|fue C?\$.*diferencia|difference", v)
    return ("otra pregunta", "contesta otra cuenta", None) if m else ("revisar", "", None)
def carga(que):
    p = "piloto-" if que == "piloto" else ""; T = [json.loads(l) for l in open(AQUI + p + "turnos.jsonl")]; K = json.load(open(AQUI + p + "claves.json")); R = {}
    pat = "libro-control-[0-9]" if que == "control" else f"{que}-[0-9]"
    import gzip
    for f in sorted(glob.glob(AQUI + f"corridas/{pat}.jsonl")) or sorted(glob.glob(AQUI + f"corridas/{pat}.jsonl.gz")):
        for l in (gzip.open(f, "rt") if f.endswith(".gz") else open(f)): r = json.loads(l); R[r["id"]] = r
    return T, K, R
if __name__ == "__main__":
    que = sys.argv[1]; T, K, R = carga(que); K.update(json.load(open(AQUI + "enmiendas.json"))) if que != "piloto" and os.path.exists(AQUI + "enmiendas.json") else None; out = []; ctl = que == "control"
    MANO = json.load(open(AQUI + "a-mano.json")) if que == "libro" and os.path.exists(AQUI + "a-mano.json") and "--solo-juez" not in sys.argv else {}
    for t in T:
        if t["id"] not in R: continue
        k = K[t["id"]]
        if ctl:
            k = K.get(t["id"] + "c", k)
            if t["sec"] == "T6": k = {"t": "actos", "ops": k["ops"]}
            if k.get("hueco"): k = {x: y for x, y in k.items() if x != "hueco"}
        c, por, cel = juzga(t, k, R[t["id"]], ctl)
        if t["id"] in MANO and c == "revisar": c, por = MANO[t["id"]][0], "a mano: " + MANO[t["id"]][1]
        out.append({"id": t["id"], "sec": t["sec"], "libro": t["libro"], "esp": t["esp"], "modo": t.get("modo"), "clase": c, "por": por, "celda": cel})
    if que != "piloto": open(AQUI + f"juicio-{que}.jsonl", "w").write("\n".join(json.dumps(o, ensure_ascii=False) for o in out) + "\n")
    C = ["bien", "falso", "mudo", "otra pregunta", "pregunta de vuelta", "a medias", "hueco", "revisar"]
    print("sección".ljust(9) + " ".join(c.rjust(18) for c in C) + "  suma")
    for s in sorted({o["sec"] for o in out}) + ["TOTAL"]:
        n = collections.Counter(o["clase"] for o in out if s in (o["sec"], "TOTAL")); assert sum(n[c] for c in C) == sum(n.values()); print(s.ljust(9) + " ".join(str(n[c]).rjust(18) for c in C) + f"  {sum(n.values())}")
    if que == "piloto":
        import importlib.util; sp = importlib.util.spec_from_file_location("e", AQUI + "examen-a-mano.py"); e = importlib.util.module_from_spec(sp); sp.loader.exec_module(e)
        mal = [(o, e.MANO[o["id"]]) for o in out if o["clase"] != e.MANO[o["id"]]]; Q = {t["id"]: t["q"] for t in T}
        for o, m in mal: print(o["id"], "| a mano:", m, "| juez:", o["clase"], "|", o["por"], "|", Q[o["id"]], "=>", (R[o["id"]].get("v") or R[o["id"]].get("q2") or "")[:140], K[o["id"]].get("v"))
        print(f"EXAMEN: {len(out) - len(mal)} de {len(out)}")
