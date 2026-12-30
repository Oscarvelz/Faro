"""ENTRENA el oído de `oido-6`: el material de ../oido-3 pasado a las clases de aquí y las frases de Mistral que no se apartaron (material/frases.jsonl, de prepara.ts).
Uso: python -I entrena.py <carpeta con es.whl y en.whl> <spacy_lookups_data-1.0.5…whl> <es|en> [compara|dev <salida>]
Vectores CC0 y palabras MIT, por ../lista-limpia. Red y rasgos, los de ../oido-chico-2. wordfreq no se usa: si algo lo llamara, fallaría. Ley 26: se quita toda frase que esté en un examen de la rama, tapada o sin tapar."""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import base64, gzip, hashlib, importlib.util, io, json, math, random, re, sys, types, zipfile
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; ruta, tablas, l = sys.argv[1:4]; modo = (sys.argv + [""])[4]
def _no(*a, **k): raise RuntimeError("wordfreq no debe usarse")
sys.modules["wordfreq"] = types.SimpleNamespace(top_n_list=_no, zipf_frequency=_no)
sp = importlib.util.spec_from_file_location("e3", AQUI + "/../oido-3/entrena.py"); e3 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e3); e2 = e3.e2
CP = float(os.environ.get("CONTRA", 6.)); OC = int(os.environ.get("OCULTA", 160)); PG = float(os.environ.get("PESO", 2.)); OT = float(os.environ.get("OTRA", .3)); EP = int(os.environ.get("VUELTAS", 40))
def frecuencias(l):
    b = open(tablas, "rb").read(); assert hashlib.sha256(b).hexdigest() == json.load(open(AQUI + "/../lista-limpia/fuentes.json"))["lookups"]["sha256"], "otras tablas"
    P = json.loads(gzip.decompress(zipfile.ZipFile(io.BytesIO(b)).read(f"spacy_lookups_data/data/{l}_lexeme_prob.json.gz"))); S = {}; oov = min(P.values())
    for w, p in P.items():
        if p > oov: S[w.lower()] = S.get(w.lower(), 0.) + math.exp(p)
    return S
F0 = frecuencias(l); e2.top_n_list = lambda l, n: sorted(F0, key=lambda w: (-F0[w], w))[:n]; e2.zipf_frequency = lambda w, l: math.log10(F0[w] * 1e9)
G = {q: g for q, _, g in e3.material(l)}; EX = e3.examenes(); D = []; fuera = 0
for i, L in enumerate(open(AQUI + "/material/frases.jsonl")):
    a, q, c, de = json.loads(L)
    if a != l: continue
    if e2.limpia(q) in EX: fuera += 1; continue
    D.append((q, c, G.get(q, "v") if de == "v" else "g" + " ".join(e2.trozos(q)[:3])))
CO = random.Random(5); nc = 0
for ar in ("contra", "mas"):  # material propio: contraejemplos, todos «otra», y frases para las clases que el pedido no trae
    fam = "otra"
    for i, L in enumerate(open(f"{AQUI}/material/{ar}-{l}.txt")):
        L = L.strip()
        if not L or L[:2] == "# ": continue
        if L[:2] == "= ": fam = L[2:]; continue
        S = set()
        for _ in range(96): S.add(e3.abre(L.replace("#", "§"), CO).replace("§", "#").replace(" ?", "?"))
        for q in CO.sample(sorted(S), min(30, len(S))):
            if e2.limpia(q) not in EX: D.append((q, fam, f"{ar[0]}{i}")); nc += 1
N, M, w = e2.vectores(ruta, l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); Fa = sorted({c for _, c, _ in D}); y = np.array([Fa.index(c) for _, c, _ in D]); n = {}
for _, c, g in D: n[g] = n.get(g, 0) + 1
# una plantilla vieja pesa lo mismo dé las frases que dé; una frase del pedido, lo suyo
EN = {c for _, c, g in D if g[0] == "g" and not g[1:].isdigit()}; VJ = float(os.environ.get("VIEJAS", 3.))  # las clases que el pedido no trae pesan más, para que no las pisen sus contrarias
s = np.array([(1. if c != "otra" else OT) * (1. if c in EN or g[0] == "m" else VJ) * (PG * .5 if g[0] == "g" and g[1:2] != "" and not g[1:].isdigit() else (CP if g[0] in "cm" else 1.) * min(1., n[g] / 6) ** .5 / n[g]) for _, c, g in D]); X = np.array([e2.rasgos(q, E) for q, _, _ in D], dtype=np.float32); print(l, len(D), "frases; quitadas por estar en un examen", fuera, "; propias", nc, "; peso del pedido", round(float(s[[g[0] == "g" and not g[1:].isdigit() for _, _, g in D]].sum() / s.sum()), 2), flush=True)
if modo == "dev":
    r = random.Random(3); pl = {g: r.randrange(5) for g in sorted(n)}; pf = np.array([pl[g] for _, _, g in D]); P = np.zeros((len(D), len(Fa)))
    for f in range(5): P[pf == f] = e2.dice(X[pf == f], e2.aprende(X[pf != f], y[pf != f], len(Fa), s[pf != f], h=OC, ep=EP))
    nu = np.array([g[0] == "g" and not g[1:].isdigit() for _, _, g in D]); o = Fa.index("otra"); d = y != o; m = P.argmax(1); p = P.max(1)
    for nom, k in (("viejo", ~nu), ("pedido", nu)):
        print(l, nom, "acierta la clase:", round(float((m == y)[k & d].mean()), 3), " · ".join(f"u={u}: dentro {float(((m == y) & (p >= u))[k & d].mean()):.3f} mal {float(((m != y) & (m != o) & (p >= u))[k & d].mean()):.3f} fuera {int(((m != o) & (p >= u))[k & ~d].sum())}/{int((k & ~d).sum())}" for u in (.5, .65, .8, .9)))
    open(sys.argv[5], "w").write("".join(json.dumps([l, q, c, g, Fa[a], round(float(b), 4)], ensure_ascii=False) + "\n" for (q, c, g), a, b in zip(D, m, p))); sys.exit()
T = e2.aprende(X, y, len(Fa), s, h=OC, ep=EP); J = json.dumps({"que": "oido pequeño de preguntas; construcción propia y frases de encargo a Mistral; vectores CC0 de Explosion; palabras y frecuencias de spacy-lookups-data (MIT); no deriva del modelo privado", "familias": Fa, "frases": len(D), "vistas": " ".join(sorted({t for q, _, _ in D for t in e2.trozos(q) if t[0] != "#"})), "palabras": " ".join(N), "vectores": base64.b64encode(M.tobytes()).decode(), "peso": base64.b64encode(w.tobytes()).decode(), "b1": e2.byte(T[1]), "b2": e2.byte(T[3]), "W1": e2.byte(T[0]), "W2": e2.byte(T[2]), "W3": e2.byte(T[4])}, separators=(",", ":")); f = f"{AQUI}/pesos/{l}.json"
if modo == "compara": ig = open(f).read() == J; print(l, "pesos iguales, byte a byte" if ig else "PESOS DISTINTOS"); sys.exit(0 if ig else 1)
os.makedirs(AQUI + "/pesos", exist_ok=True); open(f, "w").write(J); print(l, len(Fa), "salidas ·", len(J) // 1024, "KB ·", hashlib.sha256(J.encode()).hexdigest()[:16])
