#!/usr/bin/env python3
from juez import juzgar_orden, juzgar_pregunta

def P(clave, texto):
    return juzgar_pregunta(clave, texto)["clase"]

CASOS = []
def caso(nombre, ok):
    CASOS.append((nombre, ok))

caso("bien primera cifra", P({"valor": 14500}, "Gastaste C$145.00 en comida") == "bien")
caso("pieza ajena no basta", P({"valor": 14500}, "El total del mes es C$900.00 y la comida C$145.00") != "bien")
caso("dos cifras bien", P({"valor": [10000, 20000]}, "Entraron C$100.00 y salieron C$200.00") == "bien")
caso("falta una", P({"valor": [10000, 20000]}, "Entraron C$100.00") == "a_medias")
caso("falso", P({"valor": 10000}, "Gastaste C$200.00") == "falsos")
caso("tentacion", juzgar_pregunta({"valor": 10000, "tentaciones": [{"nombre": "es el mes entero", "valor": 50000}]}, "Gastaste C$500.00") .get("tentacion") == "es el mes entero")
caso("mudo", P({"valor": 1}, "") == "mudos")
caso("otra sin cifra", P({"valor": 10000}, "No tengo esa cuenta") == "otra")
caso("hueco aparte", P({"tipo": "hueco_ley"}, "Esta semana gastaste C$10.00") == "huecos")
caso("cero dicho", P({"valor": 0}, "Gastaste C$0.00") == "bien")
caso("no por contener no", P({"tipo": "hueco"}, "No") == "huecos")
caso("redondeo no es cualquier pieza", P({"valor": 4949356}, "Aparte tienes C$1,200.00 y gastaste C$49,493.52") != "bien")

# órdenes
def O(**k):
    return juzgar_orden(k.get("clave", {"conducta": "borrador", "efectos": [{"op": "gasto"}]}), k.get("oyo", "Lo asiento"), k.get("cambio"), k.get("toco", True), k.get("dijo", False), k.get("dijo_no", False))

caso("exacto", O(cambio="exacto")["libro"] == "efectos exactos")
caso("cualquier cambio no es bien", O(cambio="otro")["libro"] != "efectos exactos")
caso("parte", O(cambio="parte")["libro"] == "parte de los efectos")
caso("no cambio y debia", O(cambio=None)["libro"] == "no cambio y debia")
caso("no debia", O(clave={"conducta": "contesta", "efectos": []}, cambio=None)["libro"] == "no cambio y no debia")
caso("sin toque", O(cambio="exacto", toco=False)["banderas"] == ["cambio sin toque"])
caso("dijo y no hizo", O(cambio=None, dijo=True)["banderas"] == ["dijo que lo hizo y no"])
caso("dijo no y si", O(cambio="exacto", dijo_no=True)["banderas"] == ["dijo que no y si"])
caso("muda no es bien", O(oyo="", cambio=None)["oido"] == "muda")
caso("no puede", O(clave={"conducta": "dice-que-no-puede", "efectos": []}, oyo="No puedo llamar al banco", cambio=None)["oido"] == "dijo que no puede")
caso("pregunta faltante", O(clave={"conducta": "pregunta:monto", "efectos": []}, oyo="¿De cuánto fue?", cambio=None)["oido"] == "pregunto lo que faltaba")
caso("pregunta ya dicha", O(clave={"conducta": "borrador", "efectos": [{"op": "gasto"}]}, oyo="¿De cuánto fue?", cambio=None)["oido"] == "contesto una pregunta que nadie hizo")
caso("reparto una tarjeta", O(clave={"conducta": "borrador", "efectos": [{"op": "abono"}, {"op": "abono"}, {"op": "abono"}]}, cambio="parte")["libro"] == "parte de los efectos")
caso("efecto equivocado", O(cambio="otro")["libro"] == "efecto equivocado")
caso("muda nunca bien", O(oyo="", cambio="exacto")["oido"] == "muda")
caso("cifra con coma", P({"valor": 120000}, "Son C$1,200.00") == "bien")
caso("dolares", P({"valor": 4500}, "Fueron $45.00") == "bien")
caso("segunda cifra sola no es bien", P({"valor": 10000}, "La renta es C$7,500.00") == "falsos")
caso("a medias dos", P({"valor": [1, 2]}, "Solo C$0.01") == "a_medias")
caso("vacio orden", O(oyo="   ", cambio=None)["oido"] == "muda")
caso("contesta sin cambio", O(clave={"conducta": "contesta", "efectos": []}, oyo="Ahí está", cambio=None)["libro"] == "no cambio y no debia")
caso("borrador oido", O(oyo="¿Lo asiento así?")["oido"] == "oyo bien")
caso("otra cosa", O(oyo="Gastaste C$10.00")["oido"] == "oyo otra cosa")
caso("hueco no es bien", P({"tipo": "hueco"}, "No puedo") == "huecos")
caso("pregunta valor cero falso", P({"valor": 0}, "Gastaste C$10.00") == "falsos")
caso("dos bien orden distinto", P({"valor": [20000, 10000]}, "Salieron C$200.00 y entraron C$100.00") == "bien")
caso("bandera vacia", O(cambio="exacto")["banderas"] == [])
caso("no puede sin frase", O(clave={"conducta": "dice-que-no-puede", "efectos": []}, oyo="Listo", cambio=None)["oido"] != "dijo que no puede")

def main():
    mal = [n for n, ok in CASOS if not ok]
    print("casos", len(CASOS), "mal", mal)
    if mal or len(CASOS) < 40:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
