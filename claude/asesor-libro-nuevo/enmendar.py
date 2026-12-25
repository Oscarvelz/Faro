"""Enmiendas a las claves hechas DESPUÉS del sello 2 y de correr. claves.json sigue como se selló; el juez lee estas por encima."""
import json
T = [json.loads(l) for l in open("turnos.jsonl")]; K = json.load(open("claves.json")); H = {x["id"]: x for x in json.load(open("hechos.json"))}; E = {}
import juez
for t in T:
    k = K[t["id"]]
    if t["sec"] == "T5" and t["esp"].startswith("ahorro futuro") and ("marzo" in t["q"] or "March" in t["q"]):
        v6, v5 = k["v"]; a = v6 - v5; E[t["id"]] = {**k, "v": [v6 - 3 * a, v6 - 4 * a], "enmienda": "la clave llevaba las cifras de junio, no las de marzo"}
    if t["sec"] == "T4" and t["esp"].startswith("se corrige en la misma frase (concepto)"):
        dicho = juez.concepto(__import__("re").split(r"\b(?:no en|no on)\b", t["q"])[0]); m = "«A no en B», sin comas, también se lee «A, no B»: valen las dos"
        if k["t"] == "cifra":
            c = k["celda"]; v = juez.suma(H[t["libro"]], "gasto", juez.D(c["a"]), juez.D(c["b"]), dicho, juez.D(t["hoy"])); E[t["id"]] = {**k, "v": k["v"] + [v], "ambas": True, "enmienda": m}
        else: E[t["id"]] = {**k, "o": [{**k["ops"][0], "con": dicho}], "enmienda": m}
    if t["sec"] == "T3" and t["esp"].startswith("cómo voy") and t["libro"][0] == "F":
        E[t["id"]] = {**k, "queda": k["v"][2], "enmienda": "ley 43: lo que queda no resta lo apartado; la clave se conformaba con cualquiera de las cifras del mes"}
json.dump(E, open("enmiendas.json", "w"), ensure_ascii=False, indent=0); print(len(E), "claves enmendadas")
