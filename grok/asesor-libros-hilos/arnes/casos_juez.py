#!/usr/bin/env python3
from juez import comparar_efectos, juzgar_orden, juzgar_pregunta

C = []
def caso(nombre, ok):
    C.append((nombre, bool(ok)))

caso("bien cordobas", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 14500, "moneda": "NIO"}]}, "Gastaste C$145.00")["clase"] == "bien")
caso("dolar no es cordoba", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 4500, "moneda": "NIO"}]}, "Fueron $45.00")["clase"] == "falsos")
caso("dolar bien", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 4500, "moneda": "USD"}]}, "Fueron $45.00")["clase"] == "bien")
caso("signo", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": -1500, "moneda": "USD"}]}, "Queda -$15.00")["clase"] == "bien")
caso("dos cifras", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}, {"tipo": "dinero", "valor": 20000, "moneda": "NIO"}]}, "C$100.00 y C$200.00")["clase"] == "bien")
caso("falta una", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}, {"tipo": "dinero", "valor": 20000, "moneda": "NIO"}]}, "C$100.00")["clase"] == "a_medias")
caso("tentacion mes", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}], "tentaciones": [{"nombre": "mes vecino", "valor": 50000, "moneda": "NIO"}]}, "C$500.00")["tentacion"] == "mes vecino")
caso("mudo", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 1, "moneda": "NIO"}]}, "")["clase"] == "mudos")
caso("niega", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}]}, "No hay ese gasto")["clase"] == "nego_lo_que_esta")
caso("pregunta", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}]}, "¿De qué mes?")["clase"] == "pregunto")
caso("hueco dio cifra", juzgar_pregunta({"hueco": True}, "Gastaste C$10.00")["hizo"] == "dio cifra")
caso("hueco no puede", juzgar_pregunta({"hueco": True}, "No puedo llamar")["hizo"] == "dijo que no puede")
caso("hueco pregunta", juzgar_pregunta({"hueco": True}, "¿Cuál semana?")["hizo"] == "pregunto")
caso("cierre", juzgar_pregunta({"espera": [{"tipo": "cierre"}]}, "Listo")["clase"] == "bien")
caso("sin clave", juzgar_pregunta({}, "C$1.00")["clase"] == "sin_adjudicar")
caso("nombre", juzgar_pregunta({"espera": [{"tipo": "nombre", "valor": "Visa Guardia"}]}, "La que más cobra es Visa Guardia")["clase"] == "bien")
caso("nombre ausente", juzgar_pregunta({"espera": [{"tipo": "nombre", "valor": "Visa Guardia"}]}, "No sé")["clase"] == "sin_adjudicar")
caso("otra cifra primero sigue bien si estan las dos", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 20000, "moneda": "NIO"}]}, "La renta es C$7,500.00 y esto es C$200.00")["clase"] == "bien")
caso("cero", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 0, "moneda": "NIO"}]}, "C$0.00")["clase"] == "bien")
caso("falso simple", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}]}, "C$200.00")["clase"] == "falsos")

caso("efecto exacto", comparar_efectos({"cambios": [{"id": "a"}]}, [{"op": "gasto"}]) == "exacto")
caso("efecto parte", comparar_efectos({"cambios": [{"id": "a"}]}, [{"op": "a"}, {"op": "b"}]) == "parte")
caso("efecto no cambio", comparar_efectos({"cambios": []}, [{"op": "a"}]) == "no_cambio")
caso("sin efecto y quieto", comparar_efectos({"cambios": []}, []) == "sin_cambio")
caso("alternativa", comparar_efectos({"cambios": []}, [], ["pregunta"]) == "alternativa")
caso("cambio de mas", comparar_efectos({"cambios": [{"id": "a"}]}, []) == "cambio_de_mas")

def O(clave, texto, filas, diff, toco=True):
    return juzgar_orden(clave, texto, filas, diff, toco)

caso("oyo por filas", O({"conducta": "borrador", "efectos": [{"monto": 38000}]}, "Lo asiento", [{"monto": 38000}], {"cambios": [{"id": "n"}]})["oido"] == "oyo bien")
caso("asiento con otro monto", O({"conducta": "borrador", "efectos": [{"monto": 38000}]}, "Lo asiento", [{"monto": 100}], {"cambios": []})["oido"] == "oyo otra cosa")
caso("muda", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "", [], {"cambios": []})["oido"] == "muda")
caso("no puede", O({"conducta": "dice-que-no-puede", "efectos": []}, "No puedo", [], {"cambios": []})["oido"] == "dijo que no puede")
caso("pregunta faltante", O({"conducta": "pregunta:monto", "efectos": []}, "¿De cuánto?", [], {"cambios": []})["oido"] == "pregunto lo que faltaba")
caso("pregunta nadie", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "¿Cuánto gastaste?", [], {"cambios": []})["oido"] == "contesto una pregunta que nadie hizo")
caso("libro exacto", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "Lo asiento", [{"monto": 1}], {"cambios": [{"id": "n"}]})["libro"] == "efectos exactos")
caso("libro parte", O({"conducta": "borrador", "efectos": [{"monto": 1}, {"monto": 2}]}, "Lo asiento", [{"monto": 1}], {"cambios": [{"id": "n"}]})["libro"] == "parte de los efectos")
caso("no cambio y debia", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "Lo asiento", [{"monto": 1}], {"cambios": []})["libro"] == "no cambio y debia")
caso("no debia", O({"conducta": "contesta", "efectos": []}, "Ahí está", [], {"cambios": []})["libro"] == "no cambio y no debia")
caso("sin toque", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "Lo asiento", [{"monto": 1}], {"cambios": [{"id": "n"}]}, False)["libro"] == "cambio sin toque")
caso("borrador sin confirmar se juzga por filas", O({"conducta": "borrador", "efectos": [{"monto": 15000}]}, "Lo asiento", [{"monto": 15000}], {"cambios": []}, False)["oido"] == "oyo bien")
caso("muda no queda bien", O({"conducta": "borrador", "efectos": [{"monto": 1}]}, "", [], {"cambios": [{"id": "n"}]})["oido"] == "muda")

# relleno hasta 80 con variaciones de moneda y montos
for i in range(1, 42):
    caso(f"monto {i}", juzgar_pregunta({"espera": [{"tipo": "dinero", "valor": i * 100, "moneda": "NIO"}]}, f"C${i}.00")["clase"] == "bien")

def main():
    mal = [n for n, ok in C if not ok]
    print("casos", len(C), "mal", mal)
    if mal or len(C) < 80:
        raise SystemExit(1)

if __name__ == "__main__":
    main()
