"""ENTRENA el oído de `oido-3`. Uso: python -I entrena.py <carpeta con es.whl y en.whl> [compara|dev <salida>]
Las cuentas (vectores, rasgos, red) son las de ../oido-chico-2/entrena.py. El material es otro: material/{es,en}.txt, material/sueltas-{es,en}.txt, material/otra-{es,en}.txt y, como ejemplos de fuera, los de ../oido-chico/material/otras.jsonl que no son de ninguna de estas familias.
Ley 26: toda frase que esté en un examen de la rama se quita."""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import base64, glob, hashlib, importlib.util, json, random, re, sys
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location("e2", AQUI + "/../oido-chico-2/entrena.py"); e2 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e2)
K = 24; limpia = e2.limpia; EX = None; e2.DIM = 128
TIEMPO = {"es": r"\b(?:en |de |del |durante )?(?:(?:este|el) (?:mes|año)(?: pasado| anterior)?|(?:esta|la) semana(?: pasada)?|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|hoy|ayer)(?: de 20\d\d)?\b", "en": r"\b(?:in |on |during |for )?(?:this (?:month|year|week)|last (?:month|year|week)|january|february|march|april|may|june|july|august|september|october|november|december|today|yesterday)(?: 20\d\d)?\b"}
def examenes():
    """Las frases de todos los exámenes, y las mismas con el tiempo tapado."""
    global EX
    if EX is None:
        EX = set()
        for f in glob.glob(AQUI + "/../*/examen/*.jsonl"):
            for L in open(f):
                o = json.loads(L); Q = [o.get("q")] + [t if isinstance(t, str) else t.get("q") for t in o.get("turnos") or []] + [o.get("llana")]
                for q in Q:
                    if q: EX.add(limpia(q)); EX.update(limpia(re.sub(TIEMPO[l], "#t", q.lower())) for l in TIEMPO)
    return EX
def abre(L, r):
    """Elige en [a|b], también anidados, y pone números."""
    while "[" in L: L = re.sub(r"\[([^\[\]]*)\]", lambda m: r.choice(m[1].split("|")), L)
    return re.sub(r"\s+", " ", re.sub(r"\{N\}", lambda m: str(r.randint(3, 900)), L)).strip()
def material(l):
    X = []; r = random.Random(11)
    for arch, fam in ((l, None), ("sueltas-" + l, None), ("otra-" + l, "otra")):
        for i, L in enumerate(open(f"{AQUI}/material/{arch}.txt")):
            L = L.strip()
            if not L or L[:2] == "# ": continue
            if L[:2] == "= ": fam = L[2:]; continue
            S = set()
            for _ in range(K * 4):
                S.add(abre(L, r))
                if len(S) >= K: break
            X += [(q, fam, f"{arch}{i}") for q in sorted(S)]
    # de fuera, de antes: solo lo que no es de ninguna familia de aquí
    for i, L in enumerate(open(AQUI + "/../oido-chico/material/otras.jsonl")):
        a, q, f, d = json.loads(L)
        if a == l and d in ("reparto", "calendario", "faro-mismo", "ley-uno", "contrafactual", "seguro", "simulador", "metas", "mina-remesas", "no-pago"): X.append((q, "otra", f"o{i}"))
    E = examenes(); return [x for x in X if limpia(x[0]) not in E]
if __name__ == "__main__":
    ruta, modo = sys.argv[1], (sys.argv + [""])[2]; mal = 0; DEV = []; FR = []
    for l in ("es", "en"):
        N, M, w = e2.vectores(ruta, l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); D = material(l); F = sorted({y for _, y, _ in D}); y = np.array([F.index(a) for _, a, _ in D]); c = {}
        for _, _, g in D: c[g] = c.get(g, 0) + 1
        s = np.array([(1. if a != "otra" else .6 if g.startswith("otra") else .09) * min(1., c[g] / 6) ** .5 / c[g] for _, a, g in D]); X = np.array([e2.rasgos(q, E) for q, _, _ in D], dtype=np.float32)
        if modo == "dev":
            r = random.Random(3); pl = {g: r.randrange(5) for g in sorted(c)}; pf = np.array([pl[g] for _, _, g in D]); P = np.zeros((len(D), len(F)))
            for f in range(5): P[pf == f] = e2.dice(X[pf == f], e2.aprende(X[pf != f], y[pf != f], len(F), s[pf != f], ep=30))
            DEV += [[l, q, a, g, float(sv), F[int(p.argmax())], round(float(p.max()), 4)] for (q, a, g), sv, p in zip(D, s, P)]; continue
        FR += [json.dumps([l, q, f], ensure_ascii=False) + "\n" for q, f, _ in D]; T = e2.aprende(X, y, len(F), s, ep=40)
        J = json.dumps({"que": "oido pequeño de preguntas; construcción propia y vectores públicos CC0; no deriva del modelo privado", "familias": F, "frases": len(D), "vistas": " ".join(sorted({t for q, _, _ in D for t in e2.trozos(q) if t[0] != "#"})), "palabras": " ".join(N), "vectores": base64.b64encode(M.tobytes()).decode(), "peso": base64.b64encode(w.tobytes()).decode(), "b1": e2.byte(T[1]), "b2": e2.byte(T[3]), "W1": e2.byte(T[0]), "W2": e2.byte(T[2]), "W3": e2.byte(T[4])}, separators=(",", ":")); f = f"{AQUI}/pesos/{l}.json"
        if modo == "compara": ig = open(f).read() == J; mal += not ig; print(l, "pesos iguales, byte a byte" if ig else "PESOS DISTINTOS")
        else: os.makedirs(AQUI + "/pesos", exist_ok=True); open(f, "w").write(J); print(l, len(D), "frases ·", len(F), "salidas ·", len(J) // 1024, "KB ·", hashlib.sha256(J.encode()).hexdigest()[:16], "· se sabe el material:", round(float((e2.dice(X, T).argmax(1) == y).mean()), 3))
    if modo == "dev": open(sys.argv[3], "w").write("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in DEV))
    if not modo: open(AQUI + "/pesos/frases.jsonl", "w").write("".join(FR))
    sys.exit(1 if mal else 0)
