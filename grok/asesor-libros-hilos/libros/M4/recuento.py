#!/usr/bin/env python3
"""Segunda pasada independiente para M4.

Recalcula cada clave numerica directamente desde libro.json a partir de una lectura
fresca del texto de cada turno en turnos.fuente.json, compara con claves.json,
verifica variedad de esqueletos y reglas del esquema, y reporta toda diferencia.
"""
from __future__ import annotations

import json
import re
import unicodedata
from collections import Counter
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load_json(name: str):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def r_half_up(num: int, den: int) -> int:
    return int((Decimal(num) / Decimal(den)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def to_nio(ln: dict, rate_e4: int) -> int:
    if ln["currency"] == "NIO":
        return ln["amountMinor"]
    return r_half_up(ln["amountMinor"] * rate_e4, 10000)


def nio_from_usd(minor_usd: int, rate_e4: int) -> int:
    return r_half_up(minor_usd * rate_e4, 10000)


def usd_from_nio(minor_nio: int, rate_e4: int) -> int:
    return r_half_up(minor_nio * 10000, rate_e4)


def fold(s: str) -> str:
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def check_variety(turnos: list[dict]):
    meses = (
        "enero febrero marzo abril mayo junio julio agosto septiembre setiembre "
        "octubre noviembre diciembre octbre january february march april june july "
        "august september october november december"
    ).split()
    nombres = [
        "farmacia santa lucia express", "farmacia santa lucia", "santa lucia",
        "escuela san sebastian", "san sebastian",
        "cuenta planilla", "efectivo clases", "cooperativa sutiaba", "sobre dolares",
        "caja de la escuela", "caja de tutorias",
        "visa catedral", "tarjeta el portal", "el portal", "creditienda san juan",
        "san juan", "bac dorada", "banco del occidente",
        "primo ernesto", "ernesto salinas", "marisol blandon", "marisol", "socorro medina",
        "clases familia chavarria", "familia chavarria", "chavarria",
        "clases familia morales", "familia morales", "morales",
        "clases familia zeledon", "familia zeledon", "zeledon",
        "clases familia castellon", "familia castellon", "castellon",
        "libreria el estudiante", "papeleria el estudiante", "el estudiante",
        "mercado la estacion", "la estacion",
        "pulperia donde dona rosa", "pulperia de dona rosa", "dona rosa",
        "panaderia san felipe", "san felipe",
        "fritanga la esquina", "la esquina",
        "laboratorio san lucas", "san lucas",
        "luz dissnorte", "dissnorte", "agua enacal", "enacal",
        "internet claro hogar", "claro", "gas tropigas", "tropigas",
        "bus urbano leon", "mototaxi del barrio", "cuadernos para tutoria",
        "plomero fuga cocina",
    ]
    esqs = []
    for t in turnos:
        s = re.sub(r"[^a-z0-9]+", " ", fold(t["texto"]))
        for nom in sorted(nombres, key=len, reverse=True):
            s = re.sub(r"\b" + re.escape(nom) + r"\b", " X ", s)
        for mes in meses:
            s = re.sub(r"\b" + mes + r"\b", " F ", s)
        s = re.sub(r"\b\d+\b", " N ", s)
        esqs.append(re.sub(r"\s+", " ", s).strip())
    cnt = Counter(esqs)
    top_skel = cnt.most_common(1)[0]
    grams = Counter()
    for e in esqs:
        ws = e.split()
        for i in range(len(ws) - 4):
            grams[" ".join(ws[i:i + 5])] += 1
    top_gram = grams.most_common(1)[0] if grams else ("", 0)
    return len(cnt), top_skel, top_gram


def main():
    libro = load_json("libro.json")
    turnos = load_json("turnos.fuente.json")
    claves = load_json("claves.json")
    rate = libro["settings"]["rateE4"]

    lines = []
    for mk in sorted(libro["months"].keys()):
        lines.extend(libro["months"][mk]["lines"])

    def s(pred):
        return sum(to_nio(x, rate) for x in lines if pred(x))

    def c(pred):
        return sum(1 for x in lines if pred(x))

    is_exp = lambda x: x["kind"].startswith("expense")
    is_plain = lambda x: is_exp(x) and not x.get("loanId") and x.get("fund") != "aparte"
    is_inc = lambda x: x["kind"].startswith("income")
    snaps = {k: v[0]["balanceMinor"] for k, v in libro["accountSnaps"].items()}
    cards = {cd["id"]: cd["snaps"][0] for cd in libro["cards"]}
    cap_alim = next(cat["capMinor"] for cat in libro["structure"]["categories"] if cat["id"] == "f-alimentos")
    loan_orig = libro["loans"][0]["amountMinor"]
    lent_orig = libro["lent"][0]["amountMinor"]

    # Recalculo independiente de cada turno con cifra en espera o efectos aritmeticos
    oct_plain = s(lambda x: x["monthKey"] == "2026-10" and is_plain(x))
    oct_all = s(lambda x: x["monthKey"] == "2026-10" and is_exp(x))
    oct_inc = s(lambda x: x["monthKey"] == "2026-10" and is_inc(x))
    nov_plain = s(lambda x: x["monthKey"] == "2026-11" and is_plain(x))
    nov_all = s(lambda x: x["monthKey"] == "2026-11" and is_exp(x))
    nov_inc = s(lambda x: x["monthKey"] == "2026-11" and is_inc(x))
    tot_cards = sum(v["balanceMinor"] for v in cards.values())
    bal_portal = cards["card-portal"]["balanceMinor"]
    bal_cat = cards["card-catedral"]["balanceMinor"]
    bal_sj = cards["card-sanjuan"]["balanceMinor"]
    min_portal = cards["card-portal"]["minMinor"]
    min_cat = cards["card-catedral"]["minMinor"]
    min_sj = cards["card-sanjuan"]["minMinor"]
    usd1200_nio = nio_from_usd(120000, rate)
    e4_portal = min_portal + (usd1200_nio - (min_portal + min_cat + min_sj))

    # Tabla independiente: id -> lista de valores numericos esperados (dinero/conteo/porcentaje)
    esperado_num: dict[str, list] = {
        "M4-001": [s(lambda x: "2026-10-01" <= x["bookedOn"] <= "2026-11-24" and x["concept"] == "Farmacia Santa Lucia")],
        "M4-002": [s(lambda x: x["monthKey"] == "2026-10" and is_plain(x) and x["concept"] not in {"Luz Dissnorte", "Agua Enacal", "Internet Claro hogar"})],
        "M4-004": [max(to_nio(x, rate) for x in lines if "2026-11-16" <= x["bookedOn"] <= "2026-11-22" and is_plain(x))],
        "M4-005": [oct_plain],
        "M4-006": [s(lambda x: "2026-10-01" <= x["bookedOn"] <= "2026-10-20" and x["concept"] == "Mototaxi del barrio")],
        "M4-007": [s(lambda x: x.get("loanId") == "loan-primo"), loan_orig - s(lambda x: x.get("loanId") == "loan-primo")],
        "M4-009": [lent_orig],
        "M4-010": [snaps["cta-tanda"]],
        "M4-011": [round(s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-alimentos") * 100 / oct_plain, 2)],
        "M4-012": [s(lambda x: x["monthKey"] == "2026-09" and x["concept"] in {"Bus urbano Leon", "Mototaxi del barrio"})],
        "M4-014": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"].startswith("Clases familia"))],
        "M4-016": [c(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Mercado La Estacion"), s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Mercado La Estacion")],
        "M4-017": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Luz Dissnorte") - s(lambda x: x["monthKey"] == "2026-07" and x["concept"] == "Luz Dissnorte")],
        "M4-018": [s(lambda x: x["concept"] == "Plomero fuga cocina")],
        "M4-019": [s(lambda x: x["concept"] == "Libro de pedagogia en dolares")],
        "M4-020": [s(lambda x: x["concept"] == "Aporte cooperativa Sutiaba")],
        "M4-021": [s(lambda x: x["concept"] == "Reembolso Libreria El Estudiante") + s(lambda x: x["monthKey"] == "2026-10" and x["concept"].startswith("Clases familia"))],
        "M4-022": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Laboratorio San Lucas")],
        "M4-023": [tot_cards],
        "M4-025": [cap_alim - s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos")],
        "M4-027": [s(lambda x: x["concept"] == "Gas Tropigas")],
        "M4-028": [s(lambda x: x["subId"] == "v.personales.ropa")],
        "M4-029": [snaps["cta-clases"], snaps["cta-sobre"]],
        "M4-030": [c(lambda x: x["monthKey"] == "2026-09" and x["concept"] == "Panaderia San Felipe"), s(lambda x: x["monthKey"] == "2026-09" and x["concept"] == "Panaderia San Felipe")],
        "M4-031": [s(lambda x: x["monthKey"] == "2026-11" and is_plain(x) and x["sourceId"] == "cta-clases")],
        "M4-033": [s(lambda x: x["concept"] == "Clases familia Zeledon")],
        "M4-034": [45000],
        "M4-035": [s(lambda x: x["monthKey"] == "2026-09" and is_inc(x)) - s(lambda x: x["monthKey"] == "2026-08" and is_inc(x))],
        "M4-036": [int(round(s(lambda x: x["concept"] == "Luz Dissnorte") / 5))],
        "M4-037": [s(lambda x: x["concept"] == "Corte de cabello")],
        "M4-038": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-familia")],
        "M4-040": [s(lambda x: x["concept"] == "Salario Escuela San Sebastian")],
        "M4-041": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Agua Enacal")],
        "M4-043": [s(lambda x: x["concept"] == "Recarga celular")],
        "M4-044": [c(lambda x: x["bookedOn"] == "2026-11-14" and is_exp(x)), s(lambda x: x["bookedOn"] == "2026-11-14" and is_exp(x))],
        "M4-045": [oct_inc - oct_plain],
        # B
        "M4-046": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"].startswith("Farmacia Santa Lucia"))],
        "M4-047": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Farmacia Santa Lucia")],
        "M4-049": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Laboratorio San Lucas")],
        "M4-050": [usd_from_nio(s(lambda x: x["monthKey"] == "2026-11" and x["concept"].startswith("Farmacia Santa Lucia")), rate)],
        "M4-051": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"].startswith("Clases familia"))],
        "M4-052": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Clases familia Castellon")],
        "M4-053": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Clases familia Morales"), s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Clases familia Morales")],
        "M4-054": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Clases familia Zeledon")],
        "M4-055": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"].startswith("Clases familia") and x["concept"] != "Clases familia Chavarria")],
        "M4-056": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-familia")],
        "M4-057": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-familia" and x["currency"] == "NIO")],
        "M4-059": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Papeleria El Estudiante")],
        "M4-061": [min_portal, 15],
        "M4-062": [bal_cat],
        "M4-063": [bal_portal + bal_cat],
        "M4-064": [usd_from_nio(bal_portal + bal_cat, rate)],
        "M4-065": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] in {"Bus urbano Leon", "Mototaxi del barrio"})],
        "M4-066": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Bus urbano Leon")],
        "M4-067": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Fritanga La Esquina")],
        "M4-068": [s(lambda x: x["monthKey"] == "2026-10" and x["concept"] == "Mototaxi del barrio")],
        "M4-069": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos")],
        "M4-070": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Mercado La Estacion")],
        "M4-072": [cap_alim - s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos")],
        "M4-073": [s(lambda x: x["bookedOn"] == "2026-11-21" and x["concept"] == "Mercado La Estacion")],
        "M4-074": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-casa")],
        "M4-075": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-casa" and x["concept"] != "Internet Claro hogar")],
        "M4-077": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Gas Tropigas")],
        "M4-078": [loan_orig - s(lambda x: x.get("loanId") == "loan-primo")],
        "M4-079": [c(lambda x: x.get("loanId") == "loan-primo")],
        "M4-080": [lent_orig],
        "M4-082": [(loan_orig - s(lambda x: x.get("loanId") == "loan-primo")) - lent_orig],
        "M4-083": [0],
        "M4-084": [s(lambda x: x["monthKey"] == "2026-07" and x["categoryId"] == "v-entretenimiento")],
        "M4-085": [s(lambda x: x["concept"] == "Plomero fuga cocina")],
        "M4-087": [snaps["cta-sobre"]],
        "M4-088": [nio_from_usd(snaps["cta-sobre"], rate)],
        "M4-089": [nio_from_usd(snaps["cta-sobre"], rate) + snaps["cta-tanda"]],
        # C controls
        "M4-092": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Mototaxi del barrio") + 32000],
        "M4-094": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Mototaxi del barrio") + 12000],
        "M4-095": [snaps["cta-clases"] - 12000],
        "M4-097": [snaps["cta-clases"] + 110000],
        "M4-098": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Clases familia Morales") + 110000],
        "M4-101": [snaps["cta-planilla"] - 200000],
        "M4-102": [snaps["cta-tanda"] + 200000],
        "M4-105": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Farmacia Santa Lucia") + 58000],
        "M4-107": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos") + 18500],
        # D controls
        "M4-118": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "v-hormiga") - 11500],
        "M4-122": [1],
        "M4-123": [s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "v-familia") - 45000],
        "M4-125": [s(lambda x: x["monthKey"] == "2026-11" and x["concept"] == "Pulperia donde dona Rosa") + (26000 - 20600)],
        "M4-126": [s(lambda x: x["monthKey"] == "2026-11" and x["categoryId"] == "f-alimentos") + (26000 - 20600)],
        "M4-129": [s(lambda x: x["concept"] == "Corte de cabello") - 27500],
        # E controls
        "M4-144": [bal_portal - nio_from_usd(60000, rate), bal_cat - nio_from_usd(45000, rate), bal_sj - nio_from_usd(15000, rate)],
        "M4-145": [snaps["cta-sobre"] - 120000],
        "M4-148": [bal_portal - nio_from_usd(65000, rate)],
        "M4-152": [tot_cards - (nio_from_usd(60000, rate) + nio_from_usd(48000, rate) + nio_from_usd(12000, rate))],
        "M4-153": [bal_sj - nio_from_usd(12000, rate)],
        "M4-156": [bal_portal - e4_portal],
        "M4-157": [bal_cat - min_cat],
        "M4-158": [bal_sj - min_sj],
        "M4-160": [bal_cat - 350000],
        # F
        "M4-171": [nov_inc, nov_plain],
        "M4-173": [nov_plain + 52000],
        "M4-175": [bal_cat, bal_portal, bal_sj, tot_cards],
        "M4-177": [bal_sj - 245000],
        "M4-178": [tot_cards - 245000],
        "M4-179": [snaps["cta-planilla"], snaps["cta-clases"], snaps["cta-tanda"], snaps["cta-sobre"]],
        "M4-180": [oct_inc, oct_plain],
        "M4-181": [s(lambda x: x["subId"] == "v.personales.salud")],
        "M4-182": [tot_cards, 750000, tot_cards + 750000],
    }

    diffs = []
    checked = 0
    for tid, exp_vals in esperado_num.items():
        checked += 1
        got = [
            e["valor"]
            for e in claves[tid].get("espera", [])
            if e.get("tipo") in ("dinero", "conteo", "porcentaje")
        ]
        if got != exp_vals:
            diffs.append(f"{tid}: clave={got} vs recuento={exp_vals}")

    # Verificar alternativas numericas de H (huecos de ley)
    h_checks = {
        "M4-196": [
            s(lambda x: "2026-11-23" <= x["bookedOn"] <= "2026-11-24" and is_plain(x)),
            s(lambda x: "2026-11-22" <= x["bookedOn"] <= "2026-11-24" and is_plain(x)),
            s(lambda x: "2026-11-22" <= x["bookedOn"] <= "2026-11-24" and is_exp(x)),
        ],
        "M4-197": [oct_plain, oct_all],
        "M4-198": [
            s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] == "f-casa"),
            s(lambda x: x["monthKey"] == "2026-10" and x["categoryId"] in {"f-casa", "f-alimentos"}),
        ],
        "M4-200": [nov_inc - nov_plain - s(lambda x: x["monthKey"] == "2026-11" and x.get("loanId")), nov_inc - nov_all],
    }
    for tid, exp_vals in h_checks.items():
        checked += 1
        got = [
            e["valor"]
            for alt in claves[tid].get("alternativas", [])
            for e in alt.get("espera", [])
            if e.get("tipo") == "dinero"
        ]
        if got != exp_vals:
            diffs.append(f"{tid} (H): clave={got} vs recuento={exp_vals}")

    # Verificar variedad y tentaciones
    uniq, top_skel, top_gram = check_variety(turnos)
    if top_skel[1] > 2:
        diffs.append(f"variedad: esqueleto repetido {top_skel[1]} veces: {top_skel[0]}")
    if top_gram[1] > 6:
        diffs.append(f"variedad: 5-grama repetido {top_gram[1]} veces: {top_gram[0]}")

    for t in turnos:
        c_obj = claves[t["id"]]
        vals = [e["valor"] for e in c_obj.get("espera", []) if e.get("tipo") == "dinero"]
        if len(vals) == 1 and not c_obj.get("no_distingue"):
            for tent in c_obj.get("tentaciones", []):
                if tent.get("valor") == vals[0] and vals[0] != 0:
                    diffs.append(f"{t['id']}: tentacion '{tent['nombre']}' iguala a espera ({vals[0]})")

    print(f"Claves numericas recalculadas: {checked}")
    print(f"Esqueletos unicos: {uniq}/{len(turnos)} (max={top_skel[1]}), max 5-grama={top_gram[1]}")
    print(f"Diferencias encontradas: {len(diffs)}")
    for d in diffs:
        print(" -", d)
    if diffs:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
