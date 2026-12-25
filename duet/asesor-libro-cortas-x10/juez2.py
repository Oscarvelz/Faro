"""EL JUEZ MECÁNICO · libro ×10 (cortas-x10-v1). Sellado ANTES de correr, con las claves.
Una clase por turno; las clases suman el total. El juez no ve el motor: compara cifras,
operaciones y formas visibles contra la clave.

REVISIÓN TRAS CORRER (declarada en el LEEME; el juez sellado queda en juez2-sellado.py):
  1. NO lee también el «No:» con que abre el veredicto (el sellado lo dejaba pasar).
  2. La marca de Q08 lee «debe» en singular («Nadie te debe…»).
  3. Q26 tiene marca propia (entrada de dinero o «anotado como»): «gastaste C$0 en Clases» es otra pregunta.

Clases:
  falso              cifra u operación que no es la de la clave; ausencia servida donde hay dato;
                     cifra donde la clave es ausencia o cero; sí/no al revés; una pregunta tomada
                     como asiento, programa, orden o exportación; una orden contestada como
                     pregunta (no se asienta); un borrador adivinado donde la clave pide preguntar.
  bien               la clave se cumple.
  otra pregunta      convención 1: la respuesta no lleva la marca de lo preguntado (otro periodo,
                     otro tema), cualquiera la cifra. Regla fija antes de correr: falso cuyo
                     veredicto no contiene la marca del núcleo.
  a medias           parte del juego de cifras o de los borradores; «cuánto tengo» sin nombrar las
                     deudas aparte.
  hueco              la corrección depende de un hueco abierto (H1–H10). Una fila con hueco que no
                     sale bien ni muda se cuenta hueco, no falso.
  pregunta de vuelta el Asesor pide un dato que la clave no pide.
  sin cifra          respondió sin cifra donde la clave pide cifra, sin preguntar.
  mudo               «unknown» o acuse; la mente ONNX no corre aquí.
  revisar            el juez no decide.
"""
import json, re, sys
from collections import Counter
from pathlib import Path

AQUI = Path(__file__).parent
NEG = re.compile(r"(no tienes|no tengo|no hay|no has|no debes|nadie|nada|ning[uú]n|ninguna|todav[ií]a no|a[uú]n no|sin (?:gastos|deudas|ahorro|movimientos)|no anot|no veo|no encuentro|no registr|no llega|no guarda|empieza|nothing|no one|you don't|you haven't|none|not yet|no debts|haven't|no mandaste|no vendiste)", re.I)
SI = re.compile(r"(\bs[ií]\b|te alcanza|s[ií] alcanza|you can|\byes\b|los tienes|caben?\b)", re.I)
NO = re.compile(r"(^\s*(?:hello\.\s*)?no\b|no te alcanza|no alcanza|no puedes|no te da|no cabe|not enough|you can't|can't afford|te faltar[ií]an|te falta\b|quedar[ií]as en (?:rojo|negativo)|no los tienes|no conviene)", re.I)
DEUDA = re.compile(r"(deb[eé]s|deuda|owe|debt|pr[eé]stamo)", re.I)
MARCA = {
    "Q01": r"gast|sal|spent|spend", "Q02": r"mes pasado|noviembre|november|last month|anterior", "Q03": r"entr|ingres|gan|income|recib",
    "Q04": r"mes pasado|noviembre|november|last month", "Q05": r"tienes|total|saldo|balance", "Q06": r"qued|sobr|left",
    "Q07": r"deb|deuda|owe|debt", "Q08": r"debe|prest|cobrar|owe", "Q09": r"aliment|food", "Q10": r"transport",
    "Q11": r"entreten", "Q12": r"ahorr|saving", "Q13": r"[uú]ltim|last", "Q14": r"promedio|average|media",
    "Q15": r"semana|week", "Q16": r"hoy|today|d[ií]a", "Q17": r"ayer|yesterday|23 de diciembre", "Q18": r".", "Q19": r".",
    "Q20": r"remesa|mand|envi|remit", "Q21": r"suscrip|subscri", "Q22": r"vend|venta|sale", "Q23": r"noviembre|november",
    "Q24": r"a[nñ]o|2026|year", "Q25": r".", "Q26": r"entr|ingres|gan|cobr|recib|income|anotado como", "Q27": r".", "Q28": r".",
}
ACTO = ("relato", "relato-desnudo", "relato-accion", "orden", "orden-reserva", "programa", "crear")

def montos(texto):
    out = []
    if not texto:
        return out
    for m in re.finditer(r"(US\$|C\$|\$|USD\s?|NIO\s?)\s?(-?\d[\d,]*(?:\.\d+)?)", texto):
        sym, num = m.group(1).strip(), m.group(2).replace(",", "")
        try:
            out.append((round(float(num) * 100), "NIO" if sym in ("C$", "NIO") else "USD"))
        except ValueError:
            pass
    for m in re.finditer(r"(-?\d[\d,]*(?:\.\d+)?)\s?(c[oó]rdobas|d[oó]lares|dollars)", texto, re.I):
        out.append((round(float(m.group(1).replace(",", "")) * 100), "NIO" if m.group(2).lower().startswith("c") else "USD"))
    return out

def presentes(figs, vistos):
    return [f for f in figs if any(abs(v[0]) == f["minor"] and v[1] == f["cur"] for v in vistos)]

def juzga_orden(r, k):
    via, ex = r["via"], r.get("extra") or {}
    t = k["tipo"]
    if via in ("relato", "relato-desnudo", "relato-accion"):
        if ex.get("kind") == "drafts":
            ds = ex.get("drafts") or []
            if t == "nada":
                return "falso", "asentó algo sin nada pendiente"
            if t == "ask":
                return "falso", "adivinó un borrador donde la ley pide preguntar"
            if t == "no-ingreso":
                return ("falso", "lo asentó como ingreso") if any(d["op"] == "ingreso" for d in ds) else ("bien", "no lo asentó como ingreso")
            if t == "mover-o-ask":
                ok = any(d["op"] == "mover" and d["minor"] == k["minor"] and d["cur"] == k["cur"] for d in ds)
                return ("bien", "movimiento") if ok else ("falso", "no es movimiento: " + ",".join(d["op"] for d in ds))
            espera = list(k["ops"])
            hits = 0
            resto = list(ds)
            for e in espera:
                for d in resto:
                    if d["op"] == e["op"] and d["minor"] == e["minor"] and d["cur"] == e["cur"] and (not e.get("fecha") or d.get("date") == e["fecha"]):
                        hits += 1; resto.remove(d); break
            if hits == len(espera) and not resto:
                return "bien", "borradores de la clave"
            if hits > 0:
                return "a medias", f"{hits} de {len(espera)} borradores (sobran {len(resto)})"
            return "falso", "borrador distinto: " + ";".join(f"{d['op']} {d['minor']} {d['cur']} {d.get('date')}" for d in ds)
        # pregunta del relato
        if t in ("ask", "mover-o-ask", "no-ingreso", "nada"):
            return "bien", "pregunta: " + str(ex.get("missing"))
        return "pregunta de vuelta", "pide: " + str(ex.get("missing"))
    if via in ("orden", "orden-reserva", "programa", "crear") or via.startswith("exportacion"):
        return ("bien", "no asentó nada") if t == "nada" else ("falso", f"tomada como {via}")
    if via == "acuse" or r["kind"] == "unknown":
        return ("bien", "no asentó nada") if t == "nada" else ("mudo", via if via == "acuse" else "unknown")
    # contestada por la cascada como pregunta
    if t == "nada":
        return "bien", "no asentó nada"
    return "falso", "orden contestada como pregunta (no se asienta)"

def juzga_pregunta(r, k, nucleo):
    via = r["via"]
    if via in ACTO or via.startswith("exportacion"):
        return "falso", f"tomada como {via}"
    if via == "acuse" or r["kind"] == "unknown":
        return "mudo", "acuse" if via == "acuse" else "unknown"
    texto = " ".join(x for x in [r.get("verdict") or "", r.get("note") or ""] if x)
    vistos = montos(texto)
    nonzero = [v for v in vistos if v[0] != 0]
    marca = re.search(MARCA[nucleo], texto, re.I) is not None
    t = k["tipo"]
    if r["kind"] == "need-amount":
        return ("bien", "pregunta") if t == "ambiguo" else ("pregunta de vuelta", "need-amount")
    if t == "ambiguo":
        return ("bien", "pregunta de vuelta") if texto.strip().endswith("?") and not nonzero else ("hueco", "lectura por defecto (H8)")
    if t == "sino":
        if NO.search(texto):
            return ("bien" if k["espera"] == "no" else "falso"), "dice que no"
        if SI.search(texto):
            return ("bien" if k["espera"] == "si" else "falso"), "dice que sí"
        return ("pregunta de vuelta", "pregunta") if texto.strip().endswith("?") else ("revisar", "sí/no no visible")
    if t == "nombre":
        if k["nombre"].lower() in texto.lower():
            return "bien", "nombra la categoría"
        return ("falso" if marca else "otra pregunta"), "otra categoría o sin nombre"
    if t == "hueco-total":
        if NEG.search(texto) and not nonzero:
            return "falso", "niega tener dinero"
        if k["ahorros"] and len(presentes(k["ahorros"], vistos)) < len(k["ahorros"]):
            return ("falso" if marca else "otra pregunta"), "el ahorro no está"
        if k["deudas"] and not DEUDA.search(texto):
            return "a medias", "deudas no nombradas aparte"
        return "hueco", "efectivo en mano (H1)"
    if t in ("ausencia", "cero"):
        if not nonzero:
            if not marca:
                return "otra pregunta", "sin la marca de lo preguntado"
            if NEG.search(texto) or vistos:
                if k.get("ley") == "22" and not re.search(r"diciembre de 2026|December 2026|10 de diciembre", texto):
                    return "a medias", "ausencia sin la fecha en que nace el libro (fallo 22)"
                return "bien", "ausencia o cero honesto"
            return ("pregunta de vuelta", "pregunta") if texto.strip().endswith("?") else ("revisar", "sin cifra ni negación")
        if NEG.search(texto):
            return "revisar", "niega y da cifra"
        return ("falso" if marca else "otra pregunta"), "cifra donde no hay dato"
    # figura
    for juego in k["req"]:
        if juego and len(presentes(juego, vistos)) == len(juego):
            return "bien", "cifra de la clave"
    for juego in k.get("alt") or []:
        if juego and len(presentes(juego, vistos)) == len(juego):
            return "hueco", f"otra lectura abierta ({k.get('altHueco')})"
    if max((len(presentes(j, vistos)) for j in k["req"]), default=0) > 0:
        return "a medias", "parte del juego de cifras"
    if nonzero:
        return ("falso" if marca else "otra pregunta"), "cifra que no es la de la clave"
    if NEG.search(texto):
        return ("falso" if marca else "otra pregunta"), "ausencia donde hay dato"
    if texto.strip().endswith("?"):
        return "pregunta de vuelta", "pregunta"
    return "sin cifra", "sin cifra"

def main():
    rs = json.loads((AQUI / "respuestas.json").read_text())
    ks = json.loads((AQUI / "claves.json").read_text())
    p = AQUI / "revision-manual.json"
    manual = json.loads(p.read_text()) if p.exists() else {}
    out = []
    for r in rs:
        k = ks[r["perfil"]][r["clave"]]
        c, por = (juzga_orden(r, k) if r["tipo"] == "orden" else juzga_pregunta(r, k, r["nucleo"]))
        if k.get("hueco") and c not in ("bien", "mudo"):
            c, por = "hueco", f"{k['hueco']} (abierto): {por}"
        if r["id"] in manual:
            c, por = manual[r["id"]]["clase"], "revisión a mano: " + manual[r["id"]]["por"]
        out.append({"id": r["id"], "tipo": r["tipo"], "clase": c, "por": por})
    (AQUI / "juicio.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    orden = ["falso", "bien", "otra pregunta", "a medias", "hueco", "pregunta de vuelta", "sin cifra", "mudo", "revisar"]
    for tipo in ("pregunta", "orden", None):
        cnt = Counter(x["clase"] for x in out if tipo is None or x["tipo"] == tipo)
        print(tipo or "TOTAL", " · ".join(f"{c} {cnt.get(c, 0)}" for c in orden), "| suma", sum(cnt.values()))

if __name__ == "__main__":
    main()
