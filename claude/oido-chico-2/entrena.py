"""ENTRENA el oído pequeño, segunda: el material de ../oido-chico y, además, material/mas-es.txt y mas-en.txt. Lo demás, igual. Uso: python -I entrena.py <carpeta con es.whl y en.whl> [compara|dev <salida>]
Vectores públicos de Explosion (CC0) sacados de dos paquetes de spaCy 3.8.0; se comprueban sus sha256. De ellos quedan 15,000 palabras por idioma en 64 números de un byte.
Aprende solo de construcción. Cada plantilla de la gramática pesa lo mismo, dé las frases que dé."""
import os
os.environ["OMP_NUM_THREADS"] = os.environ["OPENBLAS_NUM_THREADS"] = "1"  # con más hilos cambia el último bit
import base64, glob, hashlib, io, json, random, re, sys, unicodedata, zipfile, zlib
import numpy as np, msgpack
from wordfreq import top_n_list, zipf_frequency
AQUI = os.path.dirname(os.path.abspath(__file__)); VIEJO = AQUI + "/../oido-chico/material"; MALAS = ("[¿|][cómo|qué apodo] le [digo|puse|dicen] a {P}", "what [do I call|did I nickname|do they call] {P}")  # dos plantillas mal puestas en mas-*.txt: son de «aprendido»
PAQ = {"es": "es_core_news_md", "en": "en_core_web_md"}; DIM, NP, H, K = 64, 15000, 1024, 12; U = (1 << 64) - 1; MM = 0xC6A4A7935BD1E995
SHA = json.load(open(VIEJO + "/fuentes.json"))
PAG = {"es": r"\b(?:(?:el|la|mi) )?(?:alquiler|renta|internet|luz|agua|teléfono|gimnasio|seguro|vidora|tonada)\b", "en": r"\b(?:(?:the|my) )?(?:rent|internet|water|power|phone|gym|vidora|tonada)\b"}
def murmur(b, seed=1):
    n = len(b); h = (seed ^ (n * MM & U)) & U
    for i in range(0, n - 7, 8):
        k = int.from_bytes(b[i:i + 8], "little") * MM & U; k ^= k >> 47; h = (h ^ (k * MM & U)) * MM & U
    t = b[n & ~7:]
    if t: h = (h ^ int.from_bytes(t, "little")) * MM & U
    h ^= h >> 47; h = h * MM & U; return h ^ (h >> 47)
sin = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")
def vectores(ruta, l):
    b = open(f"{ruta}/{l}.whl", "rb").read(); assert hashlib.sha256(b).hexdigest() == SHA[l]["sha256"], "otro paquete"
    z = zipfile.ZipFile(io.BytesIO(b)); p = f"{PAQ[l]}/{PAQ[l]}-3.8.0/vocab/"; k = msgpack.unpackb(z.read(p + "key2row"), strict_map_key=False); V = np.load(io.BytesIO(z.read(p + "vectors")), allow_pickle=False); G = {}
    for w in top_n_list(l, 60000):
        r = k.get(murmur(w.encode()))
        if r is None or not re.fullmatch(r"[^\W\d_]{1,20}('[a-z]{1,3})?", w): continue
        v = V[r]; n = np.linalg.norm(v)
        if n > 0: G.setdefault(sin(w), []).append((v / n, 10 ** zipf_frequency(w, l)))
    N = list(G)[:NP]; M = np.array([sum(v * p for v, p in G[x]) / sum(p for _, p in G[x]) for x in N]); f = np.array([sum(p for _, p in G[x]) for x in N]); M -= np.average(M, axis=0, weights=np.sqrt(f)); Vt = np.linalg.svd(M, full_matrices=False)[2]; M = M @ Vt[:DIM].T; M /= np.abs(M).max(1, keepdims=True) + 1e-9
    return N, np.round(M * 127).astype(np.int8), np.round(255 * 1e-3 / (1e-3 + f / 1e9)).astype(np.uint8)
def trozos(q): q = re.sub(r"c?\$?\d[\d,.]*", " #n ", sin(q).replace("’", "'")); return re.findall(r"#\w+|[a-z]+(?:'[a-z]+)?", q)
def rasgos(q, E):
    ix, M, w = E; t = trozos(q); uno = lambda u: u / (np.linalg.norm(u) + 1e-9); v = np.zeros(DIM)
    for x in t:
        if x in ix: v += M[ix[x]] * w[ix[x]]
    F = [uno(v) * 1.5]
    for z in (t[:2], t[-2:]):
        u = np.zeros(DIM)
        for x in z:
            if x in ix: u += M[ix[x]]
        F.append(uno(u) * .5)
    h = np.zeros(H)
    for g in t + [a + "_" + b for a, b in zip(t, t[1:])]: h[zlib.crc32(g.encode()) % H] += 1
    return np.concatenate(F + [uno(h), [float("#c" in t), float("#n" in t)]])
EX = None
def examenes():
    """Ley 26: toda frase que esté en un examen, con el pago fijo tapado o sin tapar, se quita del material."""
    global EX
    if EX is None:
        EX = set()
        for f in glob.glob(AQUI + "/../*/examen/*.jsonl"):
            for L in open(f):
                q = json.loads(L).get("q")
                if q: EX.add(limpia(q)); EX.update(limpia(re.sub(PAG[l], "#c", q, flags=re.I)) for l in PAG)
    return EX
limpia = lambda q: " ".join(re.findall(r"[a-z0-9#]+", sin(q)))
def material(l):
    X = []; fam = neg = None
    for i, L in enumerate(open(f"{VIEJO}/{l}.txt")):
        L = L.strip()
        if not L or L[0] == "#": continue
        if L[0] in "=!": fam = L[2:]; neg = L[0] == "!"; continue
        X.append((re.sub(r"\{C\}|\{D\}", "#c", L), "otra" if neg else fam, f"h{i}"))
    r = random.Random(7); PP = {"es": "mi mamá,mi hermano,mi papá,mi hermana,mi abuela,mi hijo,mi tía,mi familia", "en": "my mom,my brother,my dad,my sister,my grandma,my son,my aunt,my family"}[l].split(","); ME = {"es": ["enero", "octubre", "diciembre"], "en": ["January", "October", "December"]}[l]
    for i, L in enumerate([*open(f"{VIEJO}/gramatica-{l}.txt"), *open(f"{AQUI}/material/mas-{l}.txt")]):
        L = L.strip()
        if not L or L[0] == "#" or L in MALAS: continue
        if L[0] == "=": fam = L[2:]; neg = False; continue
        if L.startswith("! "): neg = True; continue
        S = set()
        for _ in range(K * 3):
            q = re.sub(r"\[([^\]]*)\]", lambda m: r.choice(m[1].split("|")), L); q = re.sub(r"\{C\}|\{D\}", "#c", q); q = re.sub(r"\{P\}", lambda m: r.choice(PP), q); q = re.sub(r"\{M\}", lambda m: r.choice(ME), q); q = re.sub(r"\{N\}", lambda m: str(r.randint(20, 900)), q); S.add(re.sub(r"\s+", " ", q).strip())
            if len(S) >= K: break
        X += [(q, "otra" if neg else fam, f"g{i}") for q in sorted(S)]
    for i, L in enumerate(open(VIEJO + "/otras.jsonl")):
        a, q, f, d = json.loads(L)
        if a == l: X.append((re.sub(PAG[l], "#c", q, flags=re.I) if f == "pagado" or d in ("no-pago", "agenda", "seguro", "frecuencia", "promedio", "veto-historia") else q, f, f"o{i}"))
    E = examenes(); return [x for x in X if limpia(x[0]) not in E]
def aprende(X, y, k, s, h=96, ep=60, lr=2e-3, bs=128):
    r = np.random.default_rng(1); n, d = X.shape; T = [r.normal(0, np.sqrt(2 / d), (d, h)).astype(np.float32), np.zeros(h, np.float32), np.zeros((h, k), np.float32), np.zeros(k, np.float32), np.zeros((d, k), np.float32)]; M = [np.zeros_like(t) for t in T]; V = [np.zeros_like(t) for t in T]; p = s / s.sum(); st = 0; Y = np.eye(k, dtype=np.float32)[y]
    for e in range(ep):
        for _ in range(max(1, n // bs)):
            st += 1; ix = r.choice(n, bs, p=p); x = X[ix] * (r.random((bs, d)) > .15) / .85; a = np.maximum(x @ T[0] + T[1], 0); m = (r.random(a.shape) > .3) / .7; a2 = a * m; z = a2 @ T[2] + T[3] + x @ T[4]; z -= z.max(1, keepdims=True); q = np.exp(z); q /= q.sum(1, keepdims=True); g = (q - Y[ix]) / bs; ga = (g @ T[2].T) * m * (a > 0); L = lr * (1 - e / ep)
            for t, gt, mm, vv in zip(T, [x.T @ ga, ga.sum(0), a2.T @ g, g.sum(0), x.T @ g], M, V): mm *= .9; mm += .1 * gt; vv *= .999; vv += .001 * gt * gt; t -= (L * (mm / (1 - .9 ** st) / (np.sqrt(vv / (1 - .999 ** st)) + 1e-8) + 1e-4 * t)).astype(np.float32)
    return T
def dice(X, T): z = np.maximum(X @ T[0] + T[1], 0) @ T[2] + T[3] + X @ T[4]; z -= z.max(1, keepdims=True); q = np.exp(z); return q / q.sum(1, keepdims=True)
def byte(t): e = float(np.abs(t).max() / 127) or 1e-9; return [e, base64.b64encode(np.round(t / e).astype(np.int8).tobytes()).decode()]
if __name__ == "__main__":
    ruta, modo = sys.argv[1], (sys.argv + [""])[2]; mal = 0; DEV = []; FR = []
    for l in ("es", "en"):
        N, M, w = vectores(ruta, l); E = ({x: i for i, x in enumerate(N)}, M.astype(float), w / 255.); D = material(l); F = sorted({y for _, y, _ in D}); y = np.array([F.index(a) for _, a, _ in D]); c = {}
        for _, _, g in D: c[g] = c.get(g, 0) + 1
        s = np.array([(3. if g[0] == "g" else 1.) / c[g] for _, _, g in D]); X = np.array([rasgos(q, E) for q, _, _ in D], dtype=np.float32)
        if modo == "dev":
            r = random.Random(3); pl = {g: r.randrange(6) for g in sorted(c)}; pf = np.array([pl[g] for _, _, g in D]); P = np.zeros((len(D), len(F)))
            for f in range(6): P[pf == f] = dice(X[pf == f], aprende(X[pf != f], y[pf != f], len(F), s[pf != f]))
            DEV += [[l, q, a, g, float(sv), F[int(p.argmax())], round(float(p.max()), 4)] for (q, a, g), sv, p in zip(D, s, P)]; continue
        FR += [json.dumps([l, q, f], ensure_ascii=False) + "\n" for q, f, _ in D]; T = aprende(X, y, len(F), s); J = json.dumps({"que": "oido pequeño de familias; construcción propia y vectores públicos CC0; no deriva del modelo privado", "familias": F, "frases": len(D), "palabras": " ".join(N), "vectores": base64.b64encode(M.tobytes()).decode(), "peso": base64.b64encode(w.tobytes()).decode(), "b1": byte(T[1]), "b2": byte(T[3]), "W1": byte(T[0]), "W2": byte(T[2]), "W3": byte(T[4])}, separators=(",", ":")); f = f"{AQUI}/pesos/{l}.json"
        if modo == "compara": ig = open(f).read() == J; mal += not ig; print(l, "pesos iguales, byte a byte" if ig else "PESOS DISTINTOS")
        else: open(f, "w").write(J); print(l, len(D), "frases ·", len(F), "salidas ·", len(J) // 1024, "KB ·", hashlib.sha256(J.encode()).hexdigest()[:16], "· se sabe el material:", round(float((dice(X, T).argmax(1) == y).mean()), 3))
    if modo == "dev": open(sys.argv[3], "w").write("".join(json.dumps(x, ensure_ascii=False) + "\n" for x in DEV))
    if not modo: open(AQUI + "/pesos/frases.jsonl", "w").write("".join(FR))
    sys.exit(1 if mal else 0)
