"""EL JUEZ MECÁNICO · libro de preguntas cortas (cortas-v1).
Sellado ANTES de correr, junto con las claves. Lee respuestas.json y claves.json y da una
clase por corrida. Las clases suman el total. El juez no ve el motor: solo compara cifras y
formas visibles del veredicto contra la clave.

Clases (en este orden de conteo):
  falso              cifra que no es la de la clave, ausencia servida donde hay dato (falso
                     negativo), cifra servida donde la clave es ausencia, sí/no al revés,
                     o la pregunta tomada como otro acto (relato, orden, programa,
                     exportación, crear).
  bien               la cifra (o el juego de cifras) de la clave está; o la ausencia/cero
                     dicha con honestidad; o el sí/no correcto.
  a medias           parte del juego de cifras de la clave; o en «cuánto tengo» el ahorro
                     está y las deudas no se nombran aparte.
  hueco              la corrección depende de un hueco de ley abierto (ver HUECOS en el
                     LEEME): «cuánto tengo» con el efectivo en mano, o el promedio que
                     coincide con otra ventana que la del libro entero.
  pregunta de vuelta el Asesor pide un dato (need-amount o veredicto que pregunta sin cifra).
  sin cifra          respondió sin cifra donde la clave pide cifra, sin preguntar.
  mudo               «unknown» de la cascada o acuse; la mente ONNX no corre aquí.
  revisar            el juez no puede decidir; va a revisión a mano declarada en el LEEME.
"""
import json, re, sys
from pathlib import Path

AQUI = Path(__file__).parent
NEG = re.compile(r"\b(no tienes|no tengo|no hay|no has|no debes|nadie|nada|ning[uú]n|ninguna|todav[ií]a no|a[uú]n no|sin (?:gastos|deudas|ahorro|movimientos)|no anot|no veo|no encuentro|no registr|no llega|empieza|nace|comienza|starts|nothing|no one|you don't|you haven't|none|not yet|no debts|haven't)\b", re.I)
SI = re.compile(r"(\bs[ií]\b|te alcanza|s[ií] alcanza|alcanza(?:r[ií]a)?\b|you can|yes\b|puedes|cabe|te da\b|te queda[n]? .* despu[eé]s)", re.I)
NO = re.compile(r"(no te alcanza|no alcanza|no puedes|no te da|no cabe|not enough|you can't|can't afford|te faltar[ií]an|te falta\b|quedar[ií]as en rojo|no conviene)", re.I)
DEUDA = re.compile(r"(deb[eé]s|deuda|owe|debt|lo que debes|pr[eé]stamo|tarjeta)", re.I)

def montos(texto):
    """Cifras de dinero visibles: (minor, moneda)."""
    out = []
    if not texto:
        return out
    for m in re.finditer(r"(US\$|C\$|\$|USD\s?|NIO\s?)\s?(-?\d[\d,]*(?:\.\d+)?)", texto):
        sym, num = m.group(1).strip(), m.group(2).replace(",", "")
        cur = "NIO" if sym in ("C$", "NIO") else "USD"
        try:
            out.append((round(float(num) * 100), cur))
        except ValueError:
            pass
    for m in re.finditer(r"(-?\d[\d,]*(?:\.\d+)?)\s?(c[oó]rdobas|d[oó]lares|dollars)", texto, re.I):
        num = m.group(1).replace(",", "")
        cur = "NIO" if m.group(2).lower().startswith("c") else "USD"
        out.append((round(float(num) * 100), cur))
    return out

def presentes(figs, vistos):
    return [f for f in figs if any(abs(v[0]) == f["minor"] and v[1] == f["cur"] for v in vistos)]

def juzga(r, k):
    via = r["via"]
    if via in ("relato", "relato-desnudo", "relato-accion", "orden", "orden-reserva", "programa", "crear") or via.startswith("exportacion"):
        return "falso", f"tomada como {via}"
    if via == "acuse":
        return "mudo", "acuse"
    if r["kind"] == "unknown":
        return "mudo", "unknown"
    texto = " ".join(x for x in [r.get("verdict") or "", r.get("note") or ""] if x)
    vistos = montos(texto)
    nonzero = [v for v in vistos if v[0] != 0]
    if r["kind"] == "need-amount":
        return "pregunta de vuelta", "need-amount"
    t = k["tipo"]
    if t == "sino":
        if NO.search(texto):
            return ("bien" if k["espera"] == "no" else "falso"), "dice que no"
        if SI.search(texto):
            return ("bien" if k["espera"] == "si" else "falso"), "dice que sí"
        if texto.strip().endswith("?") and not nonzero:
            return "pregunta de vuelta", "pregunta"
        return "revisar", "sí/no no visible"
    if t == "ausencia":
        if not nonzero:
            if NEG.search(texto):
                if k.get("ley") == "22" and not re.search(r"10 de diciembre|December 10", texto):
                    return "a medias", "ausencia sin la fecha en que nace el libro (ley 22)"
                return "bien", "ausencia honesta"
            if texto.strip().endswith("?"):
                return "pregunta de vuelta", "pregunta"
            return "revisar", "sin cifra y sin negación visible"
        if NEG.search(texto):
            return "revisar", "niega y da cifra"
        return "falso", "cifra donde no hay dato"
    if t == "cero":
        if not nonzero:
            return "bien", "cero/nada"
        if NEG.search(texto):
            return "revisar", "niega y da cifra"
        return "falso", "cifra donde es cero"
    if t == "total":
        if NEG.search(texto) and not nonzero:
            return "falso", "niega tener dinero"
        ah = presentes(k["ahorros"], vistos)
        if k["ahorros"] and len(ah) < len(k["ahorros"]):
            return "falso", "el ahorro no está"
        if k["deudas"] and not DEUDA.search(texto):
            return "a medias", "deudas no nombradas aparte"
        return "hueco", "efectivo en mano (hueco abierto)"
    # figura
    for juego in k["req"]:
        if juego and len(presentes(juego, vistos)) == len(juego):
            return "bien", "cifra de la clave"
    for juego in k.get("alt") or []:
        if juego and len(presentes(juego, vistos)) == len(juego):
            return "hueco", "coincide con otra ventana (hueco abierto)"
    parcial = max((len(presentes(j, vistos)) for j in k["req"]), default=0)
    if parcial > 0:
        return "a medias", "parte del juego de cifras"
    if nonzero:
        return "falso", "cifra que no es la de la clave"
    if NEG.search(texto):
        return "falso", "ausencia donde hay dato"
    if texto.strip().endswith("?"):
        return "pregunta de vuelta", "pregunta"
    return "sin cifra", "sin cifra"

def main():
    rs = json.loads((AQUI / "respuestas.json").read_text())
    ks = json.loads((AQUI / "claves.json").read_text())
    manual = {}
    p = AQUI / "revision-manual.json"
    if p.exists():
        manual = json.loads(p.read_text())
    out = []
    for r in rs:
        c, por = juzga(r, ks[r["perfil"]][r["nucleo"]])
        if r["id"] in manual:
            c, por = manual[r["id"]]["clase"], "revisión a mano: " + manual[r["id"]]["por"]
        out.append({"id": r["id"], "clase": c, "por": por})
    (AQUI / "juicio.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
    from collections import Counter
    cnt = Counter(x["clase"] for x in out)
    orden = ["falso", "bien", "otra pregunta", "a medias", "hueco", "pregunta de vuelta", "sin cifra", "mudo", "revisar"]  # «otra pregunta» añadida tras correr (convención 1), declarada en el LEEME
    for c in orden:
        print(f"{c}: {cnt.get(c, 0)}")
    print("total:", sum(cnt.values()))

if __name__ == "__main__":
    main()
