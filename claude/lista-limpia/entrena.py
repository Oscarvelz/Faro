"""ENTRENA el oído de ../oido-3 cambiando SOLO de dónde salen la lista de palabras y sus frecuencias.
Uso: python -I entrena.py <carpeta con es.whl y en.whl> <spacy_lookups_data-1.0.5…whl> limpia|control [compara]
limpia: lexeme_prob de spacy-lookups-data (MIT). Sus números son logaritmos NATURALES: la frecuencia es e^p. Mayúsculas y minúsculas se suman. No toca wordfreq.
control: la lista vieja (wordfreq), con el material de hoy. Solo mide cuánto mueve reentrenar.
Material, rasgos y red: los de ../oido-3 y ../oido-chico-2, sin tocar."""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"
import base64, gzip, hashlib, importlib.util, io, json, math, re, sys, types, zipfile
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.dont_write_bytecode = True; ruta, tablas, modo = sys.argv[1:4]; compara = "compara" in sys.argv
if modo == "limpia":  # wordfreq no se carga: si algo lo llamara, fallaría
    def _no(*a, **k): raise RuntimeError("wordfreq no debe usarse")
    sys.modules["wordfreq"] = types.SimpleNamespace(top_n_list=_no, zipf_frequency=_no)
sp = importlib.util.spec_from_file_location("e3", AQUI + "/../oido-3/entrena.py"); e3 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e3); e2 = e3.e2
SHA_TABLAS = json.load(open(AQUI + "/fuentes.json"))["lookups"]["sha256"]; NOTA = {"limpia": "vectores CC0 de Explosion; palabras y frecuencias de spacy-lookups-data (MIT)", "control": "vectores CC0 de Explosion; palabras y frecuencias de wordfreq (CC BY-SA 4.0): solo para medir, no se sirve"}
def frecuencias(l):
    b = open(tablas, "rb").read(); assert hashlib.sha256(b).hexdigest() == SHA_TABLAS, "otras tablas"
    P = json.loads(gzip.decompress(zipfile.ZipFile(io.BytesIO(b)).read(f"spacy_lookups_data/data/{l}_lexeme_prob.json.gz"))); S = {}; oov = min(P.values())
    assert .95 < sum(math.exp(p) for p in P.values()) < 1.05, "no son logaritmos naturales"
    for w, p in P.items():
        if p > oov: S[w.lower()] = S.get(w.lower(), 0.) + math.exp(p)
    return S
if modo == "limpia":
    F = {}
    def top(l, n): F[l] = frecuencias(l); return sorted(F[l], key=lambda w: (-F[l][w], w))[:n]
    e2.top_n_list = top; e2.zipf_frequency = lambda w, l: math.log10(F[l][w] * 1e9)
FR = []; mal = 0; O = f"{AQUI}/pesos/{modo}"; ESPERA = {"es": 5293, "en": 4735}
for l in ("es", "en"):
    N, M, w = e2.vectores(ruta, l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); D = e3.material(l); assert len(D) <= ESPERA[l], f"faltan exámenes: {l} {len(D)}"
    Fa = sorted({y for _, y, _ in D}); y = np.array([Fa.index(a) for _, a, _ in D]); c = {}
    for _, _, g in D: c[g] = c.get(g, 0) + 1
    s = np.array([(1. if a != "otra" else .7) * min(1., c[g] / 6) ** .5 / c[g] for _, a, g in D]); X = np.array([e2.rasgos(q, E) for q, _, _ in D], dtype=np.float32); T = e2.aprende(X, y, len(Fa), s, ep=40); FR += [json.dumps([l, q, f], ensure_ascii=False) + "\n" for q, f, _ in D]
    V = {t for q, _, _ in D for t in e2.trozos(q) if t[0] != "#"}
    J = json.dumps({"que": "oido pequeño de preguntas; construcción propia; " + NOTA[modo] + "; no deriva del modelo privado", "familias": Fa, "frases": len(D), "vistas": " ".join(sorted(V)), "palabras": " ".join(N), "vectores": base64.b64encode(M.tobytes()).decode(), "peso": base64.b64encode(w.tobytes()).decode(), "b1": e2.byte(T[1]), "b2": e2.byte(T[3]), "W1": e2.byte(T[0]), "W2": e2.byte(T[2]), "W3": e2.byte(T[4])}, separators=(",", ":")); f = f"{O}/{l}.json"
    if compara: ig = open(f).read() == J; mal += not ig; print(modo, l, "pesos iguales, byte a byte" if ig else "PESOS DISTINTOS"); continue
    os.makedirs(O, exist_ok=True); open(f, "w").write(J); q = ["de", "que", "mes"] if l == "es" else ["the", "how", "month"]
    print(modo, l, len(D), "frases ·", len(N), "palabras ·", len(J) // 1024, "KB · del material fuera de la lista:", len(V - set(N)), "de", len(V), "· pesos:", {x: round(float(E[2][E[0][x]]), 3) for x in q}, hashlib.sha256(J.encode()).hexdigest()[:16])
if not compara: open(O + "/frases.jsonl", "w").write("".join(FR))
sys.exit(1 if mal else 0)
