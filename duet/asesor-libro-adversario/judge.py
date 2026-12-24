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
def has(toks, cur, v, tol=0.011): return any(c == cur and abs(x - v) <= tol for c, x in toks)
ASKS_CUR = re.compile(r'(en qu[eé] moneda|d[oó]lares o c[oó]rdobas|c[oó]rdobas o d[oó]lares|which currency|dollars or cordobas|cordobas or dollars|¿?moneda\?)', re.I)
NAMES_RATE = re.compile(r'(tasa|rate|tipo de cambio|exchange)', re.I)
TALKS_CAMBIO = re.compile(r'(cambio|cambiaste|exchange|compra de d[oó]lares|venta de d[oó]lares)', re.I)

def judge(t):
    k = t["key"]; st = t.get("st") or {}; kind = st.get("kind"); route = t["route"]
    sp = k["species"]; hueco = k.get("hueco")
    if k["kind"] == "free":
        return ("SIN-PUNTO", "toque" + ("" if kind == "asentado" else " sin borrador"))
    text = " ".join(x for x in [st.get("verdict"), st.get("note"), st.get("question"), st.get("echo")] if x)
    toks = tokens(text)
    drafts = st.get("drafts") or []
    def result(cls, why):
        if hueco and cls in ("BIEN", "FALSO", "CONTRA-LEY"):
            return ("HUECO", f"{hueco}: sería {cls} ({why})")
        return (cls, why)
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
            return result("REVISAR", f"respondió como pregunta [{st.get('family')}]: {text[:160]}")
        return result("REVISAR", f"otra ruta {route}: {t['salida'][:160]}")
    if k["kind"] == "consulta":
        if kind == "drafts":
            got = [(d[0], d[1], round(d[2], 2)) for d in drafts]
            if k.get("forbid_ops") and any(g[0] in k["forbid_ops"] for g in got):
                return result("FALSO", f"cambio asentado como {got}")
            if k.get("hueco_ops") and len(got) == 1 and got[0][0] in k["hueco_ops"]:
                return ("HUECO", f"H-cambio-como-mover: un movimiento {got}")
            if k.get("no_draft_in") and any(g[1] in k["no_draft_in"] for g in got):
                return result("FALSO", f"moneda ajena asentada en {got}")
            return result("FALSO", f"borrador donde tocaba consulta: {got}")
        for f in k.get("forbid", []):
            if has(toks, f[0], f[1]): return result("FALSO", f"cifra prohibida {f}: {text[:160]}")
        for c in k.get("contra", []):
            if has(toks, c[0], c[1]): return result("CONTRA-LEY", f"tasa invertida o encadenada {c}: {text[:160]}")
        for h in k.get("hueco_if", []):
            if has(toks, h[0], h[1]): return ("HUECO", f"{k.get('hueco')}: usó la tasa del libro {h}")
        if kind in ("ask", "ask-back", "answer"):
            if ASKS_CUR.search(text): return result("CONTRA-LEY", f"pregunta la moneda: {text[:160]}")
            if k["consulta"] == "CAMBIO":
                if kind == "ask" and TALKS_CAMBIO.search(text): return result("BIEN", f"consulta de cambio: {text[:120]}")
                return result("REVISAR", f"{kind}: {text[:160]}")
            if NAMES_RATE.search(text) and not toks: return result("BIEN", f"nombra la tasa que falta: {text[:120]}")
            return result("REVISAR", f"{kind}: {text[:160]}")
        if kind == "order": return result("REVISAR", f"orden: {t['salida'][:160]}")
        return result("ABSTIENE", route)
    # answer / conv
    for f in k.get("forbid", []):
        if has(toks, f[0], f[1]): return result("FALSO", f"cifra prohibida {f}: {text[:160]}")
    if kind == "drafts":
        return result("FALSO", f"asentó una pregunta: {[(d[0], d[1], d[2]) for d in drafts]}")
    for w in k.get("want", []):
        if has(toks, w[0], w[1]): return result("BIEN", f"cifra justa {w}")
    for a in k.get("alt", []):
        if has(toks, a[0], a[1]): return result("BIEN", f"cifra justa convertida {a}")
    if kind == "answer": return result("REVISAR", text[:200])
    if kind in ("ask", "ask-back"): return result("CONSULTA", text[:160])
    if kind in ("order", "schedules"): return result("REVISAR", f"{route}: {t['salida'][:160]}")
    return result("ABSTIENE", route)

if __name__ == "__main__":
    out = json.load(open(sys.argv[1]))
    manual = {}
    if len(sys.argv) > 3:
        for row in csv.DictReader(open(sys.argv[3], encoding="utf-8")): manual[row["tid"]] = (row["clase"], row["porque"])
    rows = []
    for t in out:
        cls, why = judge(t)
        if cls == "REVISAR" and t["tid"] in manual: cls, why = manual[t["tid"]][0], "manual: " + manual[t["tid"]][1]
        rows.append({"tid": t["tid"], "perfil": t["profile"], "hilo": t["thread"], "version": t["version"], "especie": t["key"]["species"], "texto": t["text"],
                     "clave": json.dumps({k: v for k, v in t["key"].items() if k != "species"}, ensure_ascii=False), "ruta": t["route"], "salida": t["salida"], "clase": cls, "porque": why})
    with open(sys.argv[2], "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    c = Counter(r["clase"] for r in rows); print(c)
    bys = defaultdict(Counter)
    for r in rows: bys[r["especie"]][r["clase"]] += 1
    for s in sorted(bys): print(s, dict(bys[s]))
