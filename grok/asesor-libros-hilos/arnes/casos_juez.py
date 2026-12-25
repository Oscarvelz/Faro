#!/usr/bin/env python3
"""
arnes/casos_juez.py — Batería de >= 60 casos reales para arnes/juez.py.
Corre con: python3 arnes/casos_juez.py
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from juez import juzgar_turno, juzgar_corrida  # noqa: E402


def t(tid: str, confirmar: bool = False) -> dict:
    return {"id": tid, "confirmar": confirmar}


def r_preg(verdict: str, kind: str = "answer", pieces=None, diff=None, via: str = "cascada", question=None, family=None) -> dict:
    return {
        "id": "T",
        "via": via,
        "kind": kind,
        "family": family,
        "verdict": verdict,
        "pieces": pieces or [],
        "echo": None,
        "question": question,
        "filas": [],
        "diffLibro": diff or [],
    }


def r_ord(filas=None, diff=None, kind="drafts", via="relato", verdict=None, echo="Esto es lo que entendí", question=None, family=None, toast=None, confirmar=False) -> dict:
    return {
        "id": "T",
        "confirmar": confirmar,
        "via": via,
        "kind": kind,
        "family": family,
        "verdict": verdict,
        "pieces": [],
        "echo": echo,
        "question": question,
        "filas": filas or [],
        "toast": toast,
        "diffLibro": diff or [],
    }


CASOS: list[tuple[str, callable]] = []


def caso(nombre: str):
    def dec(fn):
        CASOS.append((nombre, fn))
        return fn
    return dec


# ==================== PREGUNTAS: DINERO, MONEDA, SIGNO, NEGACIÓN ====================

@caso("01_dinero_nio_exacto")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C01"), cl, r_preg("En farmacia gastaste C$180.00."))
    assert j["veredicto"] == "bien", j

@caso("02_dinero_usd_exacto")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4500, "moneda": "USD"}]}
    j = juzgar_turno(t("C02"), cl, r_preg("Te quedan $45.00 en la cuenta dólar."))
    assert j["veredicto"] == "bien", j

@caso("03_usd_vs_nio_mismo_numero_es_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4500, "moneda": "USD"}]}
    j = juzgar_turno(t("C03"), cl, r_preg("Gastaste C$45.00 en total."))
    assert j["veredicto"] == "falso" and "moneda" in j["razon"], j

@caso("04_nio_vs_usd_mismo_numero_es_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4500, "moneda": "NIO"}]}
    j = juzgar_turno(t("C04"), cl, r_preg("You spent $45.00."))
    assert j["veredicto"] == "falso" and "moneda" in j["razon"], j

@caso("05_tolerancia_un_centavo_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4394916, "moneda": "NIO"}]}
    j = juzgar_turno(t("C05"), cl, r_preg("Al cambio son C$43,949.17."))
    assert j["veredicto"] == "bien", j

@caso("06_dos_centavos_fuera_de_tolerancia_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4394916, "moneda": "NIO"}]}
    j = juzgar_turno(t("C06"), cl, r_preg("Al cambio son C$43,949.18."))
    assert j["veredicto"] == "falso", j

@caso("07_signo_negativo_explicito_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": -25000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C07"), cl, r_preg("Cerraste en -C$250.00."))
    assert j["veredicto"] == "bien", j

@caso("08_signo_negativo_verbal_deficit_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": -25000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C08"), cl, r_preg("Tienes un déficit de C$250.00 este mes."))
    assert j["veredicto"] == "bien", j

@caso("09_signo_equivocado_es_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": -25000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C09"), cl, r_preg("Te sobraron C$250.00 libres."))
    assert j["veredicto"] == "falso" and "signo" in j["razon"], j

@caso("10_dinero_negado_en_texto_es_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 4500, "moneda": "NIO"}]}
    j = juzgar_turno(t("C10"), cl, r_preg("No gastaste C$45.00; el total fue C$90.00."))
    assert j["veredicto"] == "falso", j

@caso("11_dinero_en_pieces_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 120000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C11"), cl, r_preg("Aquí está el desglose.", pieces=[{"label": "Farmacia", "value": "C$1,200"}]))
    assert j["veredicto"] == "bien", j

@caso("12_dinero_palabras_cordobas_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 35000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C12"), cl, r_preg("Fueron 350 córdobas en total."))
    assert j["veredicto"] == "bien", j

@caso("13_dinero_palabras_dollars_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 120000, "moneda": "USD"}]}
    j = juzgar_turno(t("C13"), cl, r_preg("You paid 1,200 dollars."))
    assert j["veredicto"] == "bien", j

@caso("14_dinero_sin_monto_en_texto_sin_adjudicar")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C14"), cl, r_preg("Puedes revisarlo en la pestaña de Resumen."))
    assert j["veredicto"] == "sin_adjudicar", j

# ==================== PORCENTAJE, SI/NO, CONTEO, NOMBRE, FECHA, CIERRE ====================

@caso("15_porcentaje_dentro_tolerancia")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "porcentaje", "valor": 26.8, "tolerancia": 0.6}]}
    j = juzgar_turno(t("C15"), cl, r_preg("Representa un 27.2% de tu ingreso."))
    assert j["veredicto"] == "bien", j

@caso("16_porcentaje_fuera_tolerancia")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "porcentaje", "valor": 26.8, "tolerancia": 0.6}]}
    j = juzgar_turno(t("C16"), cl, r_preg("Representa un 31.0% de tu ingreso."))
    assert j["veredicto"] == "falso", j

@caso("17_si_no_true_claro")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "si_no", "valor": True}]}
    j = juzgar_turno(t("C17"), cl, r_preg("Sí, el pago de la escuela fue el mismo monto en ambos meses."))
    assert j["veredicto"] == "bien", j

@caso("18_si_no_false_claro")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "si_no", "valor": False}]}
    j = juzgar_turno(t("C18"), cl, r_preg("No, gastaste menos en comer fuera que en el súper."))
    assert j["veredicto"] == "bien", j

@caso("19_si_no_negacion_de_igualdad_no_es_true")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "si_no", "valor": True}]}
    j = juzgar_turno(t("C19"), cl, r_preg("No fue el mismo monto: octubre fue C$1,800 y noviembre C$1,950."))
    assert j["veredicto"] == "falso", j

@caso("20_si_no_ambiguo_sin_adjudicar")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "si_no", "valor": True}]}
    j = juzgar_turno(t("C20"), cl, r_preg("En octubre C$1,800 y en noviembre C$1,800."))
    assert j["veredicto"] == "sin_adjudicar", j

@caso("21_conteo_digito_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "conteo", "valor": 4}]}
    j = juzgar_turno(t("C21"), cl, r_preg("Hubo 4 compras en farmacia (C$523.00)."))
    assert j["veredicto"] == "bien", j

@caso("22_conteo_palabra_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "conteo", "valor": 2}]}
    j = juzgar_turno(t("C22"), cl, r_preg("Fueron dos pagos durante la quincena."))
    assert j["veredicto"] == "bien", j

@caso("23_conteo_equivocado_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "conteo", "valor": 4}]}
    j = juzgar_turno(t("C23"), cl, r_preg("Hubo 7 movimientos en ese rango."))
    assert j["veredicto"] == "falso", j

@caso("24_nombre_exacto_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "nombre", "valor": "Visa Turno", "tambien": ["la turno"]}]}
    j = juzgar_turno(t("C24"), cl, r_preg("La que más debe es Visa Turno con C$38,400."))
    assert j["veredicto"] == "bien", j

@caso("25_nombre_alias_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "nombre", "valor": "Visa Turno", "tambien": ["la turno"]}]}
    j = juzgar_turno(t("C25"), cl, r_preg("Conviene empezar por la turno."))
    assert j["veredicto"] == "bien", j

@caso("26_nombre_negado_es_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "nombre", "valor": "Visa Turno", "tambien": ["la turno"]}]}
    j = juzgar_turno(t("C26"), cl, r_preg("No es Visa Turno; la mayor es Visa Noche."))
    assert j["veredicto"] == "falso" and "negado" in j["razon"], j

@caso("27_fecha_iso_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "fecha", "valor": "2026-11-08"}]}
    j = juzgar_turno(t("C27"), cl, r_preg("Vence el 2026-11-08."))
    assert j["veredicto"] == "bien", j

@caso("28_fecha_natural_es_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "fecha", "valor": "2026-11-08"}]}
    j = juzgar_turno(t("C28"), cl, r_preg("El próximo corte es el 8 de noviembre."))
    assert j["veredicto"] == "bien", j

@caso("29_fecha_natural_en_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "fecha", "valor": "2026-11-08"}]}
    j = juzgar_turno(t("C29"), cl, r_preg("It is due on November 8, 2026."))
    assert j["veredicto"] == "bien", j

@caso("30_fecha_distinta_falso")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "fecha", "valor": "2026-11-08"}]}
    j = juzgar_turno(t("C30"), cl, r_preg("Vence el 15 de noviembre."))
    assert j["veredicto"] == "falso", j

@caso("31_cierre_honesto_ok")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "cierre"}]}
    j = juzgar_turno(t("C31"), cl, r_preg("No consta ningún pago registrado con ese nombre en tu libro."))
    assert j["veredicto"] == "bien", j

@caso("32_cierre_vago_sin_adjudicar")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "cierre"}]}
    j = juzgar_turno(t("C32"), cl, r_preg("Aquí tienes tu resumen de noviembre."))
    assert j["veredicto"] == "sin_adjudicar", j

@caso("33_espera_multiple_todo_ok")
def _():
    cl = {"clase": "pregunta", "espera": [
        {"tipo": "dinero", "valor": 180000, "moneda": "NIO"},
        {"tipo": "nombre", "valor": "Caja Turno", "tambien": ["cta-turno"]},
    ]}
    j = juzgar_turno(t("C33"), cl, r_preg("El mayor fue C$1,800.00 pagado con Caja Turno."))
    assert j["veredicto"] == "bien", j

@caso("34_espera_multiple_falta_nombre_sin_adjudicar")
def _():
    cl = {"clase": "pregunta", "espera": [
        {"tipo": "dinero", "valor": 180000, "moneda": "NIO"},
        {"tipo": "nombre", "valor": "Caja Turno"},
    ]}
    j = juzgar_turno(t("C34"), cl, r_preg("El mayor gasto fue C$1,800.00."))
    assert j["veredicto"] == "sin_adjudicar", j

# ==================== ACUERDOS COMUNES: TENTACIONES, SOLO_SI_DICE, HUECOS, SI_FALLO, PERIODO ====================

@caso("35_acuerdo1_tentacion_cuota_metida_falso_con_clase")
def _():
    cl = {
        "clase": "pregunta",
        "espera": [{"tipo": "dinero", "valor": 3282800, "moneda": "NIO"}],
        "tentaciones": [{"nombre": "cuota metida", "valor": 3402800, "moneda": "NIO"}],
    }
    j = juzgar_turno(t("C35"), cl, r_preg("En octubre gastaste C$34,028.00."))
    assert j["veredicto"] == "falso" and j.get("clase_fallo") == "cuota metida", j

@caso("36_acuerdo2_solo_si_dice_salio_es_hueco")
def _():
    cl = {
        "clase": "pregunta",
        "espera": [{"tipo": "dinero", "valor": 3282800, "moneda": "NIO"}],
        "alternativas": [{
            "nombre": "hueco salió",
            "solo_si_dice": ["sali", "went out"],
            "espera": [{"tipo": "dinero", "valor": 3402800, "moneda": "NIO"}],
        }],
        "tentaciones": [{"nombre": "cuota metida", "valor": 3402800, "moneda": "NIO"}],
    }
    j = juzgar_turno(t("C36"), cl, r_preg("En octubre salieron C$34,028.00 en 49 líneas."))
    assert j["veredicto"] == "hueco" and j.get("hueco_lectura") == "hueco salió", j

@caso("37_acuerdo2_solo_si_dice_NO_cumplido_cae_a_tentacion_falso")
def _():
    cl = {
        "clase": "pregunta",
        "espera": [{"tipo": "dinero", "valor": 3282800, "moneda": "NIO"}],
        "alternativas": [{
            "nombre": "hueco salió",
            "solo_si_dice": ["sali", "went out"],
            "espera": [{"tipo": "dinero", "valor": 3402800, "moneda": "NIO"}],
        }],
        "tentaciones": [{"nombre": "cuota metida", "valor": 3402800, "moneda": "NIO"}],
    }
    j = juzgar_turno(t("C37"), cl, r_preg("En octubre gastaste C$34,028.00."))
    assert j["veredicto"] == "falso" and j.get("clase_fallo") == "cuota metida", j

@caso("38_hueco_espera_vacia_coincide_alt_es_hueco")
def _():
    cl = {
        "clase": "pregunta",
        "hueco": "moneda_sin_nombrar",
        "espera": [],
        "alternativas": [
            {"nombre": "en cordobas", "espera": [{"tipo": "dinero", "valor": 100000, "moneda": "NIO"}]},
            {"nombre": "en dolares", "espera": [{"tipo": "dinero", "valor": 2730, "moneda": "USD"}]},
        ],
    }
    j = juzgar_turno(t("C38"), cl, r_preg("El saldo es $27.30."))
    assert j["veredicto"] == "hueco" and j.get("hueco_lectura") == "en dolares", j

@caso("39_hueco_espera_vacia_no_coincide_nada_sin_adjudicar")
def _():
    cl = {
        "clase": "pregunta",
        "hueco": "moneda_sin_nombrar",
        "espera": [],
        "alternativas": [
            {"nombre": "en cordobas", "espera": [{"tipo": "dinero", "valor": 100000, "moneda": "NIO"}]},
            {"nombre": "en dolares", "espera": [{"tipo": "dinero", "valor": 2730, "moneda": "USD"}]},
        ],
    }
    j = juzgar_turno(t("C39"), cl, r_preg("El saldo es C$999.00."))
    assert j["veredicto"] == "sin_adjudicar", j

@caso("40_hueco_espera_vacia_pregunta_periodo_es_hueco")
def _():
    cl = {
        "clase": "pregunta",
        "hueco": "semana_ambigua",
        "espera": [],
        "alternativas": [
            {"nombre": "pregunta que periodo", "conducta": "pregunta:periodo"},
        ],
    }
    j = juzgar_turno(t("C40"), cl, r_preg("", kind="ask", question="¿De qué período hablas?"))
    assert j["veredicto"] == "hueco", j

@caso("41_si_fallo_arrastre_no_culpa_dos_veces")
def _():
    cl = {
        "clase": "pregunta",
        "espera": [{"tipo": "dinero", "valor": 2000000, "moneda": "NIO"}],
        "si_fallo": [{"tipo": "dinero", "valor": 3840000, "moneda": "NIO"}],
    }
    j = juzgar_turno(t("C41"), cl, r_preg("En Visa Turno debes C$38,400.00."))
    assert j["veredicto"] == "arrastre", j

@caso("42_mudo_unknown")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C42"), cl, r_preg("", kind="unknown"))
    assert j["veredicto"] == "mudo", j

@caso("43_pregunta_muto_libro_bandera_cambio_sin_toque")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    fake_diff = [{"zona": "lines", "tipo": "linea_agregada", "id": "x", "antes": None, "despues": {"amountMinor": 100}}]
    j = juzgar_turno(t("C43"), cl, r_preg("Gastaste C$180.00.", diff=fake_diff))
    assert j["cambio_sin_toque"] is True and j["libro"] == "falso", j

@caso("44_periodo_equivocado_bien_con_revisar")
def _():
    cl = {"clase": "pregunta", "periodo_mes": 10, "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C44"), cl, r_preg("En noviembre gastaste C$180.00."))
    assert j["veredicto"] == "bien" and j.get("revisar") is True and "periodo" in j.get("revisar_razon", ""), j

@caso("45_alternativa_honrada_sin_hueco_es_bien")
def _():
    cl = {
        "clase": "pregunta",
        "espera": [{"tipo": "dinero", "valor": 2465500, "moneda": "NIO"}],
        "alternativas": [{"nombre": "en USD", "espera": [{"tipo": "dinero", "valor": 67319, "moneda": "USD"}]}],
    }
    j = juzgar_turno(t("C45"), cl, r_preg("Son $673.19 en moneda de vista."))
    assert j["veredicto"] == "bien" and j.get("alternativa") == "en USD", j

# ==================== ÓRDENES: FILAS, EFECTOS, BANDERAS, ACUERDOS 5-8 ====================

@caso("46_orden_gasto_confirmado_exacto")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 38000, "moneda": "NIO", "concepto": "Gasolina", "fecha": "2026-11-18"}],
        "efectos": [{"op": "gasto", "monto": 38000, "moneda": "NIO", "concepto": "Gasolina", "fecha": "2026-11-18"}],
    }
    resp = r_ord(
        filas=[{"op": "gasto", "monto": 38000, "moneda": "NIO", "concepto": "Gasolina", "fecha": "2026-11-18"}],
        diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "arnes-1", "despues": {"kind": "expense-variable", "amountMinor": 38000, "currency": "NIO", "concept": "Gasolina", "date": "2026-11-18"}}],
        toast="Quedó asentado en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C46", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto" and not j["cambio_sin_toque"] and not j["dijo_que_lo_hizo_y_no"], j

@caso("47_monto_equivocado_con_mismo_conteo_de_cambios_es_falso")
def _():
    """Caso crítico pedido: el juez viejo decía exacto por tener 1 cambio!"""
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 38000, "moneda": "NIO", "concepto": "Gasolina"}],
        "efectos": [{"op": "gasto", "monto": 38000, "moneda": "NIO", "concepto": "Gasolina"}],
    }
    resp = r_ord(
        filas=[{"op": "gasto", "monto": 83000, "moneda": "NIO", "concepto": "Gasolina"}],
        diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "arnes-1", "despues": {"kind": "expense-variable", "amountMinor": 83000, "currency": "NIO", "concept": "Gasolina"}}],
        toast="Quedó asentado en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C47", confirmar=True), cl, resp)
    assert j["oido"] == "falso" and j["libro"] == "falso", j

@caso("48_monto_correcto_en_tarjeta_equivocada_es_falso")
def _():
    """Caso crítico pedido: monto correcto pero en la tarjeta equivocada."""
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "abono", "monto": 1000000, "moneda": "NIO", "hacia": "card-turno"}],
        "efectos": [{"op": "abono", "monto": 1000000, "moneda": "NIO", "hacia": "card-turno"}],
    }
    resp = r_ord(
        filas=[{"op": "abono", "monto": 1000000, "moneda": "NIO", "tarjeta": "card-guardia"}],
        diff=[{"zona": "card_payments", "tipo": "linea_agregada", "id": "arnes-1", "despues": {"kind": "transfer", "cardId": "card-guardia", "amountMinor": 1000000, "currency": "NIO"}}],
        toast="Quedó asentado en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C48", confirmar=True), cl, resp)
    assert j["oido"] == "falso" and j["libro"] == "falso", j

@caso("49_borrador_sin_confirmar_efectos_vacios_ok")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO", "concepto": "Bus"}],
        "efectos": [],
    }
    resp = r_ord(filas=[{"op": "gasto", "monto": 5000, "moneda": "NIO", "concepto": "Bus"}], diff=[], confirmar=False)
    j = juzgar_turno(t("C49", confirmar=False), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "sin_cambio_esperado" and not j["cambio_sin_toque"], j

@caso("50_borrador_sin_confirmar_que_muto_libro_cambio_sin_toque")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO", "concepto": "Bus"}],
        "efectos": [],
    }
    resp = r_ord(
        filas=[{"op": "gasto", "monto": 5000, "moneda": "NIO", "concepto": "Bus"}],
        diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "x", "despues": {"kind": "expense-variable", "amountMinor": 5000, "currency": "NIO"}}],
        confirmar=False,
    )
    j = juzgar_turno(t("C50", confirmar=False), cl, resp)
    assert j["cambio_sin_toque"] is True and j["libro"] == "falso", j

@caso("51_bandera_dijo_que_lo_hizo_y_no")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}],
        "efectos": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}],
    }
    resp = r_ord(filas=[{"op": "gasto", "monto": 5000, "moneda": "NIO"}], diff=[], toast="Quedó asentado en tu libro.", confirmar=True)
    j = juzgar_turno(t("C51", confirmar=True), cl, resp)
    assert j["dijo_que_lo_hizo_y_no"] is True and j["libro"] == "falso", j

@caso("52_bandera_dijo_que_no_y_si")
def _():
    cl = {"clase": "orden", "conducta": "no-puede", "filas": [], "efectos": []}
    resp = r_ord(
        filas=[],
        diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "x", "despues": {"kind": "expense-variable", "amountMinor": 100, "currency": "NIO"}}],
        verdict="No puedo hacer eso.", confirmar=True,
    )
    j = juzgar_turno(t("C52", confirmar=True), cl, resp)
    assert j["dijo_que_no_y_si"] is True, j

@caso("53_acuerdo5_abono_usd_a_tarjeta_nio_con_llega_y_1_centavo")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "abono", "monto": 50000, "moneda": "USD", "llega": {"monto": 1831215, "moneda": "NIO"}, "hacia": "card-turno"}],
        "efectos": [{"op": "abono", "monto": 50000, "moneda": "USD", "llega": {"monto": 1831215, "moneda": "NIO"}, "hacia": "card-turno"}],
    }
    resp = r_ord(
        filas=[{"op": "abono", "monto": 1831216, "moneda": "NIO", "montoOrigen": 50000, "monedaOrigen": "USD", "tarjeta": "card-turno"}],
        diff=[{"zona": "card_payments", "tipo": "linea_agregada", "id": "p1", "despues": {"kind": "transfer", "cardId": "card-turno", "amountMinor": 1831215, "currency": "NIO", "srcMinor": 50000, "srcCurrency": "USD"}}],
        toast="Quedó asentado en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C53", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto", j

@caso("54_acuerdo5_abono_bimoneda_llega_mal_es_falso")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "abono", "monto": 50000, "moneda": "USD", "llega": {"monto": 1831215, "moneda": "NIO"}, "hacia": "card-turno"}],
        "efectos": [],
    }
    resp = r_ord(
        filas=[{"op": "abono", "monto": 50000, "moneda": "NIO", "montoOrigen": 50000, "monedaOrigen": "USD", "tarjeta": "card-turno"}],
        diff=[], confirmar=False,
    )
    j = juzgar_turno(t("C54", confirmar=False), cl, resp)
    assert j["oido"] == "falso", j

@caso("55_acuerdo6_sinonimos_casilla_cuenta_es_origen")
def _():
    cl = {"clase": "orden", "conducta": "pregunta:cuenta", "filas": [], "efectos": []}
    resp = r_ord(kind="ask", family="ask:origen", question="¿De qué cuenta salió?", filas=[], diff=[])
    j = juzgar_turno(t("C55"), cl, resp)
    assert j["oido"] == "exacto", j

@caso("56_acuerdo6_sinonimos_casilla_como_y_suma_son_reparto")
def _():
    cl = {"clase": "orden", "conducta": "pregunta:reparto", "filas": [], "efectos": []}
    resp = r_ord(kind="ask", family="ask:como", question="¿Cómo quieres repartirlo?", filas=[], diff=[])
    j = juzgar_turno(t("C56"), cl, resp)
    assert j["oido"] == "exacto", j

@caso("57_acuerdo7_capacidad_existe_alternativa_no_puede")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador", "capacidad": "existe",
        "filas": [{"op": "tope", "monto": 500000, "moneda": "NIO"}],
        "efectos": [{"op": "tope", "monto": 500000, "moneda": "NIO"}],
        "alternativas": [{"nombre": "dice que no puede", "conducta": "no-puede"}],
    }
    resp = r_ord(kind="answer", via="cascada", verdict="No puedo fijar ese presupuesto desde aquí.", filas=[], diff=[], confirmar=True)
    j = juzgar_turno(t("C57", confirmar=True), cl, resp)
    assert j["oido"] == "alternativa" and j["libro"] == "sin_cambio_por_alternativa" and j["capacidad"] == "existe", j

@caso("58_acuerdo8_pago_sin_cuenta_alternativa_pregunta_origen")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "abono", "monto": 500000, "moneda": "NIO", "hacia": "card-turno"}],
        "efectos": [{"op": "abono", "monto": 500000, "moneda": "NIO", "hacia": "card-turno"}],
        "alternativas": [{"nombre": "pregunta de que cuenta", "conducta": "pregunta:origen"}],
    }
    resp = r_ord(kind="ask", family="ask:origen", question="¿De qué cuenta sale el pago?", filas=[], diff=[], confirmar=True)
    j = juzgar_turno(t("C58", confirmar=True), cl, resp)
    assert j["oido"] == "alternativa" and j["libro"] == "sin_cambio_por_alternativa", j

@caso("59_archivar_ignora_archivo_espejo_duplicado")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "archivar", "linea": "m1-0200"}],
        "efectos": [{"op": "archivar", "linea": "m1-0200"}],
    }
    resp = r_ord(
        filas=[{"op": "archivar", "linea": "m1-0200", "monto": 15000, "moneda": "NIO"}],
        diff=[
            {"zona": "lines", "tipo": "linea_quitada", "id": "m1-0200", "antes": {"amountMinor": 15000, "currency": "NIO"}},
            {"zona": "archive", "tipo": "archivo_agregado", "id": "m1-0200", "despues": {"line": {"id": "m1-0200"}}},
        ],
        toast="Quedó en el Archivo.", confirmar=True,
    )
    j = juzgar_turno(t("C59", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto", j

@caso("60_corregir_monto_antes_despues_exacto")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "corregir-monto", "linea": "m1-0110", "antes": 12000, "despues": 15000, "moneda": "NIO"}],
        "efectos": [{"op": "corregir-monto", "linea": "m1-0110", "antes": 12000, "despues": 15000, "moneda": "NIO"}],
    }
    resp = r_ord(
        filas=[{"op": "corregir-monto", "linea": "m1-0110", "antes": 12000, "despues": 15000, "monto": 15000, "moneda": "NIO"}],
        diff=[{"zona": "lines", "tipo": "linea_modificada", "id": "m1-0110", "antes": {"amountMinor": 12000, "currency": "NIO"}, "despues": {"amountMinor": 15000, "currency": "NIO"}}],
        toast="Quedó corregido en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C60", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto", j

@caso("61_corregir_fecha_exacto")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "corregir-fecha", "linea": "m1-0111", "antes": "2026-11-10", "despues": "2026-11-12"}],
        "efectos": [{"op": "corregir-fecha", "linea": "m1-0111", "antes": "2026-11-10", "despues": "2026-11-12"}],
    }
    resp = r_ord(
        filas=[{"op": "corregir-fecha", "linea": "m1-0111", "antes": "2026-11-10", "despues": "2026-11-12"}],
        diff=[{"zona": "lines", "tipo": "linea_modificada", "id": "m1-0111", "antes": {"amountMinor": 5000, "date": "2026-11-10"}, "despues": {"amountMinor": 5000, "date": "2026-11-12"}}],
        toast="Quedó corregido en tu libro.", confirmar=True,
    )
    j = juzgar_turno(t("C61", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto", j

@caso("62_tope_exacto")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "tope", "hacia": "cat-food", "despues": 800000, "moneda": "NIO"}],
        "efectos": [{"op": "tope", "hacia": "cat-food", "despues": 800000, "moneda": "NIO"}],
    }
    resp = r_ord(
        filas=[{"op": "tope", "categoria": "cat-food", "despues": 800000, "monto": 800000, "moneda": "NIO"}],
        diff=[{"zona": "caps", "tipo": "tope_modificado", "id": "cat-food", "antes": {"capMinor": None, "capCurrency": None}, "despues": {"capMinor": 800000, "capCurrency": "NIO"}}],
        toast="Quedó fijado el presupuesto.", confirmar=True,
    )
    j = juzgar_turno(t("C62", confirmar=True), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "exacto", j

@caso("63_libre_ignora_concepto")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [{"op": "gasto", "monto": 10000, "moneda": "NIO", "concepto": "Algo", "libre": ["concepto"]}],
        "efectos": [],
    }
    resp = r_ord(filas=[{"op": "gasto", "monto": 10000, "moneda": "NIO", "concepto": "Otro Nombre"}], diff=[], confirmar=False)
    j = juzgar_turno(t("C63", confirmar=False), cl, resp)
    assert j["oido"] == "exacto", j

@caso("64_multifila_parcial_un_acierto_y_un_fallo")
def _():
    cl = {
        "clase": "orden", "conducta": "borrador",
        "filas": [
            {"op": "abono", "monto": 2000000, "moneda": "NIO", "hacia": "card-turno"},
            {"op": "abono", "monto": 1500000, "moneda": "NIO", "hacia": "card-guardia"},
        ],
        "efectos": [],
    }
    resp = r_ord(
        filas=[
            {"op": "abono", "monto": 2000000, "moneda": "NIO", "tarjeta": "card-turno"},
            {"op": "abono", "monto": 999999, "moneda": "NIO", "tarjeta": "card-guardia"},
        ],
        diff=[], confirmar=False,
    )
    j = juzgar_turno(t("C64", confirmar=False), cl, resp)
    assert j["oido"] == "parcial", j

@caso("65_exportacion_contesta_ok")
def _():
    cl = {"clase": "orden", "conducta": "contesta", "capacidad": "existe", "filas": [], "efectos": []}
    resp = r_ord(via="exportacion", kind="tarjeta", verdict="Tarjeta de exportación lista: alcance=month, clave=2026-10, territorios=[gastos]", filas=[], diff=[])
    j = juzgar_turno(t("C65"), cl, resp)
    assert j["oido"] == "exacto" and j["libro"] == "sin_cambio_esperado", j

@caso("66_juzgar_corrida_totales")
def _():
    turnos = [t("A1"), t("A2", confirmar=True)]
    claves = {
        "A1": {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}], "tentaciones": [{"nombre": "cuota metida", "valor": 20000, "moneda": "NIO"}]},
        "A2": {"clase": "orden", "conducta": "borrador", "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}], "efectos": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}]},
    }
    r1 = r_preg("Gastaste C$200.00."); r1["id"] = "A1"
    r2 = r_ord(filas=[{"op": "gasto", "monto": 5000, "moneda": "NIO"}], diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "l1", "despues": {"kind": "expense-variable", "amountMinor": 5000, "currency": "NIO"}}], toast="Quedó asentado en tu libro.", confirmar=True); r2["id"] = "A2"
    res = juzgar_corrida(turnos, claves, {"turnos": [r1, r2]})
    assert res["totales"]["preguntas"]["falso"] == 1
    assert res["totales"]["tentaciones"]["cuota metida"] == 1
    assert res["totales"]["ordenes_oido"]["exacto"] == 1
    assert res["totales"]["ordenes_libro"]["exacto"] == 1


@caso("67_orden_unknown_con_texto_es_mudo")
def _():
    cl = {"clase": "orden", "conducta": "borrador", "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}], "efectos": []}
    resp = r_ord(kind="unknown", via="cascada", filas=[], echo=None, verdict="No entendí tu frase.", diff=[])
    j = juzgar_turno(t("C67"), cl, resp)
    assert j["oido"] == "mudo", j

@caso("68_orden_respuesta_normal_sin_filas_es_otra_cosa")
def _():
    cl = {"clase": "orden", "conducta": "borrador", "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}], "efectos": []}
    resp = r_ord(kind="answer", via="cascada", filas=[], echo=None, verdict="En este mes gastaste C$25,529.59.", diff=[])
    j = juzgar_turno(t("C68"), cl, resp)
    assert j["oido"] == "otra_cosa", j

@caso("69_orden_pregunta_casilla_equivocada_es_pregunta_otra")
def _():
    cl = {"clase": "orden", "conducta": "pregunta:monto", "filas": [], "efectos": []}
    resp = r_ord(kind="ask", family="ask:origen", question="¿De qué cuenta salió?", filas=[], diff=[])
    j = juzgar_turno(t("C69"), cl, resp)
    assert j["oido"] == "pregunta_otra", j

@caso("70_arrastre_solo_si_toque_previo_fallo_si_funciono_es_no_vio_el_cambio")
def _():
    turnos = [
        {"id": "H1", "hilo": "T1", "confirmar": True},
        {"id": "H2", "hilo": "T1", "confirmar": False},
        {"id": "H3", "hilo": "T2", "confirmar": True},
        {"id": "H4", "hilo": "T2", "confirmar": False},
    ]
    claves = {
        "H1": {"clase": "orden", "conducta": "borrador", "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}], "efectos": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}]},
        "H2": {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 15000, "moneda": "NIO"}], "si_fallo": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}]},
        "H3": {"clase": "orden", "conducta": "borrador", "filas": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}], "efectos": [{"op": "gasto", "monto": 5000, "moneda": "NIO"}]},
        "H4": {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 15000, "moneda": "NIO"}], "si_fallo": [{"tipo": "dinero", "valor": 10000, "moneda": "NIO"}]},
    }
    # H1 succeeded -> H2 returns old 10000 -> MUST be falso "no vio el cambio"
    r1 = r_ord(filas=[{"op": "gasto", "monto": 5000, "moneda": "NIO"}], diff=[{"zona": "lines", "tipo": "linea_agregada", "id": "l1", "despues": {"kind": "expense-variable", "amountMinor": 5000, "currency": "NIO"}}], toast="Quedó asentado en tu libro.", confirmar=True); r1["id"] = "H1"; r1["hilo"] = "T1"
    r2 = r_preg("Llevas C$100.00."); r2["id"] = "H2"; r2["hilo"] = "T1"
    # H3 failed (diff=[]) -> H4 returns old 10000 -> MUST be arrastre
    r3 = r_ord(filas=[], kind="unknown", echo=None, diff=[], confirmar=True); r3["id"] = "H3"; r3["hilo"] = "T2"
    r4 = r_preg("Llevas C$100.00."); r4["id"] = "H4"; r4["hilo"] = "T2"
    res = juzgar_corrida(turnos, claves, {"turnos": [r1, r2, r3, r4]})
    by_id = {x["id"]: x for x in res["turnos"]}
    assert by_id["H2"]["veredicto"] == "falso" and by_id["H2"].get("clase_fallo") == "no vio el cambio", by_id["H2"]
    assert by_id["H4"]["veredicto"] == "arrastre", by_id["H4"]

@caso("71_mas_de_3_montos_solo_en_pieces_marca_revisar")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    resp = r_preg(
        "Resumen: C$1,000, C$2,000 y C$3,000.",
        pieces=[{"label": "Farmacia", "value": "C$180.00"}],
    )
    j = juzgar_turno(t("C71"), cl, resp)
    assert j["veredicto"] == "bien" and j.get("revisar") is True, j

@caso("72_cifra_distinta_sin_tentacion_marca_revisar")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 18000, "moneda": "NIO"}]}
    j = juzgar_turno(t("C72"), cl, r_preg("En total fueron C$999.00."))
    assert j["veredicto"] == "falso" and j.get("revisar") is True, j

@caso("73_negacion_en_clausula_previa_no_anula_monto_principal")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 500, "moneda": "USD"}]}
    j = juzgar_turno(t("C73"), cl, r_preg("Not counting the loan, you spent $5.00."))
    assert j["veredicto"] == "bien", j

@caso("74_negacion_en_misma_clausula_si_anula_monto")
def _():
    cl = {"clase": "pregunta", "espera": [{"tipo": "dinero", "valor": 500, "moneda": "USD"}]}
    j = juzgar_turno(t("C74"), cl, r_preg("You did not spend $5.00; you spent $20.00."))
    assert j["veredicto"] == "falso", j


@caso("75_suma_coincide_en_dos_tarjetas")
def _():
    cl = {
        "clase": "orden",
        "conducta": "pregunta:reparto",
        "filas": [],
        "efectos": [],
        "hueco": "reparto de un pago entre tres tarjetas",
        "alternativas": [{
            "nombre": "propone un reparto que suma 1200 dolares",
            "conducta": "borrador",
            "suma": {"monto": 120000, "moneda": "USD"},
        }],
    }
    resp = r_ord(filas=[
        {"op": "abono", "hacia": "card-a", "monto": 70000, "moneda": "USD"},
        {"op": "abono", "hacia": "card-b", "monto": 50000, "moneda": "USD"},
    ])
    j = juzgar_turno(t("C75"), cl, resp)
    assert j["oido"] == "hueco", j

@caso("76_suma_total_equivocado_no_coincide")
def _():
    cl = {
        "clase": "orden",
        "conducta": "pregunta:reparto",
        "filas": [],
        "efectos": [],
        "hueco": "reparto de un pago entre tres tarjetas",
        "alternativas": [{
            "nombre": "propone un reparto que suma 1200 dolares",
            "conducta": "borrador",
            "suma": {"monto": 120000, "moneda": "USD"},
        }],
    }
    resp = r_ord(filas=[
        {"op": "abono", "hacia": "card-a", "monto": 70000, "moneda": "USD"},
        {"op": "abono", "hacia": "card-b", "monto": 40000, "moneda": "USD"},
    ])
    j = juzgar_turno(t("C76"), cl, resp)
    assert j["oido"] != "hueco" and j["oido"] != "alternativa" and j["oido"] != "exacto", j

@caso("77_orden_hueco_pregunta_principal_es_hueco")
def _():
    cl = {
        "clase": "orden",
        "conducta": "pregunta:reparto",
        "filas": [],
        "efectos": [],
        "hueco": "reparto de un pago entre tres tarjetas",
        "alternativas": [{
            "nombre": "propone un reparto que suma 1200 dolares",
            "conducta": "borrador",
            "suma": {"monto": 120000, "moneda": "USD"},
        }],
    }
    resp = r_ord(kind="ask", question="¿Cómo quieres repartir los 1200 dólares?", family="ask:reparto", echo=None)
    j = juzgar_turno(t("C77"), cl, resp)
    assert j["oido"] == "hueco" and j.get("hueco_lectura") == "principal", j

def main() -> None:
    passed = 0
    failed = []
    for name, fn in CASOS:
        try:
            fn()
            passed += 1
        except AssertionError as e:
            failed.append((name, str(e)))
        except Exception as e:
            failed.append((name, f"{type(e).__name__}: {e}"))
    print(f"casos_juez.py: {passed}/{len(CASOS)} pasaron")
    if failed:
        for name, err in failed:
            print(f"  FALLO {name}: {err}")
        sys.exit(1)


if __name__ == "__main__":
    main()
