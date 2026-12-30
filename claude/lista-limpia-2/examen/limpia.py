"""Dice qué frases del examen están ya en un material o en un examen anterior, comparando como lo hace el entrenador, con el pago tapado y sin tapar. Escribe quitadas.txt. Antes de sellar y sin ningún oído. python -I limpia.py"""
import glob, json, os, re, sys, types, importlib.util
sys.dont_write_bytecode = True; A = os.path.dirname(os.path.abspath(__file__)); C = A + "/../.."; sys.modules["wordfreq"] = types.SimpleNamespace(top_n_list=None, zipf_frequency=None)
sp = importlib.util.spec_from_file_location("e2", C + "/oido-chico-2/entrena.py"); e2 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e2); L = e2.limpia; tapa = lambda q: {L(q), *(L(re.sub(p, "#c", q, flags=re.I)) for p in e2.PAG.values())}; M = {}
for f in ("lista-limpia-2/pesos/limpia/material.jsonl", "lista-limpia/pesos/limpia/frases.jsonl", "oido-chico-2/pesos/frases.jsonl", "oido-chico/pesos/frases.jsonl", "oido-3/pesos/frases.jsonl"):
    for x in open(f"{C}/{f}"): M.setdefault(L(json.loads(x)[1]), "material")
for f in glob.glob(C + "/*/examen/*.jsonl"):
    if "/lista-limpia-2/" in os.path.abspath(f): continue
    for x in open(f):
        o = json.loads(x)
        for q in [o.get("q"), *[t if isinstance(t, str) else t.get("q") for t in o.get("turnos") or []]]:
            if q:
                for k in tapa(q): M.setdefault(k, f.split("/")[-3])
with open(A + "/quitadas.txt", "w") as s:
    for l in ("es", "en"):
        for x in open(f"{A}/{l}.txt"):
            x = x.rstrip("\n")
            if x and x[0] not in "=!" and L(x.replace("{C}", "#c")) in M: s.write(f"{M[L(x.replace('{C}', '#c'))]}\t{x}\n")
