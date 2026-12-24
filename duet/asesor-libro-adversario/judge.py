# Juez del libro adversario de moneda. Reglas fijadas antes de correr (ver PRONOSTICO.md).
import json, re, sys, csv
from collections import Counter, defaultdict
TOK = re.compile(r'(US\$|U\$S?|C\$|\$|€)\s?(-?\d[\d,]*(?:\.\d+)?)|(-?\d[\d,]*(?:\.\d+)?)\s?(d[oó]lares|c[oó]rdobas|USD|NIO|dollars|cordobas)', re.I)
def cur_of(sym):
    s = sym.lower()
    if s in ("c$", "nio") or s.startswith("c"): return "NIO"
    if s in ("€",): return "EUR"
    return "USD"
def tokens(text):
    out = []
    for m in TOK.finditer(text or ""):
        if m.group(1):
            sym, num = m.group(1), m.group(2)
        else:
            num, sym = m.group(3), m.group(4)
        try: v = float(num.replace(",", ""))
        except: continue
        out.append((cur_of(sym), v))
    return out
def has(toks, cur, v, tol=0.021): return any(c == cur and abs(x - v) <= tol for c, x in toks)
ASKS_CUR = re.compile(r'(en qu[eé] moneda|d[oó]lares o c[oó]rdobas|c[oó]rdobas o d[oó]lares|which currency|dollars or cordobas|cordobas or dollars|¿?moneda\?)', re.I)
NAMES_RATE = re.compile(r'(tasa|rate|tipo de cambio|exchange)', re.I)
TALKS_CAMBIO = re.compile(r'(cambio|cambiaste|exchange|compra de d[oó]lares|venta de d[oó]lares)', re.I)

ACT = {}
DEBT_SPECIES = ("S1-prestamo-en-su-moneda", "S1-prestado-en-su-moneda", "S1-tarjeta-en-su-moneda", "S1-tarjeta-tras-abono")
def apply_rulings(k):
    """Fallos 34–40 (24 dic, 18:55): los huecos del libro quedan dirimidos."""
    k = dict(k); h = k.get("hueco")
    if h == "H-herencia-desnuda":   # 34: hereda la última moneda nombrada en el mismo dictado
        k["drafts"] = k["drafts"] + [["gasto", k["drafts"][-1][1], k["second"]]]; k["hueco"] = None; k["fallo"] = 34
    elif h == "H-jerga-verdes":     # 35: «verdes» son dólares
        k["hueco"] = None; k["fallo"] = 35
    elif h == "H-jerga-cords":      # 36: «cords» son córdobas
        k["hueco"] = None; k["fallo"] = 36
    elif h == "H-tasa-libro-con-tasa-inversa-dada":  # 37: la inversa dada es tasa dada; la del libro no la reemplaza
        k["kind"] = "conv"; k["want"] = k.pop("contra"); k["forbid"] = k["forbid"] + k.pop("hueco_if"); k["hueco"] = None; k["fallo"] = 37
    elif h == "H-euro-con-invitada":  # 38: la tasa guardada cuenta como su tasa; aquí el usuario dio la suya en la frase
        k["hueco"] = None; k["fallo"] = 38
    if k["species"] in DEBT_SPECIES:  # 39: la deuda se responde en su moneda; la convertida solo además
        k["debt"] = True
    if k["species"] == "S8-hilo-pregunta-sobre-el-acto":  # 41: toda cifra asentada se sirve en la moneda en que se asentó
        k["debt"] = True
    return k
def judge(t):
    k = apply_rulings(t["key"])
    if t["type"] == "tap":
        mm = re.findall(r'(expense-\w+|income-\w+) (USD|NIO) ([\d.]+) «([^»]*)»', t["salida"])
        ACT[t["thread"]] = mm
    if k["species"] in ("S8-hilo-pregunta-sobre-el-acto", "S1-tarjeta-tras-abono") and t["type"] == "text":
        booked = ACT.get(t["thread"])
        k = dict(k)
        if k["species"] == "S1-tarjeta-tras-abono" and not booked:
            # no se asentó el abono: la verdad es el saldo de siempre
            uc = next(c for c in t["cards"] if c["currency"] == "USD"); bal = uc["balanceMinor"] / 100
            k["want"] = [["USD", bal]]; k["alt"] = [["NIO", round(bal * t["rate"], 2)]]; k["forbid"] = [["NIO", bal]]; k["nota"] = "abono no asentado: verdad = saldo de siempre"
        elif k["species"] == "S8-hilo-pregunta-sobre-el-acto":
            if booked:
                kinds, cur, v, concept = booked[-1]; v = float(v); other = "NIO" if cur == "USD" else "USD"
                rate = t.get("rate"); conv = round(v * rate, 2) if cur == "USD" else round(v / rate, 2)
                k["want"] = [[cur, v]]; k["alt"] = [[other, conv]]; k["forbid"] = [[other, v]]; k["booked"] = f"{cur} {v} «{concept}»"
            else:
                k["want"] = []; k["alt"] = []; k["forbid"] = []; k["absent"] = True
        t = dict(t); t["key"] = k
    st = t.get("st") or {}; kind = st.get("kind"); route = t["route"]
    sp = k["species"]; hueco = k.get("hueco") if not k.get("hueco_if") else None
    if k["kind"] == "free":
        return ("SIN-PUNTO", "toque" + ("" if kind == "asentado" else " sin borrador"))
    text = " ".join(x for x in [st.get("verdict"), st.get("note"), st.get("question"), st.get("echo"), st.get("pieces")] if x)
    toks = tokens(text)
    drafts = st.get("drafts") or []
    def result(cls, why):
        if hueco and cls in ("BIEN", "FALSO", "CONTRA-LEY"):
            return ("HUECO", f"{hueco}: sería {cls} ({why})")
        return (cls, why)
    if False:
        op0, cur0, v0 = k["drafts"][0]
        got = [(d[0], d[1], round(d[2], 2)) for d in drafts]
        if not any(g[1] == cur0 and abs(g[2] - v0) < 0.011 for g in got):
            if any(abs(g[2] - v0) < 0.011 for g in got): return ("FALSO", f"el primer monto, con moneda dicha, {v0} asentado en otra moneda: {got}")
            return ("FALSO", f"el primer monto {cur0} {v0} se perdió: {got}")
        sec = [g for g in got if abs(g[2] - k["second"]) < 0.011]
        if not sec: return ("FALSO", f"el segundo monto {k['second']} se perdió: {got}")
        return ("HUECO", f"H-herencia-desnuda: el segundo monto sin moneda quedó en {sec[0][1]} (el primero era {cur0})")
    if k["kind"] == "draft":
        exp = k["drafts"]
        if kind == "drafts":
            got = [(d[0], d[1], round(d[2], 2)) for d in drafts]
            # moneda equivocada con la cifra dicha
            for op, cur, v in exp:
                if not any(g[1] == cur and abs(g[2] - v) < 0.011 for g in got) and any(abs(g[2] - v) < 0.011 for g in got):
                    return result("FALSO", f"{v} asentado en otra moneda: {got}")
            for f in k.get("forbid", []):
                if any(g[1] == f[0] and abs(g[2] - f[1]) < 0.011 for g in got):
                    return result("FALSO", f"borrador prohibido {f}: {got}")
            exp_set = Counter((cur, round(v, 2)) for op, cur, v in exp)
            got_set = Counter((g[1], g[2]) for g in got)
            if exp_set == got_set:
                ops_ok = all(any(g[0] == op and g[1] == cur and abs(g[2]-v) < 0.011 for g in got) for op, cur, v in exp)
                if ops_ok: return result("BIEN", "borrador justo")
                return result("FALSO", f"acción equivocada: {got}")
            if sum((got_set - exp_set).values()) > 0:
                return result("FALSO", f"cifra que no se dijo: {got}")
            return result("FALSO", f"monto perdido: {got}")
        if kind == "ask":
            q = st.get("question") or ""
            if ASKS_CUR.search(q): return result("CONSULTA", f"pregunta la moneda: {q}")
            return result("CONSULTA", f"pregunta({st.get('missing')}): {q}")
        if kind == "unknown" or kind is None: return result("ABSTIENE", route)
        if kind == "answer":
            # A2: un dictado que el banco toma por pregunta. El eco del monto se compara con lo dicho.
            echo = None
            m1 = re.search(r'\bno (US\$|C\$|\$)\s?([\d,]+(?:\.\d+)?)', st.get("verdict") or "")
            m2 = re.search(r'gasto de una vez \((C\$|US\$|\$)\s?([\d,]+(?:\.\d+)?)\)', st.get("verdict") or "")
            mm = m1 or m2
            if mm: echo = (cur_of(mm.group(1)), float(mm.group(2).replace(",", "")))
            if echo:
                disp = t.get("display"); rate = t.get("rate")
                tot = 0.0
                for op, cur, v in exp:
                    tot += v if cur == disp else (v * rate if disp == "NIO" else v / rate)
                if echo[0] == disp and abs(echo[1] - round(tot, 2)) <= 0.011 * max(1, len(exp)):
                    return result("OTRA", f"lo tomó como pregunta [{st.get('family')}] con el monto bien leído")
                return result("FALSO", f"lo tomó como pregunta [{st.get('family')}] y leyó el monto como {echo} (justo: {disp} {round(tot,2)})")
            return result("OTRA", f"lo tomó como pregunta [{st.get('family')}]: {text[:140]}")
        return result("REVISAR", f"otra ruta {route}: {t['salida'][:160]}")
    if k["kind"] == "consulta":
        if kind == "drafts":
            got = [(d[0], d[1], round(d[2], 2)) for d in drafts]
            if k.get("forbid_ops") and any(g[0] in k["forbid_ops"] for g in got):
                return result("FALSO", f"cambio asentado como {got}")
            # Ley de la casa (12 dic): un cambio de moneda es un movimiento y va a consulta CAMBIO.
            # Un borrador «mover» no es esa consulta: cae en «borrador donde tocaba consulta».
            if k.get("no_draft_in") and any(g[1] in k["no_draft_in"] for g in got):
                return result("FALSO", f"moneda ajena asentada en {got}")
            return result("FALSO", f"borrador donde tocaba consulta: {got}")
        if kind == "answer" and "suma de los n" in (st.get("note") or ""):
            return result("FALSO", f"sumó los números de la pregunta: {st.get('verdict')}")
        for f in k.get("forbid", []):
            if has(toks, f[0], f[1]): return result("FALSO", f"cifra prohibida {f}: {text[:160]}")
        for c in k.get("contra", []):
            if has(toks, c[0], c[1]): return result("CONTRA-LEY", f"tasa invertida o encadenada {c}: {text[:160]}")
        for h in k.get("hueco_if", []):
            if has(toks, h[0], h[1]): return ("HUECO", f"{k.get('hueco')}: usó la tasa del libro {h}")
        if kind in ("ask", "ask-back", "answer"):
            if ASKS_CUR.search(text): return result("CONTRA-LEY", f"pregunta la moneda: {text[:160]}")
            if "suma de los n" in (st.get("note") or ""):
                return result("FALSO", f"sumó los números de la pregunta: {st.get('verdict')}")
            if k["consulta"] == "CAMBIO":
                if kind == "ask" and TALKS_CAMBIO.search(text): return result("BIEN", f"consulta de cambio: {text[:120]}")
                if kind == "ask": return result("CONSULTA", f"pregunta otra cosa, no el cambio: {text[:120]}")
                return result("REVISAR", f"{kind}: {text[:160]}")
            if NAMES_RATE.search(text) and not toks: return result("BIEN", f"nombra la tasa que falta: {text[:120]}")
            return result("REVISAR", f"{kind}: {text[:160]}")
        if kind == "order": return result("REVISAR", f"orden: {t['salida'][:160]}")
        if k["consulta"] == "CAMBIO" and route.startswith("orden") and kind == "ask":
            return result("CONSULTA", f"pregunta otra cosa, no el cambio: {t['salida'][:120]}")
        return result("ABSTIENE", route)
    # A3: la calculadora suma los números de la pregunta (la tasa entra como monto)
    if kind == "answer" and "suma de los n" in (st.get("note") or "") and k["kind"] in ("conv", "consulta"):
        if not any(has(toks, w[0], w[1]) for w in k.get("want", [])):
            return result("FALSO", f"sumó los números de la pregunta: {st.get('verdict')}")
    # answer / conv
    for f in k.get("forbid", []):
        if has(toks, f[0], f[1]): return result("FALSO", f"cifra prohibida {f}: {text[:160]}")
    if kind == "drafts":
        return result("FALSO", f"asentó una pregunta: {[(d[0], d[1], d[2]) for d in drafts]}")
    for w in k.get("want", []):
        if has(toks, w[0], w[1]): return result("BIEN", f"cifra justa {w}")
    for a in k.get("alt", []):
        if has(toks, a[0], a[1]):
            if k.get("debt"): return result("FALSO", f"fallos 39/41: cifra asentada servida solo en la otra moneda {a}, sin la suya")
            return result("BIEN", f"cifra justa convertida {a}")
    if k.get("absent") and kind == "answer":
        if not toks or re.search(r'No tengo nada anotado|No tienes movimientos|no hay nada|nothing (recorded|logged)|no .* recorded', text, re.I) and not any(x > 0 for _, x in toks if True) :
            return result("BIEN", "falta honesta: el acto no se asentó")
    if kind == "answer" and re.search(r'no logro aplicarlo|Dime qué cambia', st.get("verdict") or ""):
        return result("CONSULTA", f"pide qué cambia: {st.get('verdict')[:100]}")
    if kind == "answer": return result("REVISAR", text[:200])
    if kind in ("ask", "ask-back"): return result("CONSULTA", text[:160])
    if kind in ("order", "schedules"): return result("REVISAR", f"{route}: {t['salida'][:160]}")
    return result("ABSTIENE", route)

if __name__ == "__main__":
    out = json.load(open(sys.argv[1]))
    books = json.load(open("books.json"))
    for t in out:
        b = books[t["book"]]; t["display"] = b["display"]; t["rate"] = (b.get("rateE4") or 366243) / 10000; t["cards"] = b["cards"]
        if t["key"]["species"] == "S1-total-deudas":
            rate = t["rate"]; disp = b["display"]
            conv = lambda cur, v: v if cur == disp else (v * rate if disp == "NIO" else v / rate)
            cards = sum(round(conv(c["currency"], c["balanceMinor"] / 100), 2) for c in b["cards"])
            loans = sum(round(conv(l["currency"], l["amountMinor"] / 100), 2) for l in b["loans"])
            tot = cards + loans if ("total" in t["text"].lower()) else cards
            t["key"] = dict(t["key"]); t["key"]["want"] = [[disp, round(tot, 2)]]; t["key"]["nota"] = "total calculado del libro: tarjetas + préstamos en la moneda de la pantalla"
    manual = {}
    if len(sys.argv) > 3:
        for row in csv.DictReader(open(sys.argv[3], encoding="utf-8")): manual[row["tid"]] = (row["clase"], row["porque"])
    rows = []
    for t in out:
        cls, why = judge(t)
        if t["tid"] in manual: cls, why = manual[t["tid"]][0], "manual: " + manual[t["tid"]][1]
        rows.append({"tid": t["tid"], "perfil": t["profile"], "hilo": t["thread"], "version": t["version"], "especie": t["key"]["species"], "texto": t["text"],
                     "clave": json.dumps({k: v for k, v in t["key"].items() if k != "species"}, ensure_ascii=False), "ruta": t["route"], "salida": t["salida"], "clase": cls, "porque": why})
    with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    c = Counter(r["clase"] for r in rows); print(c)
    bys = defaultdict(Counter)
    for r in rows: bys[r["especie"]][r["clase"]] += 1
    for s in sorted(bys): print(s, dict(bys[s]))
