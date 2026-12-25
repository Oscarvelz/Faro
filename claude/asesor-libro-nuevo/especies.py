"""Reparte por regla cada fila que no salió bien en una especie. Escribe especies.json. No cambia ninguna clase."""
import json, collections, re, glob, sys
import juez
T, K, R = juez.carga("libro"); K.update(json.load(open("enmiendas.json"))); T = {t["id"]: t for t in T}; J = {o["id"]: o for o in map(json.loads, open("juicio-libro.jsonl"))}
def especie(i):
    t, o, k, r = T[i], J[i], K[i], R[i]; e = t["esp"].split(" · ")[0]; s = t["sec"]; c = o["clase"]; q = t["q"]; v = r.get("v") or ""
    if c == "bien": return None
    if c == "hueco": return "hueco " + ("N1" if s == "T1" else "N2")
    if s == "T1":
        if e == "cortesía en medio": return "z «a ver» mudo"
        if re.search("diferencia|suma|cuál fue", e): return "05 cuentas sobre lo recién contestado"
        if "acto u orden" in o["por"]: return "06 la corrección de una lectura, tomada por acto"
        if c == "mudo": return "04 el mudo que borra el hilo"
        if c == "pregunta de vuelta": return "07 «ese cambio no logro aplicarlo»"
        ce = k["celda"]; x = (o["celda"] or "").split(); per = len(x) > 1 and x[1].split("..")[0] != ce["a"]; con = (x[2] if len(x) > 2 and x[2][0] != "(" else None) != ce.get("f")
        if r["via"] == "seguimiento" and per: return "02 «el mes pasado» que resbala"
        if re.search("te quedaron|left over", v): return "04 el mudo que borra el hilo"
        if con: return "01 el tema viejo que revive"
        if per: return "03 el concepto nuevo tira el mes"
    if s == "T2": return "08 lo de los dos a nombre de uno" if c in ("falso", "a medias") else "09 la firma existe y no contesta"
    if s == "T3": return "10 manda a una puerta que el modo no tiene" if c == "a medias" else "v igual en los tres modos (no es de este territorio)"
    if s == "T4":
        if "(monto)" in e: return "11 la cifra corregida asienta las dos"
        if "arrepiente" in e: return "12 «no, olvídalo» asienta igual"
        if re.search("monto", e): return "13 el número hablado, a trozos"
        if "muletillas" in e: return "14 la muletilla como concepto"
        return "z suma los dos conceptos"
    if s == "T5":
        if e.startswith("plan dado") or e in ("ahorro supuesto", "fin de la deuda pagando más"): return "15 el plan que se le dicta, ignorado o torcido"
        if "recuérdame" in q or "remind" in q: return "16 «recuérdame» asentado en el pasado"
        if "mes del pasado" in o["por"]: return "17 el enero que viene, leído como el que pasó"
        return "z otros del futuro (mudos sobre todo)"
    if s == "T6": return "18 la pregunta que se traga los actos"
    if s == "T7":
        if "desmiente un monto" in o["por"] or re.match("No: ", v): return "19 la ventana leída como monto («not $3»)"
        if re.search("últimos N días", e): return "21 «los últimos 10 días» no existe"
        if e == "trimestre pasado": return "22 el trimestre pasado es «este mes»"
        if e.startswith("mes con"): return "23 «octubre del año pasado» es el de este año"
        if e == "año pasado": return "24 el ingreso del año pasado, vuelto comparación"
        return "20 el rango que se queda en un extremo"
    if s == "T8":
        if "desmiente un monto" in o["por"]: return "19 la ventana leída como monto («not $3»)"
        if re.search("apartado", e): return "z por qué agosto sale en cero, mudo"
        if c == "falso": return "25 otro libro contestado con este"
        return "26 los libros buscados como si fueran un concepto, o mudo"
    return "?"
E = {i: especie(i) for i in T}; json.dump({i: e for i, e in E.items() if e}, open("especies.json", "w"), ensure_ascii=False, indent=0)
C = collections.defaultdict(collections.Counter); L = collections.defaultdict(set)
for i, e in E.items():
    if e: C[e][J[i]["clase"]] += 1; L[e].add("es" if juez.LIB[T[i]["libro"]]["lang"] == "es" else "en")
for e in sorted(C): print(str(sum(C[e].values())).rjust(4), e, dict(C[e]), "+".join(sorted(L[e])))
print("total", sum(sum(c.values()) for c in C.values()), "de no-bien", sum(J[i]["clase"] != "bien" for i in J))
if __name__ == "__main__":
    cad = collections.defaultdict(list)
    for t in T.values():
        if t["sec"] == "T1": cad[t["cadena"]].append(t)
    en = collections.defaultdict(set); prim = collections.Counter(); limpias = 0; pos = collections.defaultdict(collections.Counter)
    for n, c in cad.items():
        c.sort(key=lambda t: t["paso"]); f = [E[t["id"]] for t in c if E[t["id"]] and E[t["id"]][0] not in "zh"]
        for x in f: en[x].add(n)
        if f: prim[f[0]] += 1
        else: limpias += 1
        for j, t in enumerate(c): pos[j + 1][J[t["id"]]["clase"] == "bien"] += 1
    print("cadenas", len(cad), "enteras sin fallo", limpias); print("primer fallo", prim.most_common()); print("cadenas tocadas", {k: len(v) for k, v in en.items()})
    print("bien por posición", {k: round(100 * v[True] / sum(v.values())) for k, v in pos.items()})
    f = collections.defaultdict(collections.Counter)
    for t in T.values():
        if t["sec"] == "T1" and t["esp"].startswith("elipsis de concepto") and K[t["id"]].get("celda"):
            k = K[t["id"]]; f[k["celda"]["f"]][(R[t["id"]]["via"], k["celda"]["a"] == "2026-12-01", J[t["id"]]["clase"])] += 1
    for a, b in f.items(): print("concepto nuevo", a, {" ".join(map(str, x)): y for x, y in b.items()})
    print("bien por idioma T1", {l: collections.Counter(J[i]["clase"] for i in J if T[i]["sec"] == "T1" and juez.LIB[T[i]["libro"]]["lang"] == l) for l in ("es", "en")})
    V = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))
    for g in glob.glob("corridas/libro-votos-*.json"):
        for s, d in json.load(open(g)).items():
            for h, n in d.items(): V[s][h].update(n)
    for s in sorted(V): print("votos", s, {h: dict(n) for h, n in V[s].items()})
