"""ENTRENA el oído de ../oido-chico-2 cambiando SOLO de dónde salen la lista de palabras y sus frecuencias, como ../lista-limpia hizo con el de ../oido-3.
Uso: python -I entrena.py <carpeta con es.whl y en.whl> <spacy_lookups_data-1.0.5…whl> limpia|control [compara]
limpia: lexeme_prob de spacy-lookups-data (MIT), logaritmos NATURALES. No toca wordfreq. control: la lista vieja con el material de hoy; no se sube.
Las frases con que aprende quedan en pesos/<modo>/material.jsonl, con su plantilla. «compara» entrena con ESE archivo, así que sale igual aunque luego haya más exámenes en la rama."""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import base64, gzip, hashlib, importlib.util, io, json, math, sys, types, zipfile
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; ruta, tablas, modo = sys.argv[1:4]; compara = "compara" in sys.argv; SAL = os.environ.get("SALIDA", AQUI + "/pesos"); O = f"{SAL}/{modo}"
if modo == "limpia":  # si algo llamara a wordfreq, fallaría
    def _no(*a, **k): raise RuntimeError("wordfreq no debe usarse")
    sys.modules["wordfreq"] = types.SimpleNamespace(top_n_list=_no, zipf_frequency=_no)
sp = importlib.util.spec_from_file_location("e2", AQUI + "/../oido-chico-2/entrena.py"); e2 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e2)
SHA = json.load(open(AQUI + "/fuentes.json"))["lookups"]["sha256"]; NOTA = {"limpia": "vectores CC0 de Explosion; palabras y frecuencias de spacy-lookups-data (MIT)", "control": "vectores CC0 de Explosion; palabras y frecuencias de wordfreq (CC BY-SA 4.0): solo para medir, no se sirve"}
def frecuencias(l):
    b = open(tablas, "rb").read(); assert hashlib.sha256(b).hexdigest() == SHA, "otras tablas"
    P = json.loads(gzip.decompress(zipfile.ZipFile(io.BytesIO(b)).read(f"spacy_lookups_data/data/{l}_lexeme_prob.json.gz"))); S = {}; oov = min(P.values())
    assert .95 < sum(math.exp(p) for p in P.values()) < 1.05, "no son logaritmos naturales"
    for w, p in P.items():
        if p > oov: S[w.lower()] = S.get(w.lower(), 0.) + math.exp(p)
    return S
if modo == "limpia":
    F = {}
    def top(l, n): F[l] = frecuencias(l); return sorted(F[l], key=lambda w: (-F[l][w], w))[:n]
    e2.top_n_list = top; e2.zipf_frequency = lambda w, l: math.log10(F[l][w] * 1e9)
mal = 0; GU = [json.loads(x) for x in open(O + "/material.jsonl")] if compara else []; os.makedirs(O, exist_ok=True); ME = []
for l in ("es", "en"):
    N, M, w = e2.vectores(ruta, l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); D = [tuple(x[1:]) for x in GU if x[0] == l] if compara else e2.material(l); ME += [[l, *x] for x in D]
    Fa = sorted({y for _, y, _ in D}); y = np.array([Fa.index(a) for _, a, _ in D]); c = {}
    for _, _, g in D: c[g] = c.get(g, 0) + 1
    s = np.array([(3. if g[0] == "g" else 1.) / c[g] for _, _, g in D]); X = np.array([e2.rasgos(q, E) for q, _, _ in D], dtype=np.float32); T = e2.aprende(X, y, len(Fa), s)
    J = json.dumps({"que": "oido pequeño de familias; construcción propia; " + NOTA[modo] + "; no deriva del modelo privado", "familias": Fa, "frases": len(D), "palabras": " ".join(N), "vectores": base64.b64encode(M.tobytes()).decode(), "peso": base64.b64encode(w.tobytes()).decode(), "b1": e2.byte(T[1]), "b2": e2.byte(T[3]), "W1": e2.byte(T[0]), "W2": e2.byte(T[2]), "W3": e2.byte(T[4])}, separators=(",", ":")); f = f"{O}/{l}.json"
    if compara: ig = open(f).read() == J; mal += not ig; print(modo, l, "pesos iguales, byte a byte" if ig else "PESOS DISTINTOS"); continue
    open(f, "w").write(J); V = {t for q, _, _ in D for t in e2.trozos(q) if t[0] != "#"}; q = ["de", "que", "mes"] if l == "es" else ["the", "how", "month"]
    print(modo, l, len(D), "frases ·", len(N), "palabras · del material fuera de la lista:", len(V - set(N)), "de", len(V), "· pesos:", {x: round(float(E[2][E[0][x]]), 3) for x in q}, hashlib.sha256(J.encode()).hexdigest()[:16])
if not compara: open(O + "/material.jsonl", "w").write("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in ME))
sys.exit(1 if mal else 0)
